/** Ordinary release entry; qualification imports the environment-independent factory. */
import { createElectronBuilderConfig } from './scripts/electron-builder-config.mjs'
import { requireDesktopAppId } from './scripts/desktop-package-environment.mjs'

requireDesktopAppId(process.env.DSH_DESKTOP_APP_ID)
export { createElectronBuilderConfig }
export default createElectronBuilderConfig()
