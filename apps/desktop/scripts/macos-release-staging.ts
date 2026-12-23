/** Isolate each notarized installer build until both copies of the app pass verification. */
import { mkdir, mkdtemp, rename, rm } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { DesktopPrepackagedArtifact } from './package-macos.ts'
import { resolveMacOSNotarizationEnvironment, resolveMacOSSigningEnvironment } from './desktop-release-environment.mjs'
import { notarizeMacOS } from './notarize-macos.mjs'
import { verifyMacOSNotarizedApplication } from './verify-macos-signature.mjs'
import { desktopBrand } from '../src/brand.ts'
import { withMacOSSigningKeychain } from './macos-signing-keychain.mjs'
import { verifyMacOSRelease } from './verify-macos-release.mjs'

/**
 * Close the signing keychain before verifying either copy of the app.
 * @param directory Final artifact directory.
 * @param version Release version, omitted for preparation, directory or unnotarized builds.
 * @param environment Validated signing settings.
 * @param build Prepares the signed payload and writes release assets only when given an output path.
 * @returns Resolves after signing and, for releases, verification and publication of the manifest last.
 */
export async function stageMacOSRelease(
  directory: string,
  version: string | undefined,
  environment: NodeJS.ProcessEnv,
  build: (signing: NodeJS.ProcessEnv, output?: string) => Promise<void>,
): Promise<void> {
  if (version === undefined) return withMacOSSigningKeychain(environment, build)
  await mkdir(directory, { recursive: true })
  const staging = await mkdtemp(join(directory, '.release-'))
  try {
    await withMacOSSigningKeychain(environment, signing => build(signing, staging))
    const files = await verifyMacOSRelease(staging, version)
    for (const file of files) await rename(file, join(directory, basename(file)))
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}

/**
 * Notarize one application before building either installer or update from it.
 * @param directory Output of the signed directory build.
 * @param environment Validated signing identity and notarization settings.
 * @param output Staging directory, omitted when only the app was requested.
 * @param build Builds a prepackaged artifact without signing the app again.
 * @returns Resolves after stapling and any requested artifacts.
 */
export async function packageMacOSArtifacts(
  directory: string,
  environment: NodeJS.ProcessEnv,
  output: string | undefined,
  build: (artifact: DesktopPrepackagedArtifact) => Promise<void>,
): Promise<void> {
  const appPath = join(directory, 'mac-arm64', desktopBrand.product + '.app')
  await notarizeMacOS({ appPath, ...resolveMacOSNotarizationEnvironment(environment) })
  verifyMacOSNotarizedApplication(appPath, resolveMacOSSigningEnvironment(environment))
  if (output === undefined) return
  for (const format of ['dmg', 'zip'] as const) await build({ format, appPath, output })
}
