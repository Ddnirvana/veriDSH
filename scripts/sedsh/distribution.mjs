import { readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { verifyRuntime } from './runtime.mjs'

// pnpm injects absolute workspace paths into its deployment metadata.
const deployOnly = new Set([
  'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'node_modules/.modules.yaml',
  'node_modules/.pnpm/lock.yaml', 'node_modules/.pnpm-workspace-state-v1.json',
])

function replaceStaged(file, content) {
  // Do not rewrite hard links into the package store.
  unlinkSync(file)
  writeFileSync(file, content, { flag: 'wx' })
}

// Run only on a newly materialized staging directory. The source checkout
// keeps its debug maps for development. Published code has no mapping files.
export function prepareDistribution(root) {
  const modules = new Map()
  for (const [path, name] of Object.entries(verifyRuntime())) {
    const [pkg, local] = path.split('/src/')
    const metadata = new URL('../../' + pkg + '/package.json', import.meta.url)
    const id = JSON.parse(readFileSync(metadata, 'utf8')).name
    modules.set(id + '/src/' + local + '.ts', name)
  }
  function visit(parent) {
    for (const entry of readdirSync(join(root, parent), { withFileTypes: true })) {
      const path = parent + entry.name
      const file = join(root, path)
      // Some npm tarballs contain unused submodule declarations.
      if (entry.name === '.gitmodules' && entry.isFile() && path.startsWith('node_modules/')) {
        unlinkSync(file)
        continue
      }
      if (/^(?:\.git|\.gitmodules|ts-bridge|verified-harness|verifiedPI|vharness-dist)$/.test(entry.name)
        || /(?:^|\/)vendor\/vharness(?:\/|$)/.test(path)) throw new Error('Unexpected development content ' + path)
      if (entry.isDirectory()) {
        visit(path + '/')
        continue
      }
      if (!entry.isFile()) throw new Error('Unexpected package link ' + path)
      if (entry.name.endsWith('.map') || deployOnly.has(path)) {
        unlinkSync(file)
        continue
      }
      if (path === 'package.json') {
        replaceStaged(file, JSON.stringify({ name: 'veridsh-runtime', private: true, type: 'module' }) + '\n')
        continue
      }
      if (!path.includes('node_modules/@deepseek-ai/')) continue
      // Upstream packages ship their own TS. Only generated forwarding
      // modules are valid at runtime adapter locations.
      if (path.endsWith('.rs')) throw new Error('Source file in runtime ' + path)
      if (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) {
        const name = modules.get(path.split('node_modules/').at(-1))
        const cordis = /\/@deepseek-ai\/cordis\/src\/(verified|shared)\//.test(path)
        if (cordis && path.endsWith('/verified/wasm.ts')) {
          unlinkSync(file)
          continue
        }
        if (cordis || name) {
          if (!name || readFileSync(file, 'utf8') !== `export * from './${name}.min.js'\n`) {
            throw new Error('Source file in runtime ' + path)
          }
          unlinkSync(file)
        }
      }
      if (/\.[cm]?js$/.test(path)) {
        const js = readFileSync(file, 'utf8')
        if (/\/\/[#@]\s*sourceMappingURL=data:/.test(js)) throw new Error('Embedded source map in ' + path)
        const clean = path.includes('/dsh-experimental-inspector/lib/devtools/')
          ? js.replace(/^\/\/#region .*dsh-devtools:css:.*$/gm, '//#region stylesheet')
          : js
        if (clean.includes(process.cwd())) throw new Error('Build path in ' + path)
        if (clean !== js) replaceStaged(file, clean)
      }
    }
  }
  visit('')
}
