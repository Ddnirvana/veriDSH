import { OverlayFields, PatchOwners, profilePlan } from '@deepseek-ai/cordis'
import type { EntryOptions } from '@deepseek-ai/cordis-plugin-loader'
import type { Dict } from '@deepseek-ai/cosmokit'
import { applyChanges, detach, flatten, type Journal, place } from './journal.ts'

export interface PatchOptions {
  id?: string
  insert?: EntryOptions[]
  name?: string
  config?: any
  group?: boolean | null
  disabled?: boolean | null
  inject?: any
  intercept?: any
  isolate?: any
  [key: string]: any
}

export type Warn = (format: string, ...args: any[]) => void

function randomId(used: (id: string) => boolean) {
  let id: string
  do {
    id = Math.random().toString(16).slice(2, 10)
  } while (used(id))
  return id
}

/** Give every entry (nested groups included) an id, in place. */
export function ensureIds(entries: EntryOptions[], used: (id: string) => boolean) {
  for (const entry of entries) {
    if (!entry.id) entry.id = randomId(used)
    if (entry.group && Array.isArray(entry.config)) ensureIds(entry.config, used)
  }
}

/** Runtime changes are routed back to an inserted entry by its id, so every insert needs one. */
export function ensureInsertIds(patches: PatchOptions[] | undefined, used: (id: string) => boolean) {
  for (const patch of patches ?? []) {
    if (patch.insert) ensureIds(patch.insert, used)
  }
}

/**
 * Who supplies an entry, or one key of it, in the patched tree: the file, a
 * patch that overrides that key, or the patch the entry is written in.
 */
export type EntryOwner = EntryOwner.File | EntryOwner.Patch | EntryOwner.Embedded

export namespace EntryOwner {
  export interface File {
    type: 'file'
  }

  export interface Patch {
    type: 'patch'
    /** Index into the patch list. */
    index: number
  }

  /** An entry written in `patches[index][key]`. */
  export interface Embedded {
    type: 'embedded'
    /** Index into the patch list. */
    index: number
    key: 'insert' | 'config'
  }
}

const FILE: EntryOwner.File = { type: 'file' }

/** Where every entry and key of a patched tree comes from. */
export class PatchIndex {
  private readonly resolved = new PatchOwners<EntryOwner>()
  // A field override can now outlive an embedded declaration. Separate
  // the lookups so whole-row precedence cannot mask the last field writer.
  private readonly fields = new PatchOwners<EntryOwner.Patch>()
  constructor(
    owners: Map<string, EntryOwner.File | EntryOwner.Embedded>,
    keys: Map<string, Map<string, number>>,
  ) {
    // Only surviving rows have authority after group replacement.
    for (const [id, owner] of owners) {
      this.resolved.record(id, null, owner)
      for (const [field, index] of keys.get(id) ?? []) this.fields.record(id, field, { type: 'patch', index })
    }
  }

  /** Owner of the entry as a whole. */
  entry(id: string | null) {
    if (id === null) return FILE
    const owner = this.resolved.read(id, null)
    return owner?.type === 'embedded' ? owner : FILE
  }

  /** Owner of one key of an entry. */
  key(id: string, key: string): EntryOwner {
    return this.fields.read(id, key) ?? this.entry(id)
  }

  fileOwned(id: string, key: string | null) {
    return (key === null ? this.entry(id) : this.key(id, key)).type === 'file'
  }
}

export interface PatchResult {
  data: EntryOptions[]
  index: PatchIndex
}

/**
 * Overlay `patches` onto a fresh clone of `data`. Entry lists from patches
 * are cloned too, so the tree owns every entry it mounts. The index is built
 * in the same pass, so a patch that does not apply owns nothing.
 */
export function applyPatches(data: EntryOptions[], patches: PatchOptions[] | undefined, warn: Warn = () => {}): PatchResult {
  data = structuredClone(data)
  const entries = new Map<string, EntryOptions>()
  const owners = new Map<string, EntryOwner.File | EntryOwner.Embedded>()
  const keys = new Map<string, Map<string, number>>()

  const mount = (list: EntryOptions[], owner: EntryOwner.File | EntryOwner.Embedded) => {
    for (const options of list) {
      if (options.id) {
        entries.set(options.id, options)
        owners.set(options.id, owner)
        // earlier overrides were aimed at the entry this one replaces
        keys.delete(options.id)
      }
      if (options.group && Array.isArray(options.config)) mount(options.config, owner)
    }
  }

  const unmount = (list: EntryOptions[]) => {
    for (const options of list) {
      if (options.id) {
        entries.delete(options.id)
        owners.delete(options.id)
        keys.delete(options.id)
      }
      if (options.group && Array.isArray(options.config)) unmount(options.config)
    }
  }

  mount(data, FILE)

  // Independent leaf overrides can share a transaction. Flush before
  // touching the same row again or mounting a graph that reads live fields.
  let fields = new OverlayFields()
  const pending = new Set<string>()
  function flush() {
    if (!pending.size) return
    fields.finish()
    fields = new OverlayFields()
    pending.clear()
  }

  patches?.forEach((patch, index) => {
    const { id, insert, name, ...overrides } = patch
    const target = id ? entries.get(id) : undefined

    const route = profilePlan.patch(!id ? 0 : !target ? 1 : target.group ? 3 : 2, !!insert, !name || name === target?.name)
    if (insert) {
      flush()
      if (route === 4) return warn('patch insert: entry %C not found', id)
      if (route === 5) return warn('patch insert: entry %C is not a group', id)
      const clone = structuredClone(insert)
      if (target) {
        if (!Array.isArray(target.config)) target.config = []
        target.config.push(...clone)
      } else {
        data.push(...clone)
      }
      mount(clone, { type: 'embedded', index, key: 'insert' })
      return
    }

    if (route === 3 || !id) return warn('patch: id is required for non-insert patches')
    if (route === 4 || !target) return warn('patch: entry %C not found', id)
    if (route === 6) {
      return warn('patch: name mismatch for %C (expected %C, got %C), skipping', id, target.name, name)
    }

    const structural = !!target.group || 'group' in overrides
    if (structural || pending.has(id) || pending.size >= 32) flush()

    // the entries of a group config the patch replaces go away with it
    if ('config' in overrides && target.group && Array.isArray(target.config)) {
      unmount(target.config)
    }

    // Publish the field set before mounting subtrees that later patches can extend.
    if ('config' in overrides && (overrides.group ?? target.group) && Array.isArray(overrides.config)) {
      ensureIds(overrides.config, id => entries.has(id))
    }
    pending.add(id)
    fields.next(patch)
    const overridden = keys.get(id) ?? new Map<string, number>()
    keys.set(id, overridden)
    for (const [key, value] of Object.entries(overrides)) {
      fields.write(target, key, value)
      overridden.set(key, index)
    }

    if (structural) flush()

    // entries of a group config the patch supplies can be patched in turn
    if ('config' in overrides && target.group && Array.isArray(target.config)) {
      // ids go on the patch itself, before the tree takes its own copy
      ensureIds(target.config, id => entries.has(id))
      target.config = structuredClone(target.config)
      mount(target.config, { type: 'embedded', index, key: 'config' })
    }
  })

  flush()
  // Plain composition consumes only data. Materialize verified ownership on
  // the first index read from this immutable pair of maps.
  let index: PatchIndex | undefined
  return { data, get index() { return index ??= new PatchIndex(owners, keys) } }
}

/**
 * Route a journal to its owners: file-owned changes are applied to `data`,
 * patch-owned ones to `patches`. Both are mutated in place, so pass clones.
 * Returns whether any patch changed.
 */
export function routeJournal(journal: Journal, data: EntryOptions[], patches: PatchOptions[], warn: Warn) {
  let { index } = applyPatches(data, patches)
  let patched = false

  // entries that move, appear or go away change the owners of later records
  const reindex = () => {
    index = applyPatches(data, patches).index
  }

  // the list an entry is written in, and the group its top level belongs to
  const container = (owner: EntryOwner.File | EntryOwner.Embedded) => {
    if (owner.type === 'file') return { list: data, parent: null }
    const patch = patches[owner.index]
    return { list: patch[owner.key] as EntryOptions[], parent: patch.id ?? null }
  }

  // the list holding the entries of a group, when a patch supplies them
  const children = (parent: string) => {
    const owner = index.key(parent, 'config')
    if (owner.type === 'file') return
    if (owner.type === 'patch') {
      const config = patches[owner.index].config
      return Array.isArray(config) ? config : undefined
    }
    const found = flatten(container(owner).list).get(parent)
    return found && (found.options.config ??= [])
  }

  const placeAt = (options: EntryOptions, parent: string | null, position: number) => {
    const list = parent === null ? undefined : children(parent)
    if (list) {
      list.splice(Math.min(position, list.length), 0, options)
      patched = true
    } else if (!place(data, options, parent, position)) {
      warn('cannot place entry %C: group %C not found', options.id, parent)
    }
  }

  for (const [id, record] of journal) {
    const owner = index.entry(id)
    const { list, parent: base } = container(owner)
    const embedded = owner.type === 'embedded'

    if (record.kind === 'remove') {
      detach(list, id)
      patched ||= embedded
      reindex()
      continue
    }

    const current = flatten(list).get(id)
    if (!current) {
      const options = { id } as EntryOptions
      applyChanges(options, record.changes)
      placeAt(options, record.parent ?? null, record.position)
      reindex()
      continue
    }

    // an entry at the top of a patch list belongs to the group the patch targets
    if (record.parent !== undefined && (current.parent ?? base) !== record.parent) {
      // moving across owners: carry the full options over
      detach(list, id)
      patched ||= embedded
      applyChanges(current.options, record.changes)
      placeAt(current.options, record.parent, record.position)
      reindex()
      continue
    }

    const patchChanges: Dict<Dict> = {}
    applyChanges(current.options, record.changes, (key) => {
      const keyOwner = index.key(id, key)
      if (keyOwner.type !== 'patch') return true
      ;(patchChanges[keyOwner.index] ??= {})[key] = record.changes[key]
      return false
    })
    patched ||= embedded
    for (const [i, changes] of Object.entries(patchChanges)) {
      applyChanges(patches[i] as any, changes)
      patched = true
    }
  }

  return patched
}
