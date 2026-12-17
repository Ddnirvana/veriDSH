#!/usr/bin/env node
/** Launch the verified edition through the same profile and kernel checks as the installed CLI. */
import { realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// Resolve the carrier before loading its dependencies, including Windows short paths.
const entry = process.platform === 'win32' ? pathToFileURL(realpathSync.native(import.meta.filename)).href : import.meta.url
if (entry !== import.meta.url) await import(entry)
else {
  const { runCli } = await import('./bin.ts')
  await runCli({ commandName: 'vdsh' })
}
