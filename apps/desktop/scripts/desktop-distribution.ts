/** Installer targets and update sources for the veriDSH distribution. */
import { desktopBrand } from '../src/brand.ts'
import { resolveDesktopAppId } from './desktop-release-environment.mjs'
import type { DesktopBuildTarget } from './desktop-build-paths.mjs'
import { githubReleaseFeed } from '../src/updates/github-release.ts'

/**
 * Reject unsupported targets before looking up signing settings.
 * @param target Desktop target name.
 * @param unsigned Whether the build omits release credentials.
 */
export function validateDesktopTarget(target: DesktopBuildTarget, unsigned: boolean): void {
  if (target !== 'mac-arm64' && target !== 'win-x64') {
    throw new Error('desktop package: veriDSH requires mac-arm64 or win-x64')
  }
  if (!unsigned && target !== 'mac-arm64') {
    throw new Error('desktop package: use --unsigned for Windows or select mac-arm64 for Developer ID signing')
  }
}

/**
 * Only notarized Apple Silicon packages include an update feed.
 * @param target Resolved installer target.
 * @param options Signing and notarization selections.
 * @param env Selected application identity.
 * @returns Package metadata and the optional public feed.
 */
export function resolveDesktopDistribution(
  target: DesktopBuildTarget,
  options: { unsigned?: boolean; skipNotarization?: boolean },
  env: NodeJS.ProcessEnv,
) {
  validateDesktopTarget(target, options.unsigned === true)
  const update = !options.unsigned && !options.skipNotarization ? githubReleaseFeed : undefined
  const appId = resolveDesktopAppId(env)
  return { appId, update, metadata: { name: desktopBrand.scheme, productName: desktopBrand.product } }
}
