/** Isolate the retained upstream installer and update tests from veriDSH release settings. */
import { vi } from 'vitest'

import { resolveDesktopAppId } from '../../scripts/desktop-release-environment.mjs'
import { resolveDesktopPolicyEnvironment } from '../../scripts/desktop-policy-environment.mjs'
import { resolveDesktopAutoUpdateConfig, resolveDesktopUpdateChannel } from '@deepseek-ai/dsh-desktop-publisher/desktop-auto-update-environment.mjs'
import { desktopTargetPlatform, type DesktopBuildTarget } from '../../scripts/desktop-build-paths.mjs'

vi.mock('../../scripts/desktop-distribution.ts', () => ({
  resolveDesktopDistribution(target: DesktopBuildTarget, options: { unsigned?: boolean; prepareOnly?: boolean }, env: NodeJS.ProcessEnv) {
    const appId = resolveDesktopAppId(env)
    const { platform, arch } = desktopTargetPlatform(target)
    const policy = options.unsigned && platform !== 'win32' ? undefined : resolveDesktopPolicyEnvironment(env)
    const update = options.unsigned || options.prepareOnly ? undefined : resolveDesktopAutoUpdateConfig(env, platform, arch)
    const metadata = { dshDesktopUpdateChannel: resolveDesktopUpdateChannel(env),
      ...(policy === undefined ? {} : { dshMandatoryUpdatePolicy: policy }) }
    return { appId, update, metadata }
  },
}))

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
