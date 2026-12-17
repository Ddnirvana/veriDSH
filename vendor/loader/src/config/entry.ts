import { dshLoaderFiber, dshLoaderSettled } from "@deepseek-ai/cordis"
import { Context, Fiber, FiberState, Inject, ValidationError } from '@deepseek-ai/cordis'
import { deepEqual, isNullable, updateVolatile, volatileEntries, type Volatile } from '@deepseek-ai/cosmokit'
import { Loader } from '../index.ts'
import { EntryGroup } from './group.ts'
import { EntryTree, ModuleNotFoundError } from './tree.ts'
import { evaluate, formatIssues, formatLocation, isJsExpr, relocate } from './utils.ts'
import { equalExceptVolatile } from './diff.ts'

/** Serialized plugin entry options stored in loader config files. */
export interface EntryOptions {
  /** Names of process-local resources reserved before this row's plugin factory starts. */
  exclusiveResources?: string[]
  /** The plugin can validate a replacement while its accepted instance serves callers. */
  stageable?: boolean

  /** Stable id inside the containing entry tree. */
  id: string
  /** Module specifier imported by the entry tree. */
  name: string
  /** Config passed to the plugin. */
  config?: any
  /** Marks this entry as a nested group. */
  group?: boolean | null
  /** Prevents this entry and descendants from running. */
  disabled?: boolean | null
  /** Required services or service intercept config for this entry. */
  inject?: Inject | null
}

function takeEntries(object: {}, keys: string[]) {
  const result: [string, any][] = []
  for (const key of keys) {
    if (!(key in object)) continue
    result.push([key, object[key]])
    delete object[key]
  }
  return result
}

function sortKeys<T extends {}>(object: T, prepend = ['id', 'name'], append = ['config']): T {
  const part1 = takeEntries(object, prepend)
  const part2 = takeEntries(object, append)
  const rest = takeEntries(object, Object.keys(object)).sort(([a], [b]) => a.localeCompare(b))
  return Object.assign(object, Object.fromEntries([...part1, ...rest, ...part2]))
}

/** One configured plugin node inside an `EntryTree`. */
export class Entry {
  static readonly key = Symbol.for('cordis.entry')

  public ctx: Context
  public fiber?: Fiber
  /** Raw import result before export normalization; HMR updates it after a successful reload. */
  public moduleNamespace: unknown
  public parent!: EntryGroup
  // safety: call `entry.update()` immediately after creating an entry
  public options = {} as EntryOptions
  public subgroup?: EntryGroup
  public subtree?: EntryTree

  _initTask?: Promise<void>

  constructor(public loader: Loader) {
    this.ctx = loader.ctx.extend({ [Entry.key]: this })
    this.context.emit('loader/entry-init', this)
  }

  /**
   * Merge partial options into `target`; a nullish value deletes its key.
   * @param target - Options to modify in place.
   * @param options - Changes to apply.
   * @returns `target`.
   */
  static merge(target: Partial<EntryOptions>, options: Partial<EntryOptions>) {
    for (const [key, value] of Object.entries(options)) {
      if (isNullable(value)) {
        delete target[key]
      } else {
        target[key] = value
      }
    }
    return target
  }

  get context(): Context {
    return this.ctx
  }

  get id() {
    let id = this.options.id
    if (this.parent.tree.ctx.fiber.entry) {
      id = this.parent.tree.ctx.fiber.entry.id + EntryTree.sep + id
    }
    return id
  }

  /** True when this entry or any owning parent entry is disabled. */
  get disabled() {
    // group is always enabled
    if (this.options.group) return false
    let entry: Entry | undefined = this
    do {
      if (this._resolveDisabled(entry.options)) return true
      entry = entry.parent.ctx.fiber.entry
    } while (entry)
    return false
  }

  /**
   * Effective disabled state: a `!!js` expression evaluates against the loader
   * context. The raw node stays in the options, so write-back keeps the form.
   */
  private _resolveDisabled(options: EntryOptions): boolean {
    return isJsExpr(options.disabled)
      ? Boolean(this.evaluate(options.disabled.__jsExpr))
      : Boolean(options.disabled)
  }

  evaluate(expr: string) {
    return evaluate(this.ctx, expr)
  }

  private async _patchContext(diff: string[]) {
    await this.context.waterfall('loader/patch-context', this, async () => {
      Object.setPrototypeOf(this.ctx, this.parent.ctx)

      if (this.fiber?.uid && (diff.includes('config') || this.options.group)) {
        // A simultaneous context/config edit must restart against the new dependencies.
        const fiber = this.fiber.ctx.fiber
        for (const name of Object.keys(fiber.inject)) fiber._checkImpl(name)
        await fiber.update(this.options.config, true)
      }
    })
  }

  async refresh() {
    if (this.fiber) return
    if (this.disabled) return
    await this.init()
  }

  /** Merge new options, restart as needed, and persist through the parent tree. */
  update(options: Partial<EntryOptions>, create=false, force=false, published?: {tree:EntryTree;effective:unknown}):Promise<void> {
    if (!published) return this.updateOptions(options,create,force)
    if (this.subtree!==published.tree || !this.fiber || create || force || Object.keys(options).join()!=="config")
      throw new Error("Published configuration belongs to another loader tree")
    this.options.config=options.config
    this.fiber.adoptProfileConfig(options.config,published.effective)
    return Promise.resolve()
  }

  /** Only a live binding can retain its volatile references through a settings edit. */
  acceptsLiveConfig(next: EntryOptions, nested = false): boolean {
    if (!this.fiber?.uid || this.fiber.state !== FiberState.ACTIVE) return false
    const { config: before, ...current } = this.options
    const { config: after, ...candidate } = next
    if (!deepEqual(current, candidate, true)) return false
    // Only the same ordered children may keep live references. Structural
    // edits and provider replacements still go through shadow publication.
    if (next.name === 'cordis:group' && this.subgroup && Array.isArray(after)) {
      const group = this.subgroup
      return group.data.length === after.length && after.every((row: EntryOptions, index) =>
        row?.id === group.data[index]?.id && group.tree.store[row.id]?.acceptsLiveConfig(row, true))
    }
    if (next.name === 'cordis:include' && this.subtree && before && after) {
      const { patches: oldRows, ...base } = before
      const { patches: newRows, ...replacement } = after
      const tree = this.subtree
      return deepEqual(base, replacement, true) && Array.isArray(newRows) && Array.isArray(oldRows)
        && oldRows.length === newRows.length && newRows.every((row: EntryOptions, index) => {
          const child = tree.store[row?.id]
          return child && oldRows[index]?.id === row.id && Object.keys(row).every(key => key === 'id' || key === 'config')
            && Object.keys(oldRows[index]).every(key => key === 'id' || key === 'config')
            && child.acceptsLiveConfig({ ...child.options, config: row.config })
        })
    }
    // A group may restart a non-providing leaf in place. Disposing the
    // group itself would unlink its children during the publication CAS.
    if (nested && !this.subgroup && !this.subtree && !next.stageable
      && !next.exclusiveResources?.length && !this.fiber._disposables.holdsExclusiveResources
      && this.fiber.provisions.size === 0) return true
    return equalExceptVolatile(before, after, this.fiber.runtime?.Config)
  }

  private async updateOptions(options: Partial<EntryOptions>, create:boolean, force:boolean) {
    const legacy = { ...this.options }

    // step 1: update options
    if (create) {
      this.options = options as EntryOptions
    } else {
      Entry.merge(this.options, options)
    }
    sortKeys(this.options)

    // step 2: execute
    if (this.disabled) {
      await this.fiber?.dispose()
      return
    }

    // step 3: check if options are changed
    if (this.fiber?.uid) {
      const changes = Object.keys({ ...this.options, ...legacy })
        .filter(key => !deepEqual(this.options[key], legacy[key], key === 'config'))
      // Only an active fiber in an unchanged context takes volatile-only config changes without a remount.
      const volatileOnly = changes.length === 1 && changes[0] === 'config'
        && this.fiber.state === FiberState.ACTIVE && Object.getPrototypeOf(this.ctx) === this.parent.ctx
        && equalExceptVolatile(legacy.config, this.options.config, this.fiber.runtime?.Config)
      if (volatileOnly) this.fiber.rawConfig = this.options.config
      const pending = volatileOnly && this._commitVolatile() ? [] : changes
      if (!pending.length && !force) return
      this.context.emit('loader/partial-dispose', this, legacy, true)
      await this._patchContext(pending)
    } else {
      await this.init()
    }
  }

  /**
   * Parse a volatile-only raw config change and commit its values into the running fiber's references.
   * An invalid candidate is logged and leaves the running references unchanged; the raw config stays retained for the next activation.
   * @returns `false` when an ordinary effective value changed, so the caller applies the ordinary update lifecycle.
   */
  private _commitVolatile(): boolean {
    const fiber = this.fiber!.ctx.fiber
    const refs = volatileEntries(fiber.effectiveConfig)
    if (!refs.length) return true
    const raw = this.options.config
    let candidate: unknown
    try {
      candidate = fiber.resolveConfig(raw)
    } catch (error) {
      this.ctx.logger.warn('volatile config update failed for %C', this.options.id)
      this.ctx.logger.warn(error)
      return true
    }
    if (!deepEqual(fiber.effectiveConfig, candidate, true)) {
      this.ctx.logger.debug('ordinary config values of %C changed with its volatile values; applying the ordinary update', this.options.id)
      return false
    }
    const paths = refs.flatMap(({ path, ref }) => {
      const source = path.reduce<unknown>((value, key) => Reflect.get(value as object, key), candidate) as Volatile<unknown>
      if (deepEqual(ref.get(), source.get(), true)) return []
      updateVolatile(ref, source)
      return [path]
    })
    if (!paths.length) return true
    const self: Context = Object.create(fiber.ctx)
    self[Context.filter] = (owner: Context) => owner.fiber === fiber
    try {
      fiber.ctx.emit(self, 'loader/volatile-update', paths)
    } catch (error) {
      // A listener failure must not fail the entry update; every value is already committed.
      this.ctx.logger.warn(error)
    }
    return true
  }

  /**
   * Where a value of this entry's options is written.
   * @param path - Path inside the entry options; empty for the entry itself.
   * @returns The source position, or undefined when the tree has no source.
   */
  getLocation(path: PropertyKey[] = []) {
    return this.parent.tree.getLocation(this.options.id, path)
  }

  /** Stack frames from this entry out through its owning entries, each with its source position when known. */
  getOuterStack = () => this.parent.getOuterStack(this.options.id)

  /**
   * Rewrite a config validation error to list each issue with its source position, when this entry has a source.
   * @param error - Error to rewrite in place.
   */
  traceValidation(error: ValidationError) {
    const frames = this.getOuterStack()
    // an entry outside any source has nothing to point to
    if (!frames.length) return
    const issues = error.issues.map(({ message, path }) => ({ message, path: ValidationError.normalizePath(path) }))
    const locate = (path: PropertyKey[]) => this.getLocation(['config', ...path])
    relocate(error, formatIssues('invalid config', issues, locate), frames)
  }

  private _reportImport(error: unknown) {
    if (error instanceof ModuleNotFoundError) {
      const location = this.getLocation(['name'])
      if (location) {
        // before Node's hints
        const [first, ...hints] = error.message.split('\n')
        relocate(error, [`${first} (at name, ${formatLocation(location)})`, ...hints].join('\n'), this.getOuterStack())
      }
    }
    this.ctx.logger.error(error)
  }

  /** Import and start the configured plugin if it is not already running. */
  async init() {
    try {
      await (this._initTask ??= this._init())
    } finally {
      this._initTask = undefined
    }
    const wrapper = this.fiber
    if (wrapper === undefined) return
    const fiber = dshLoaderFiber(wrapper, wrapper.ctx.fiber, 'lifecycle')
    const notify = () => {
      if (dshLoaderSettled(this.fiber === wrapper, this.loader.getTasks().length === 0)) {
        this.ctx.reflect.notify(['loader'])
      }
    }
    // Both outcomes settle the same binding. Awaiting the Fiber still
    // reports the activation error to its owner.
    void fiber.await().then(notify, notify).catch(error => this.ctx.logger.error(error))
  }

  private async _init() {
    let moduleNamespace: unknown
    try {
      moduleNamespace = await this.loader.rejectedProfileEntries.importEntry(this,()=>this.parent.tree.import(this.options.name, this.getOuterStack))
    } catch (error) {
      this._reportImport(error)
      return
    }
    const plugin = this.loader.unwrapExports(moduleNamespace)
    await this._patchContext([])
    this.loader.showLog(this, 'apply')
    this.fiber = this.ctx.registry.plugin(plugin, this.options.config, this.getOuterStack)
    this.moduleNamespace = moduleNamespace
  }
}
