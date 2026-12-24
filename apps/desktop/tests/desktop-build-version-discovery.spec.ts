import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  desktopBuildDateSegment,
  suggestDesktopBuildVersion,
} from '../scripts/desktop-build-version-discovery.ts'

const PRERELEASE = '0.1.6-alpha.2'
const STABLE = '0.1.6'
const DATE = '20260921'
const directories: string[] = []

async function artifactsWith(names: readonly string[]): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-discovery-'))
  directories.push(directory)
  for (const name of names) await writeFile(join(directory, name), '')
  return directory
}

afterEach(async () => {
  for (const directory of directories.splice(0)) await rm(directory, { recursive: true, force: true })
})

describe('desktop build version discovery', () => {
  it('formats the date segment in the build host time zone', () => {
    expect(desktopBuildDateSegment(new Date(2026, 8, 21))).toBe('20260921')
    expect(desktopBuildDateSegment(new Date(2026, 0, 5))).toBe('20260105')
  })

  it('starts at one when nothing is taken', async () => {
    const artifactsRoot = await artifactsWith([])
    await expect(suggestDesktopBuildVersion({ productVersion: PRERELEASE, target: 'win-x64', environment: {}, date: DATE, artifactsRoot }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.1`)
  })

  it('numbers a stable product version under the documented test prerelease', async () => {
    const artifactsRoot = await artifactsWith([`veriDSH-${STABLE}-test.${DATE}.4-win-x64.exe`])
    await expect(suggestDesktopBuildVersion({ productVersion: STABLE, target: 'win-x64', environment: {}, date: DATE, artifactsRoot }))
      .resolves.toBe(`${STABLE}-test.${DATE}.5`)
  })

  it('numbers after the highest local artifact for the same date', async () => {
    const artifactsRoot = await artifactsWith([
      `veriDSH-${PRERELEASE}.${DATE}.1-win-x64.exe`,
      `veriDSH-${PRERELEASE}.${DATE}.2-win-x64.exe`,
      `veriDSH-${PRERELEASE}.${DATE}.10-win-x64.exe`,
    ])
    await expect(suggestDesktopBuildVersion({ productVersion: PRERELEASE, target: 'win-x64', environment: {}, date: DATE, artifactsRoot }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.11`)
  })

  it('ignores artifacts from another date or product version', async () => {
    const artifactsRoot = await artifactsWith([
      `veriDSH-${PRERELEASE}.20260920.7-win-x64.exe`,
      `veriDSH-0.1.5-alpha.1.${DATE}.9-win-x64.exe`,
      `veriDSH-${PRERELEASE}-win-x64.exe`,
      'unrelated.exe',
    ])
    await expect(suggestDesktopBuildVersion({ productVersion: PRERELEASE, target: 'win-x64', environment: {}, date: DATE, artifactsRoot }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.1`)
  })

  it('reads macOS artifact names too', async () => {
    const artifactsRoot = await artifactsWith([
      `veriDSH-${PRERELEASE}.${DATE}.3-mac-arm64.dmg`,
      `veriDSH-${PRERELEASE}.${DATE}.3-mac-arm64.zip`,
    ])
    await expect(suggestDesktopBuildVersion({ productVersion: PRERELEASE, target: 'mac-arm64', environment: {}, date: DATE, artifactsRoot }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.4`)
  })

  it('numbers after existing unnotarized DMG and ZIP artifacts', async () => {
    const artifactsRoot = await artifactsWith([
      `veriDSH-${PRERELEASE}.${DATE}.2-mac-arm64-unnotarized.dmg`,
      `veriDSH-${PRERELEASE}.${DATE}.4-mac-arm64-unnotarized.zip`,
      `veriDSH-${PRERELEASE}.${DATE}.9-mac-arm64-unnotarized.zip.blockmap`,
    ])
    await expect(suggestDesktopBuildVersion({ productVersion: PRERELEASE, target: 'mac-arm64', environment: {}, date: DATE, artifactsRoot }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.5`)
  })

  it('counts unsigned Windows artifacts written under their own suffix', async () => {
    const artifactsRoot = await artifactsWith([
      `veriDSH-${PRERELEASE}.${DATE}.2-win-x64-unsigned.exe`,
      `veriDSH-${PRERELEASE}.${DATE}.5-win-x64-unsigned.exe.blockmap`,
    ])
    await expect(suggestDesktopBuildVersion({ productVersion: PRERELEASE, target: 'win-x64', environment: {}, date: DATE, artifactsRoot }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.3`)
  })

  it.each([
    ['mac-arm64', 'dmg'], ['win-x64', 'exe'],
  ] as const)('ignores upstream settings and artifacts for %s', async (target, extension) => {
    const file = (prefix: string, index: number) => `${prefix}-${PRERELEASE}.${DATE}.${index}-${target}-unsigned.${extension}`
    const artifactsRoot = await artifactsWith([
      file('veriDSH', 3), file('deepseek-harness', 8), file('veriDSH', 9) + '.blockmap',
    ])
    const options = { productVersion: PRERELEASE, target, date: DATE, artifactsRoot }
    await expect(suggestDesktopBuildVersion({ ...options, environment: { DSH_DESKTOP_APP_ID: 'com.vharness.veridsh' } }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.4`)
    await expect(suggestDesktopBuildVersion({ ...options, environment: { DSH_DESKTOP_APP_ID: 'com.deepseek.harness' } }))
      .resolves.toBe(`${PRERELEASE}.${DATE}.4`)
  })
})
