/** Qualify the published Apple Silicon installer and update without signing credentials. */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { lstat, mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { JSON_SCHEMA, load } from 'js-yaml'
import { valid } from 'semver'
import { desktopBrand } from '../src/brand.ts'
import { githubReleaseFeed } from '../src/updates/github-release.ts'
import { verifyMacOSAppUpdateConfig } from './macos-app-update-config.mjs'

function run(command, ...args) {
  const { HOME, TMPDIR, DEVELOPER_DIR } = process.env
  return execFileSync(command, args, {
    encoding: 'utf8',
    env: { HOME, TMPDIR, DEVELOPER_DIR, PATH: '/usr/bin:/bin:/usr/sbin:/sbin' },
  }).trim()
}

async function fileSize(path) {
  const stats = await lstat(path)
  if (!stats.isFile() || stats.size === 0) throw new Error(`Expected a nonempty release file at ${path}`)
  return stats.size
}

async function releaseFiles(root, expectedVersion) {
  const manifest = join(root, `${githubReleaseFeed.channel}-mac.yml`)
  const update = load(await readFile(manifest, 'utf8'), { schema: JSON_SCHEMA })
  const version = update?.version
  if (typeof version !== 'string' || valid(version) !== version) throw new Error(`Invalid Desktop version in ${manifest}`)
  if (expectedVersion !== undefined && version !== expectedVersion) {
    throw new Error(`Expected Desktop ${expectedVersion}, found ${version} in ${manifest}`)
  }
  const entries = await readdir(root)
  const prefix = desktopBrand.artifactPrefix + '-'
  const artifact = extension => {
    const suffix = `-mac-arm64.${extension}`
    const name = prefix + version + suffix
    const matches = entries.filter(entry => entry.startsWith(prefix) && entry.endsWith(suffix))
    if (matches.length !== 1 || matches[0] !== name) throw new Error(`Expected exactly one ${extension} named ${name} in ${root}`)
    return name
  }
  const image = join(root, artifact('dmg'))
  const archive = artifact('zip')
  const zip = join(root, archive)
  const { files } = update
  if (!Array.isArray(files) || files.length !== 1 || files[0]?.url !== archive) {
    throw new Error(`Expected only ${archive} in ${manifest}`)
  }
  await fileSize(image)
  await fileSize(zip + '.blockmap')
  if (files[0].size !== await fileSize(zip)) throw new Error(`Update size mismatch for ${zip}`)
  const digest = createHash('sha512')
  for await (const chunk of createReadStream(zip)) digest.update(chunk)
  if (files[0].sha512 !== digest.digest('base64')) throw new Error(`Update digest mismatch for ${zip}`)
  return { image, zip, manifest, version }
}

async function verifyApp(directory, version) {
  const app = join(directory, desktopBrand.product + '.app')
  const plist = join(app, 'Contents', 'Info.plist')
  const field = key => run('/usr/bin/plutil', '-extract', key, 'raw', plist)
  if (field('CFBundleIdentifier') !== desktopBrand.appId) throw new Error(`Unexpected application ID in ${plist}`)
  if (field('CFBundleShortVersionString') !== version) throw new Error(`Expected Desktop ${version} in ${plist}`)
  run('/usr/bin/codesign', '--verify', '--deep', '--strict', '--verbose=2', app)
  run('/usr/bin/xcrun', 'stapler', 'validate', app)
  run('/usr/sbin/spctl', '--assess', '--type', 'execute', '--verbose=4', app)
  await verifyMacOSAppUpdateConfig(app, githubReleaseFeed)
  return readFile(join(app, 'Contents', 'Resources', 'app-update.yml'))
}

/**
 * Check both distributed copies of the application, their update feed and the ZIP digest.
 * @param {string} directory Directory containing a single DMG, ZIP, blockmap and update manifest.
 * @param {string} [expectedVersion] Required build version. When omitted the manifest supplies the version.
 * @returns {Promise<string[]>} Verified absolute file paths in publication order, manifest last.
 */
export async function verifyMacOSRelease(directory, expectedVersion) {
  const { image, zip, manifest, version } = await releaseFiles(resolve(directory), expectedVersion)
  run('/usr/bin/codesign', '--verify', '--strict', '--verbose=2', image)
  run('/usr/bin/xcrun', 'stapler', 'validate', image)
  run('/usr/sbin/spctl', '--assess', '--type', 'open', '--context', 'context:primary-signature', '--verbose=4', image)
  const root = await mkdtemp(join(tmpdir(), 'veridsh-macos-release-'))
  const mount = join(root, 'image')
  const extracted = join(root, 'archive')
  let mounted = false
  try {
    run('/usr/bin/ditto', '-x', '-k', zip, extracted)
    const update = await verifyApp(extracted, version)
    await mkdir(mount)
    run('/usr/bin/hdiutil', 'attach', '-readonly', '-nobrowse', '-mountpoint', mount, image)
    mounted = true
    const installer = await verifyApp(mount, version)
    if (!installer.equals(update)) throw new Error('The DMG and ZIP contain different app-update.yml files')
  } finally {
    // Never recursively remove a directory while the disk image is still mounted.
    if (mounted) run('/usr/bin/hdiutil', 'detach', mount)
    await rm(root, { recursive: true, force: true })
  }
  return [image, zip, zip + '.blockmap', manifest]
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) {
  if (process.argv.length !== 3) throw new Error('Usage: node verify-macos-release.mjs <release-directory>')
  await verifyMacOSRelease(process.argv[2])
}
