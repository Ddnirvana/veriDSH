/**
 * Application mount through a dependency fiber, so replacing `uiRenderer`
 * remounts the application. Shared by `AppWebEntry` and the test carrier.
 * @module @deepseek-ai/dsh-client-web/src/mount
 */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'

/**
 * Mount the renderer into `container` for the lifetime of the renderer and
 * the layout that registered its root slot, if present at boot.
 * @param ctx - booted root Context.
 * @param container - application mount point.
 * @returns Resolves when the dependency fiber exists. The effect runs once
 * its providers are active and runs again after they are replaced.
 */
export async function mountClient(ctx: Context, container: HTMLElement): Promise<void> {
  // Theme reload can withdraw layout while the renderer survives. Unmount
  // before its root disappears. Renderer-only profiles have no layout service.
  const providers = ctx.get('layout') === undefined ? ['uiRenderer'] : ['uiRenderer', 'layout']
  const mounted = ctx.inject(providers, (scope) => {
    scope.effect(() => scope.uiRenderer.mount(container), 'web boot: application mount')
  })
  await mounted
}
