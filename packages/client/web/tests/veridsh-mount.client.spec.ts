// @vitest-environment jsdom
import { Context } from '@deepseek-ai/cordis'
import { expect, it, vi } from 'vitest'
import { mountClient } from '../src/mount.ts'

it('unmounts before the layout removes its root slot and remounts on replacement', async () => {
  const ctx = new Context()
  const events: string[] = []
  const layout = () => ctx.plugin({
    apply(scope: Context) {
      scope.reflect.provide('layout', {})
      scope.effect(() => {
        events.push('register')
        return () => { events.push('unregister') }
      })
    },
  })
  try {
    await ctx.plugin({
      apply(scope: Context) {
        scope.reflect.provide('uiRenderer', {
          mount() {
            events.push('mount')
            return () => { events.push('unmount') }
          },
        })
      },
    })
    const first = layout()
    await first
    await mountClient(ctx, document.createElement('div'))
    await first.dispose()
    expect(events).toEqual(['register', 'mount', 'unmount', 'unregister'])
    await layout()
    await vi.waitFor(() => expect(events.slice(4)).toEqual(['register', 'mount']))
  } finally {
    await ctx.fiber.dispose()
  }
})
