import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import { SidebarMark, SidebarName } from './Brand.tsx'
import { HeroFrame, HeroMark } from './Intro.tsx'

/** UI extension points provided by the web shell. */
export const inject = ['slots']

/**
 * Install a single brand in the sidebar and the blank conversation.
 * @param ctx - The current browser runtime.
 */
export function apply(ctx: Context): void {
  let played = false
  const claimIntro = (): boolean => {
    if (played) return false
    played = true
    return true
  }
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark', locale: 'sidebar' }, SidebarMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name', locale: 'sidebar' }, SidebarName)
    }))
  ctx.slots.inject('conversation.hero.frame', () =>
    ctx.slots.inject('conversation.hero.brand.mark', function* () {
      yield ctx.slots.register({ name: 'conversation.hero.frame', id: 'veridsh-home' }, HeroFrame)
      yield ctx.slots.register({
        name: 'conversation.hero.brand.mark', inject: () => ({ claimIntro }),
      }, HeroMark)
    }))
}
