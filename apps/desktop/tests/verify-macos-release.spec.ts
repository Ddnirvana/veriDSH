/** Exercise the release files on disk with only the macOS tools replaced. */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { dump } from 'js-yaml'
import { afterEach, expect, it, onTestFinished, vi } from 'vitest'
import { verifyMacOSRelease } from '../scripts/verify-macos-release.mjs'
import { desktopBrand } from '../src/brand.ts'
import { githubReleaseFeed } from '../src/updates/github-release.ts'

const tools = vi.hoisted(() => vi.fn<(command: string, args: string[]) => string>())
vi.mock('node:child_process', async importOriginal => ({
  ...await importOriginal<typeof import('node:child_process')>(), execFileSync: tools,
}))
afterEach(() => { tools.mockReset() })

const version = '1.0.0-rc.2'
const base = `${desktopBrand.artifactPrefix}-${version}-mac-arm64`
const update = {
  provider: 'generic', channel: githubReleaseFeed.channel, url: githubReleaseFeed.publicUrl,
  updaterCacheDirName: 'fixture-updater',
}

function release() {
  const root = mkdtempSync(join(tmpdir(), 'desktop-release-test-'))
  onTestFinished(() => { rmSync(root, { recursive: true, force: true }) })
  const bytes = Buffer.from('update')
  const zip = base + '.zip'
  const file = { url: zip, size: bytes.length, sha512: createHash('sha512').update(bytes).digest('base64') }
  writeFileSync(join(root, base + '.dmg'), 'installer')
  writeFileSync(join(root, zip), bytes)
  writeFileSync(join(root, zip + '.blockmap'), 'blockmap')
  writeFileSync(join(root, 'stable-mac.yml'), dump({ version, files: [file] }))
  return root
}

function appleTools(failure?: string) {
  const attached: string[] = []
  const detached: string[] = []
  function app(root: string, config: Record<string, string>): void {
    const resources = join(root, desktopBrand.product + '.app', 'Contents', 'Resources')
    mkdirSync(resources, { recursive: true })
    writeFileSync(join(resources, 'app-update.yml'), dump(config))
  }
  tools.mockImplementation((command, args) => {
    if (command === '/usr/bin/ditto') app(args[3]!, update)
    if (command === '/usr/bin/hdiutil' && args[0] === 'attach') {
      const mount = args[args.indexOf('-mountpoint') + 1]!
      attached.push(mount)
      const config = { ...update, url: failure === 'feed' ? 'https://wrong.example/' : update.url }
      if (failure === 'different') config.updaterCacheDirName = 'another-cache'
      app(mount, config)
    }
    if (command === '/usr/bin/hdiutil' && args[0] === 'detach') detached.push(args[1]!)
    if (command === '/usr/bin/plutil') {
      if (args[1] === 'CFBundleIdentifier') return failure === 'identity' && attached.length ? 'other.id' : desktopBrand.appId
      return failure === 'version' && attached.length ? '1.0.1' : version
    }
    if (failure === command && attached.length) throw new Error('Apple rejected the installer application')
    return ''
  })
  return () => {
    expect(attached).toHaveLength(1)
    expect(detached).toEqual(attached)
    expect(existsSync(dirname(attached[0]!))).toBe(false)
  }
}

it('checks Gatekeeper, signatures and tickets on the disk image and both applications', async () => {
  const checkCleanup = appleTools()
  const root = release()
  expect(await verifyMacOSRelease(root)).toEqual(
    [base + '.dmg', base + '.zip', base + '.zip.blockmap', 'stable-mac.yml'].map(name => join(root, name)))
  checkCleanup()
  for (const tool of ['/usr/bin/codesign', '/usr/bin/xcrun', '/usr/sbin/spctl']) {
    const targets = tools.mock.calls.filter(([command]) => command === tool).map(([, args]) => args.at(-1))
    expect(new Set(targets).size).toBe(3)
  }
})

it.each([
  ['identity', /application ID/u],
  ['version', /Expected Desktop/u],
  ['feed', /does not match/u],
  ['different', /different app-update/u],
  ['/usr/bin/codesign', /Apple rejected/u],
  ['/usr/bin/xcrun', /Apple rejected/u],
  ['/usr/sbin/spctl', /Apple rejected/u],
] as const)('detaches the installer after a failed %s check', async (failure, error) => {
  const checkCleanup = appleTools(failure)
  await expect(verifyMacOSRelease(release(), version)).rejects.toThrow(error)
  checkCleanup()
})

it('rejects an unexpected build version before opening the installer', async () => {
  await expect(verifyMacOSRelease(release(), '1.0.1')).rejects.toThrow(/Expected Desktop 1\.0\.1/u)
  expect(tools).not.toHaveBeenCalled()
})

it.each([
  [base + '.zip', 'longer update', /size mismatch/u],
  [base + '.zip', 'broken', /digest mismatch/u],
  [base + '.zip.blockmap', '', /nonempty/u],
  [desktopBrand.artifactPrefix + '-0.9.0-mac-arm64.dmg', 'old', /exactly one dmg/u],
  ['stable-mac.yml', dump({ version, files: [{ url: 'other.zip' }] }), /Expected only/u],
] as const)('rejects invalid release data in %s before extraction', async (name, content, error) => {
  const root = release()
  writeFileSync(join(root, name), content)
  await expect(verifyMacOSRelease(root)).rejects.toThrow(error)
  expect(tools).not.toHaveBeenCalled()
})
