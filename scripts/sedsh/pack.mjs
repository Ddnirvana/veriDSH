import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, createReadStream, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

import { materializeStagedLinks, deduplicateStagedWorkspacePackages } from '../build-exe-for-python-sdk-staging.ts'
import { verifyStagedDependencies } from '../executable-packaging.ts'

import { prepareDistribution } from './distribution.mjs'
import { verifyRuntime } from './runtime.mjs'

verifyRuntime()
const out = resolve('dist')
mkdirSync(out, { recursive: true })
const file = join(out, `veriDSH-${process.platform}-${process.arch}.tar.gz`)
const stage = mkdtempSync(join(tmpdir(), 'sedsh-package-'))
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'inherit' })
try {
  const dest = join(stage, 'veriDSH')
  // Use DSH's executable closure. Deploying the CLI alone drops provider peers.
  run('pnpm', '--filter', 'dsh-python-runtime-closure', 'deploy', '--prod',
    '--config.allow-unused-patches=true', '--config.node-linker=hoisted',
    '--config.pnpmfile=' + resolve('scripts/python-runtime-deploy.pnpmfile.mjs'),
    '--config.link-workspace-packages=true', '--config.hoist-workspace-packages=false', dest)
  await materializeStagedLinks(dest)
  await deduplicateStagedWorkspacePackages(dest, dest)
  await verifyStagedDependencies(dest)
  mkdirSync(join(dest, 'licenses', 'vharness'), { recursive: true })
  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) {
    copyFileSync(join('vendor/vharness-dist', file), join(dest, 'licenses', 'vharness', file))
  }
  mkdirSync(join(dest, 'bin'), { recursive: true })
  const launcher = '#!/bin/sh\nexec node "$(dirname "$0")/../node_modules/@deepseek-ai/dsh/lib/vdsh.js" "$@"\n'
  writeFileSync(join(dest, 'bin/vdsh'), launcher, { mode: 0o755 })
  copyFileSync(join(dest, 'bin/vdsh'), join(dest, 'bin/veridsh'))
  copyFileSync(join(dest, 'bin/vdsh'), join(dest, 'bin/sedsh'))
  prepareDistribution(dest)
  run(join(dest, 'bin/vdsh'), '--vh-verify')
  run(join(dest, 'bin/vdsh'), '--vh-status')
  run('tar', '-czf', file, '-C', stage, 'veriDSH')
  const sha = createHash('sha256')
  for await (const chunk of createReadStream(file)) sha.update(chunk)
  writeFileSync(file + '.sha256', sha.digest('hex') + '  ' + basename(file) + '\n')
} finally {
  rmSync(stage, { recursive: true, force: true })
}
