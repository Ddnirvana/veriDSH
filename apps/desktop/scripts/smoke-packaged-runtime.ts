/** Validate the assembled application, including native Office conversion outside ASAR. */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { desktopBrand } from '../src/brand.ts'
import { parseArgs } from 'node:util'
import { desktopArtifactOutput, resolveDesktopBuildTarget, resolveDesktopTargetBuildPaths, unpackedDesktopPaths } from './desktop-build-paths.mjs'
import { readDesktopRuntime, verifyDesktopRuntime } from '../src/runtime-tree.ts'
import { verifyWindowsCode } from './windows-runtime-signature.mjs'
import { smokePreparedRuntime } from './smoke-prepared-runtime.ts'
import { resolveDesktopPackageTarget } from './package-target.ts'

const paths = resolveDesktopTargetBuildPaths()
const { values } = parseArgs({ options: { unsigned: { type: 'boolean', default: false }, 'skip-notarization': { type: 'boolean', default: false } }, allowPositionals: false })
const target = resolveDesktopBuildTarget()
const windows = target === 'win-x64'
const artifacts = desktopArtifactOutput(paths, { unsigned: values.unsigned, skipNotarization: values['skip-notarization'] }).directory
const { executable, resources } = unpackedDesktopPaths(artifacts, target, desktopBrand.product)
const descriptor = await verifyDesktopRuntime(paths.dsh, readDesktopRuntime(paths.dsh).release.version,
  resolveDesktopPackageTarget(target))
if (windows && !values.unsigned) await verifyWindowsCode(dirname(executable))
function verifyPackagedKernel(): void {
  const receipt = new URL('../../../vendor/vharness-dist/sdk/dsh/wasm-manifest.json', import.meta.url)
  const { sha256 } = JSON.parse(readFileSync(receipt, 'utf8'))
  const runtime = join(resources, 'app.asar', 'dsh')
  const cli = join(runtime, 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'cli.js')
  const env = { ...process.env, ELECTRON_RUN_AS_NODE: '1', NODE_OPTIONS: '' }
  const status = execFileSync(executable, ['--expose-internals', cli, '--vh-status'], {
    env, encoding: 'utf8', timeout: 30_000,
  })
  if (!status.split(/\r?\n/u).includes(`veriDSH verified SHA-256 ${sha256}`)) {
    throw new Error('Packaged veriDSH kernel does not match the workspace Wasm manifest')
  }
  process.stdout.write(status)
  const check = resolve(import.meta.dirname, '../../../scripts/sedsh/check-session-lock.mjs')
  execFileSync(executable, ['--expose-internals', check, runtime], { env, stdio: 'inherit', timeout: 30_000 })
}
verifyPackagedKernel()
await smokePreparedRuntime(join(resources, 'app.asar', 'dsh'), executable, join(resources, 'runtime'), descriptor)
