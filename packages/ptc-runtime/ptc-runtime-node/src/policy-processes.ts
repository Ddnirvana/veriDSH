import { DshCompletionDrain, DshPolicyReceipts } from '@deepseek-ai/cordis'
/** Node PTC process invalidation after a committed Session file-policy change. */
import type { Context } from '@deepseek-ai/cordis'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type { SandboxExecutionPolicy } from '@deepseek-ai/dsh-sandbox'
import type {} from '@deepseek-ai/dsh-sandbox-policy'

interface Process {
  sessionId: SessionId
  receipt: ReturnType<DshPolicyReceipts['register']>
  release: () => Promise<void>
  cleanup?: Promise<void>
  remove: () => void
}

// Concrete Session identity keeps unrelated stores with the same ID apart.
const sessionProcesses = new WeakMap<object, Set<Process>>()

/** Owns asynchronous process cleanup without delaying permission setters. */
export class PolicyProcesses {
  private readonly processes = new Set<Process>()
  private readonly policyReceipts = new DshPolicyReceipts()

  /**
   * Begin cleanup on policy changes, even when no subsequent program runs.
   * @param ctx - Node provider lifecycle and Session services.
   */
  constructor(private readonly ctx: Context) {
    ctx.on('session/event', (session, event) => {
      if (event.type !== 'sandbox/mode') return
      // Fence the entire session before a cancellation callback can
      // submit work through a different provider.
      const affected = this.snapshot(session).filter(process =>
        process.sessionId === session.id && process.receipt.invalidate(event.data.mode))
      for (const process of affected) {
        void this.release(process).catch((error: unknown) => { ctx.logger.warn(error) })
      }
    }, { global: true })
    ctx.effect(() => async () => {
      await this.settle([...this.processes])
    }, 'Node PTC policy cleanup')
  }

  /**
   * Track an admitted call or retained process until its owner confirms cleanup.
   * @param policy - Resolved process policy, including an optional Session identity.
   * @param release - Idempotent cancellation and awaited cleanup.
   * @returns Removal after successful process cleanup.
   */
  register(policy: SandboxExecutionPolicy, release: () => Promise<void>): () => void {
    if (policy.sessionId === undefined) return () => {}
    const session = this.ctx.get('sessions')?.get(policy.sessionId)
    let group = session === undefined ? undefined : sessionProcesses.get(session)
    if (session !== undefined && group === undefined) sessionProcesses.set(session, group = new Set())
    const process: Process = {
      remove: () => { this.processes.delete(process); group?.delete(process) },
      sessionId: policy.sessionId,
      receipt: this.policyReceipts.register(session === undefined ? policy.mode : this.ctx.sandboxPolicy.resolve({ session }).mode),
      release,
    }
    this.processes.add(process)
    group?.add(process)
    return () => {
      // Native stop can unregister from inside its own release. A live
      // cleanup receipt keeps that process visible to concurrent waiters.
      if (process.receipt.forget()) process.remove()
    }
  }

  /**
   * Wait for invalidated processes before admitting another program.
   * @param sessionId - Session carried by the resolved policy.
   * @returns Completion after prior cleanup; a failure rejects and remains retryable.
   */
  async wait(sessionId: SessionId | undefined): Promise<void> {
    if (sessionId === undefined) return
    const session = this.ctx.get('sessions')?.get(sessionId)
    await this.settle(this.snapshot(session).filter(process => process.sessionId === sessionId && process.receipt.pending()))
  }

  private snapshot(session: object | undefined): Process[] {
    const related = session === undefined ? undefined : sessionProcesses.get(session)
    return related === undefined ? [...this.processes] : [...new Set([...this.processes, ...related])]
  }

  private release(process: Process): Promise<void> {
    if (process.cleanup !== undefined) return process.cleanup
    if (!process.receipt.begin()) return Promise.resolve()
    const cleanup = Promise.withResolvers<void>()
    // Publish the join target before cancellation invokes observers.
    process.cleanup = cleanup.promise
    const release = async () => {
      let accepted = false
      try {
        await process.release()
        accepted = true
      } finally {
        process.receipt.confirm(accepted)
        if (accepted) process.remove()
        else delete process.cleanup
      }
    }
    void release().then(cleanup.resolve, cleanup.reject)
    return cleanup.promise
  }

  private async settle(processes: Process[]): Promise<void> {
    // Admission waits for every invalidated process captured by this attempt,
    // even when an earlier cleanup fails and must remain retryable.
    if (processes.length === 0) return
    const drain = new DshCompletionDrain()
    const settled = Promise.allSettled(processes.map(process => drain.run(() => this.release(process))))
    await drain.drain()
    const results = await settled
    const failed = results.find(result => result.status === 'rejected')
    if (failed?.status === 'rejected') throw failed.reason
  }
}
