import { expect, it } from 'vitest'
import type { ToolDefinition } from '../src/contracts.ts'
import { executionParameters, withModelDescription } from '../src/model-description.ts'

it('keeps the model-only label bound to the original schema and executor', () => {
  const tool: ToolDefinition = {
    name: 'bash',
    description: 'Command',
    parameters: { type: 'object', required: ['command', 'extra'] },
    output: { schema: { type: 'string' }, render: () => [] },
    execute: () => Promise.resolve('ok'),
  }
  const projected = withModelDescription(tool)
  expect(projected.parameters['required']).toEqual(['description', 'command', 'extra'])
  expect(executionParameters(projected)['required']).toEqual(['command', 'extra'])
  expect(executionParameters({ ...projected, execute: () => Promise.resolve('other') })).toBe(projected.parameters)
  const copy = { ...projected, parameters: { ...projected.parameters } }
  expect(executionParameters(copy)).toBe(copy.parameters)
  expect(withModelDescription(copy)).toBe(copy)
})
