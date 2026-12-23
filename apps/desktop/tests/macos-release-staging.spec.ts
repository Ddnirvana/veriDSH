/** Local publishing must not mix completed releases with partial build or verification output. */
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it, onTestFinished, vi } from 'vitest'
import { packageMacOSArtifacts, stageMacOSRelease } from '../scripts/macos-release-staging.ts'
import { notarizeMacOS } from '../scripts/notarize-macos.mjs'
import { verifyMacOSNotarizedApplication } from '../scripts/verify-macos-signature.mjs'
import { verifyMacOSRelease } from '../scripts/verify-macos-release.mjs'

const closed = vi.hoisted(() => vi.fn())
vi.mock('../scripts/macos-signing-keychain.mjs', () => ({
  withMacOSSigningKeychain: async (env: NodeJS.ProcessEnv, build: (env: NodeJS.ProcessEnv) => Promise<void>) => {
    try { await build(env) } finally { closed() }
  },
}))
vi.mock('../scripts/verify-macos-release.mjs', () => ({ verifyMacOSRelease: vi.fn() }))
vi.mock('../scripts/notarize-macos.mjs', () => ({ notarizeMacOS: vi.fn() }))
vi.mock('../scripts/verify-macos-signature.mjs', () => ({ verifyMacOSNotarizedApplication: vi.fn() }))

it.each(['notarization', 'ticket', 'dmg', 'directory', 'success'])('builds from the stapled app and stops on failure (%s)', async (mode) => {
  onTestFinished(() => { vi.resetAllMocks() })
  const env = { APPLE_KEYCHAIN_PROFILE: 'fixture', DSH_DESKTOP_MACOS_SIGNING_IDENTITY: 'Example (ABCDEFG123)',
    DSH_DESKTOP_MACOS_TEAM_ID: 'ABCDEFG123' }
  if (mode === 'notarization') vi.mocked(notarizeMacOS).mockRejectedValueOnce(new Error(mode))
  if (mode === 'ticket') vi.mocked(verifyMacOSNotarizedApplication).mockImplementationOnce(() => { throw new Error(mode) })
  const build = vi.fn(async () => { if (mode === 'dmg') throw new Error(mode) })
  const run = packageMacOSArtifacts('out', env, mode === 'directory' ? undefined : 'stage', build)
  if (mode === 'success' || mode === 'directory') await run
  else await expect(run).rejects.toThrow(mode)
  const appPath = join('out', 'mac-arm64', 'veriDSH.app')
  expect(notarizeMacOS).toHaveBeenCalledWith({ appPath, keychainProfile: 'fixture' })
  if (mode !== 'notarization') expect(verifyMacOSNotarizedApplication).toHaveBeenCalledAfter(vi.mocked(notarizeMacOS))
  const formats = mode === 'success' ? ['dmg', 'zip'] : []
  if (mode === 'dmg') formats.push('dmg')
  expect(build.mock.calls).toEqual(formats.map(format => [{ format, appPath, output: 'stage' }]))
  if (formats.length) expect(build).toHaveBeenCalledAfter(vi.mocked(verifyMacOSNotarizedApplication))
})

const files = ['veriDSH-1.2.3-mac-arm64.dmg', 'veriDSH-1.2.3-mac-arm64.zip', 'veriDSH-1.2.3-mac-arm64.zip.blockmap', 'stable-mac.yml']

it.each(['build', 'verify', 'success'])('isolates macOS release output through %s', async (outcome) => {
  const root = await mkdtemp(join(tmpdir(), 'veridsh-release-'))
  onTestFinished(async () => {
    vi.resetAllMocks()
    await rm(root, { recursive: true, force: true })
  })
  for (const name of files) await writeFile(join(root, name), 'previous')
  if (outcome === 'verify') vi.mocked(verifyMacOSRelease).mockRejectedValueOnce(new Error('verify'))
  if (outcome === 'success') vi.mocked(verifyMacOSRelease).mockImplementationOnce(async dir => files.map(name => join(dir, name)))
  let output = ''
  const operation = stageMacOSRelease(root, '1.2.3', {}, async (_env, staging) => {
    if (!staging) throw new Error('missing staging directory')
    output = staging
    expect(await readdir(staging)).toEqual([])
    for (const name of files) {
      await writeFile(join(staging, name), 'new')
      if (outcome === 'build') throw new Error('build')
    }
    await writeFile(join(staging, 'builder-debug.yml'), 'internal')
  })
  if (outcome === 'success') await operation
  else await expect(operation).rejects.toThrow(outcome)
  if (outcome === 'build') expect(verifyMacOSRelease).not.toHaveBeenCalled()
  else {
    expect(verifyMacOSRelease).toHaveBeenCalledWith(output, '1.2.3')
    expect(verifyMacOSRelease).toHaveBeenCalledAfter(closed)
  }
  expect((await readdir(root)).sort()).toEqual([...files].sort())
  for (const name of files) expect(await readFile(join(root, name), 'utf8')).toBe(outcome === 'success' ? 'new' : 'previous')
})
