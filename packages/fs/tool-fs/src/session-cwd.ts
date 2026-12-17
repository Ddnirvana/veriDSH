import { DshPathRefusal, resolveMutationTarget, resolveDshWorkspace } from '@deepseek-ai/cordis'
/**
 * Resolution options for filesystem calls in the Session's current directory.
 * Non-agent calls leave directory defaults to the filesystem provider.
 * @module @deepseek-ai/dsh-tool-fs/session-cwd
 */

import { Context } from '@deepseek-ai/cordis'
import type { FsTarget } from '@deepseek-ai/dsh-fs'
import type { CallFiles } from './exec-host.ts'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-working-directory'

/**
 * Resolve the current directory and cancellation for a filesystem call.
 * @param ctx - context containing the working-directory service.
 * @param exec - tool execution supplying the agent and cancellation.
 * @returns filesystem resolution options for this call.
 */
export async function sessionResolveOptions(
  ctx: Context,
  exec: ToolExecution,
): Promise<{ cwd?: string; signal?: AbortSignal }> {
  return resolveDshWorkspace(ctx[Context.root].fiber._disposables.runtime, exec.agent, exec.signal,
    (agent, signal) => ctx.workingDirectory.ensure(agent, signal))
}

export async function mutationTarget(ctx: Context, files: CallFiles, exec: ToolExecution, path: string, tool: 'write'|'edit'|'apply_patch') {
  const agent=exec.agent
  // Resolve the workspace and target together on the remote machine. A second
  // observation after interactive approval must fetch a fresh pair of roots.
  let roots: readonly FsTarget[] | undefined
  const backend = exec.host === undefined ? files.fs : {
    async resolve(name: string, opts?: { cwd?: string; signal?: AbortSignal }) {
      if (name === '.' && path !== '.') {
        const root = roots?.[opts?.cwd === undefined ? 0 : 1]
        if (root) return root
      }
      const target: FsTarget & { resolvedRoots?: readonly FsTarget[] } = await files.fs.resolve(name, opts)
      roots = target.resolvedRoots
      return target
    },
    processPath: (target: FsTarget) => files.fs.processPath(target),
  }
  return resolveMutationTarget(ctx[Context.root].fiber._disposables.runtime, backend, path, files.resolveOptions,
    tool,exec.callId,agent===undefined?undefined:async (request,signal)=>{
      const service=ctx.get('approval')
      if (!service) throw new DshPathRefusal('Protected file requires explicit approval: '+path)
      return (await service.request({ agent,toolName:tool,callId:exec.callId,signal,
        reason:tool+' '+request.lexical+' (resolved target '+request.target+')' }))==='allowed-once'
    })
}
