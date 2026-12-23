// This file runs inside the extracted package, with its own native dependencies.
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

// The Desktop runtime lives inside app.asar. Portable archives run this check from bin/.
const runtime = process.argv[2]
const requireRuntime = createRequire(runtime ? join(runtime, 'package.json') : import.meta.url)
const load = name => import(pathToFileURL(requireRuntime.resolve(name)).href)
const { Context } = await load('@deepseek-ai/cordis')
const { SESSION_FORMAT_VERSION } = await load('@deepseek-ai/dsh-session')
const { SessionAlreadyOwnedError } = await load('@deepseek-ai/dsh-session-persistence')
const jsonl = await load('@deepseek-ai/dsh-session-persistence-jsonl')

async function checkSessionLock() {
  const root = await mkdtemp(join(tmpdir(), 'vdsh-lock-'))
  const first = new Context()
  const second = new Context()
  try {
    for (const ctx of [first, second]) await ctx.plugin(jsonl, { root, compression: 'none' })
    const id = 'lock-check'
    const writer = await first.sessionPersistence.create({
      version: SESSION_FORMAT_VERSION, id, cwd: root, createdAt: Date.now(), isSeeded: false,
    })
    try {
      // Creation is lazy. The first durable append actually loads system.node.
      await writer.append([
        { type: 'turn/start', seq: 0, time: 1, data: { turn: 1 } },
        { type: 'turn/end', seq: 1, time: 2, data: { turn: 1, reason: { kind: 'completed' } } },
      ])
      await assert.rejects(second.sessionPersistence.open(id, 'write'), SessionAlreadyOwnedError)
    } finally {
      await writer.close()
    }
    const next = await second.sessionPersistence.open(id, 'write')
    await next.close()
  } finally {
    try {
      await Promise.all([first.fiber.dispose(), second.fiber.dispose()])
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  }
}

try {
  await checkSessionLock()
  console.log('veriDSH native session lock OK')
} catch (error) {
  console.error('veriDSH session lock check failed:', error.message)
  if (process.platform === 'darwin' && /system\.node|system policy/.test(error.message)) {
    console.error('Check your Node.js architecture and macOS download policy. See https://github.com/vharness/veriDSH#macos')
  }
  process.exitCode = 1
}
