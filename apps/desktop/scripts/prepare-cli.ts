/** Package terminal launch scripts that reuse the installed Electron runtime. */

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { desktopBrand as brand, TEMPLATE_PRODUCT } from '../src/brand.ts'

/**
 * Copy the platform launcher into the application's public command directory.
 * @param destination - Physical runtime/cli directory prepared for the application.
 * @param platform - Target Desktop operating system.
 */
export function prepareDesktopCli(destination: string, platform: 'darwin' | 'win32' | 'linux'): void {
  const extension = platform === 'win32' ? '.cmd' : ''
  const template = readFileSync(join(import.meta.dirname, '..', 'cli', 'dsh' + extension), 'utf8')
  const command = join(destination, 'bin', brand.command + extension)
  mkdirSync(join(destination, 'bin'), { recursive: true })
  const launcher = template.replaceAll(TEMPLATE_PRODUCT, brand.product)
  writeFileSync(command, launcher)
  if (platform !== 'win32') chmodSync(command, 0o755)
}
