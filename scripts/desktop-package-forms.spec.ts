import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import yaml from 'js-yaml'
import { expect, it } from 'vitest'

it.each(['macos-package', 'macos-intel-package', 'windows-package', 'linux-package', 'desktop-publish', 'desktop-rollout'])(
  'restricts every entry job of %s to the upstream repository', (name) => {
    const source = readFileSync(resolve(import.meta.dirname, '../.github/workflows', name + '.yml'), 'utf8')
    const { jobs } = yaml.load(source) as { jobs: Record<string, { needs?: string | string[]; if?: string }> }
    const entries = Object.values(jobs).filter(job => job.needs === undefined)
    expect(entries.length).toBeGreaterThan(0)
    for (const job of entries) {
      expect(job.if).toMatch(/^github\.repository == 'deepseek-harness\/deepseek-harness'(?: && !?inputs\.runner_check_only)?$/u)
    }
  },
)

it('presents common packaging fields in the same order with the same defaults', () => {
  const workflows = ['macos-package.yml', 'macos-intel-package.yml', 'windows-package.yml'].map(name =>
    yaml.load(readFileSync(resolve(import.meta.dirname, '../.github/workflows', name), 'utf8')) as {
      on: { workflow_dispatch: { inputs: Record<string, Record<string, unknown>> } }
    })
  const common = ['source_ref', 'preset', 'update_channel', 'version_mode', 'build_version', 'test_release_id', 'compression_level']
  const reference = workflows[0]!.on.workflow_dispatch.inputs
  for (const workflow of workflows) {
    const inputs = workflow.on.workflow_dispatch.inputs
    expect(Object.keys(inputs).slice(0, common.length)).toEqual(common)
    for (const field of common) {
      const { description: _description, ...settings } = inputs[field]!
      const { description: _referenceDescription, ...expected } = reference[field]!
      expect(settings).toEqual(expected)
      if (field !== 'compression_level') expect(inputs[field]).toEqual(reference[field])
    }
  }
})
