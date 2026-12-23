/** Isolate the retained upstream installer and update tests from veriDSH release settings. */
import { vi } from 'vitest'

vi.mock('../../src/brand.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/brand.ts')>()
  return {
    ...original,
    desktopBrand: {
      appId: 'com.deepseek.harness', product: original.TEMPLATE_PRODUCT, developmentName: 'Harness Dev',
      artifactPrefix: 'deepseek-harness', resources: '', scheme: 'dsh', command: 'dsh',
    },
    desktopCommand: 'dsh',
  }
})
