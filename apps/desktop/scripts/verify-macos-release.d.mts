/** Independent verification of Apple Silicon release artifacts. */

/**
 * Check both distributed copies of the application, their update feed and the ZIP digest.
 * @param directory Directory containing a single DMG, ZIP, blockmap and update manifest.
 * @param expectedVersion Required build version. When omitted the manifest supplies the version.
 * @returns Verified absolute file paths in publication order, manifest last.
 */
export function verifyMacOSRelease(directory: string, expectedVersion?: string): Promise<readonly string[]>
