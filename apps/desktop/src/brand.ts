/** Product text embedded in upstream locale and launcher templates. */
export const TEMPLATE_PRODUCT = 'DeepSeek Harness'

/** Desktop registrations are separate from the shared dsh home and profile. */
export const desktopBrand = Object.freeze({
  appId: 'com.vharness.veridsh',
  product: 'veriDSH',
  developmentName: 'veriDSH Dev',
  artifactPrefix: 'veriDSH',
  resources: 'veridsh',
  scheme: 'veridsh',
  command: 'vdsh',
})

/** The terminal launcher managed by this installation. */
export const desktopCommand = desktopBrand.command
