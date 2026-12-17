import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { manifest, verifiedBytes, verifyRuntime } from './runtime.mjs'
import { Context, kernelBytes } from '../../vendor/cordis/lib/index.js'

verifyRuntime()
const bytes = kernelBytes()
assert.equal(createHash('sha256').update(bytes).digest('hex'), manifest.sha256)
const launcher = 'apps/cli/lib/vdsh.js'
const tmp = mkdtempSync(join(tmpdir(), 'sedsh-'))
try {
  const profileHelp = execFileSync(process.execPath, [launcher, 'web', '--help'], {
    encoding: 'utf8',
    env: { ...process.env, DSH_HOME: tmp, DSH_TELEMETRY_DISABLED: '1' },
  })
  assert.match(profileHelp, /Usage: vdsh --profile web/)
  const damaged = join(tmp, 'damaged.wasm')
  writeFileSync(damaged, bytes.subarray(1))
  assert.throws(() => verifiedBytes(damaged), /digest mismatch/)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
const help = execFileSync(process.execPath, [launcher, '--help'], { encoding: 'utf8' })
assert.match(help, /^Usage: vdsh /)
assert.match(help, /vdsh --vh-verify/)
for (const flag of ['--vh-verify', '--vh-status']) {
  const output = execFileSync(process.execPath, [launcher, flag], { encoding: 'utf8' })
  assert.equal(output.split('\n')[0], `veriDSH verified SHA-256 ${manifest.sha256}`)
}
const ctx = new Context()
const events = []
const fiber = ctx.plugin(child => {
  child.effect(() => () => { events.push('first') })
  child.effect(() => () => { events.push('second') })
})
await fiber.await()
await fiber.dispose()
assert.deepEqual(events, ['second', 'first'])
console.log('veriDSH kernel, diagnostics and Cordis teardown passed')
