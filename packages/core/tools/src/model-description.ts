/** Keep a model-only label separate from the schema bound to the capability. @module */
import type { ToolDefinition } from './contracts.ts'

const executions = new WeakMap<ToolDefinition['parameters'], ToolDefinition>()

/**
 * Ask the model for a display label without changing the executor's contract.
 * Only this projection can add the requirement. A copied schema or replacement
 * executor defaults to enforcing every advertised field, even for a namesake.
 */
export function withModelDescription(tool: ToolDefinition): ToolDefinition {
  const required = tool.parameters['required']
  if (!Array.isArray(required) || required.includes('description')) return tool
  const parameters = Object.freeze({
    ...tool.parameters,
    required: Object.freeze(['description', ...required]),
  })
  executions.set(parameters, { ...tool, parameters: Object.freeze({ ...tool.parameters, required: Object.freeze([...required]) }) })
  return { ...tool, parameters }
}

/** Admission, fallback validation and the final claim must use the same schema. */
export function executionParameters(tool: ToolDefinition): ToolDefinition['parameters'] {
  const original = executions.get(tool.parameters)
  return original && original.execute === tool.execute ? original.parameters : tool.parameters
}
