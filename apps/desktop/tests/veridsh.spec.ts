/** OS registrations belong to the fork. Both apps use the same Desktop plugin profile. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseDesktopPackageInvocation } from '../scripts/package-target.ts'
import { desktopBrand } from '../src/brand.ts'

describe('veriDSH Desktop', () => {
  it('uses veriDSH for development and packaging without a brand switch', () => {
    expect(() => parseDesktopPackageInvocation(['--veridsh'], 'darwin', 'arm64')).toThrow(/Unknown option/u)
    expect(desktopBrand).toMatchObject({
      appId: 'com.vharness.veridsh',
      developmentName: 'veriDSH Dev', scheme: 'veridsh', command: 'vdsh', resources: 'veridsh',
    })
  })

  it('keeps the native installer artwork sizes for both themes and DPI levels', () => {
    for (const name of ['brand', 'brand-2x', 'brand-dark', 'brand-dark-2x', 'uninstaller-sidebar']) {
      const base = join(import.meta.dirname, '..')
      const original = readFileSync(join(base, 'installer', 'assets', name + '.png'))
      const branded = readFileSync(join(base, 'resources', 'veridsh', 'installer', name + '.png'))
      // PNG signature and IHDR dimensions.
      expect(branded.subarray(0, 24)).toEqual(original.subarray(0, 24))
      expect(branded.equals(original)).toBe(false)
    }
  })
})
