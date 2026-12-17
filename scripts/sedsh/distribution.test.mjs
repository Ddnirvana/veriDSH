import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { prepareDistribution } from './distribution.mjs'

function stage(t, path, content = '') {
  const root = mkdtempSync(join(tmpdir(), 'veridsh-distribution-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const name = join(root, path)
  mkdirSync(dirname(name), { recursive: true })
  writeFileSync(name, content)
  return root
}

const pkg = 'node_modules/@deepseek-ai/cordis/'
for (const path of ['.gitmodules', 'vendor/vharness/file', 'ts-bridge/module.ts', pkg + 'src/verified/tools.ts', pkg + 'src/lib.rs']) {
  test('rejects ' + path, t => {
    const root = stage(t, path)
    assert.throws(() => prepareDistribution(root), /Unexpected development content|Source file in runtime/)
  })
}

test('rejects inline maps in host modules', t => {
  const root = stage(t, pkg + 'index.js', ['//# sourceMappingURL', 'data:application/json;base64,e30='].join('='))
  assert.throws(() => prepareDistribution(root), /Embedded source map/)
})

test('discards external maps but preserves public types', t => {
  const root = stage(t, pkg + 'tool.min.d.ts')
  const map = join(root, pkg + 'tool.min.js.map')
  writeFileSync(map, '{}')
  prepareDistribution(root)
  assert(!existsSync(map))
  assert(existsSync(join(root, pkg + 'tool.min.d.ts')))
})

test('drops dependency submodule metadata and preserves unrelated host tools', t => {
  const root = stage(t, pkg + 'src/events.ts', 'export {}')
  const metadata = join(root, pkg + '.gitmodules')
  writeFileSync(metadata, 'unused')
  prepareDistribution(root)
  assert(!existsSync(metadata))
  assert(existsSync(join(root, pkg + 'src/events.ts')))
})

test('removes deploy paths and preserves executable inspector code', t => {
  const chunk = 'node_modules/@deepseek-ai/dsh-experimental-inspector/lib/devtools/a.js'
  const root = stage(t, chunk, '//#region dsh-devtools:css:' + process.cwd() + '/file\nexport const n = 1')
  writeFileSync(join(root, 'pnpm-lock.yaml'), process.cwd())
  writeFileSync(join(root, 'package.json'), JSON.stringify({ path: process.cwd() }))
  prepareDistribution(root)
  assert(!existsSync(join(root, 'pnpm-lock.yaml')))
  assert(!readFileSync(join(root, 'package.json'), 'utf8').includes(process.cwd()))
  assert.equal(readFileSync(join(root, chunk), 'utf8'), '//#region stylesheet\nexport const n = 1')
})

test('rejects unrecognized build paths', t => {
  const root = stage(t, pkg + 'index.js', JSON.stringify(process.cwd()))
  assert.throws(() => prepareDistribution(root), /Build path/)
})
