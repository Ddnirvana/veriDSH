import { useId, useState } from 'react'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { Toast, writeClipboard } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import css from './Brand.module.css'

// The belly, eye and tail follow the original DeepSeek Harness FishLogo.
const BODY = 'M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519'
  + 'C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121'
  + 'C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569'
  + 'C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647'
  + 'C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145'
  + 'C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203'
  + 'C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533'
  + 'C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033Q15.52 5.98 14.33 4.1L10.16 7.82 6.1 4.8Q2.3 4.2 .11 6.62'
  + 'Q-.12 8.17 .146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616'
  + 'C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321'
  + 'C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911'
  + 'C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67'
  + 'C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732'
  + 'C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913'
  + 'C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018Z'
  + 'M11.1749 14.4736C9.15936 12.889 8.18184 12.3675 7.77832 12.39C7.40081 12.4125 7.46881 12.8445 7.55182 13.126'
  + 'C7.63882 13.404 7.75182 13.5955 7.91033 13.8396C8.01983 14.0011 8.09533 14.2411 7.80083 14.4216'
  + 'C7.15181 14.8231 6.02327 14.2866 5.97027 14.2601C4.65673 13.4865 3.5587 12.4655 2.78467 11.069'
  + 'C2.03715 9.72493 1.60314 8.28289 1.53164 6.74384C1.51264 6.37233 1.62214 6.24082 1.99215 6.17332'
  + 'C2.47916 6.08332 2.98118 6.06432 3.46769 6.13582C5.52476 6.43633 7.27581 7.35586 8.74385 8.8129'
  + 'C9.58188 9.64243 10.2159 10.634 10.8689 11.6025C11.5634 12.631 12.3105 13.611 13.262 14.4146'
  + 'C13.598 14.6961 13.866 14.9101 14.1225 15.0681C13.349 15.1546 12.058 15.1731 11.1749 14.4746L11.1749 14.4736Z'
  + 'M12.141 8.25988C12.141 8.09488 12.273 7.96338 12.439 7.96338C12.4765 7.96338 12.5105 7.97088 12.541 7.98188'
  + 'C12.5825 7.99688 12.6205 8.01938 12.6505 8.05338C12.7035 8.10588 12.7335 8.18088 12.7335 8.25988'
  + 'C12.7335 8.42489 12.6015 8.55639 12.4355 8.55639C12.2695 8.55639 12.141 8.42489 12.141 8.25988Z'
  + 'M15.1415 9.79893C14.949 9.87793 14.7565 9.94544 14.5715 9.95294'
  + 'C14.2845 9.96794 13.9715 9.85143 13.8015 9.70893C13.5375 9.48742 13.3485 9.36342 13.2695 8.97691'
  + 'C13.2355 8.8119 13.2545 8.55639 13.2845 8.40989C13.3525 8.09438 13.277 7.89187 13.0545 7.70787'
  + 'C12.8735 7.55786 12.643 7.51636 12.39 7.51636C12.2955 7.51636 12.209 7.47486 12.1445 7.44136'
  + 'C12.039 7.38886 11.9519 7.25735 12.035 7.09585C12.0615 7.04335 12.19 6.91584 12.22 6.89334'
  + 'C12.5635 6.69784 12.9595 6.76184 13.326 6.90834C13.6655 7.04735 13.9225 7.30236 14.292 7.66287'
  + 'C14.6695 8.09838 14.7375 8.21838 14.9525 8.54539C15.1225 8.8009 15.277 9.06341 15.3831 9.36392'
  + 'C15.4471 9.55142 15.3641 9.70493 15.1415 9.79893Z'
  + 'M12.35 10.2L14.5 11.29 17.7 9.13 14.84 12.84Z'
const GEM = 'M8.73 -.84L7.61 1.16 9.46 3.16 10.5 1.01Z'
const VISOR = 'M.08 5.12Q.85 .31 5.63 -.31L8.58 -2.9 10.92 -.63 14.6 -.84 9.87 6.07 6.42 3.52Q2.92 2.93 .08 5.12Z' + GEM

// Compute two poses once. The browser interpolates matching Bézier control
// points, tapering the rotation where the flukes meet the body.
function tailPose(angle: number): string {
  const curve = BODY.replace(/(-?[\d.]+) (-?[\d.]+)/g, (pair: string, px: string, py: string) => {
    const x = Number(px)
    const y = Number(py)
    if (x < 15 || y > 7) return pair
    const a = angle * Math.min(1, (7 - y) / 4) * Math.min(1, (x - 15) / 1.7)
    const cosine = Math.cos(a)
    const sine = Math.sin(a)
    const u = 17.4 + (x - 17.4) * cosine - (y - 6) * sine
    const v = 6 + (x - 17.4) * sine + (y - 6) * cosine
    return `${u.toFixed(4)} ${v.toFixed(4)}`
  })
  return `path("${curve}")`
}

const tailStyles = {
  '--vdsh-tail-down': tailPose(0.145),
  '--vdsh-tail-up': tailPose(-0.105),
} as CSSProperties

/**
 * Render the armored whale at the requested width.
 * @param props.size - Width in CSS pixels.
 * @param props.variant - The intro stays in color. Only the hero swims on hover.
 * @returns A decorative mark that inherits its host's neutral ink.
 */
export function Whale({ size, variant }: { size: number; variant: 'hero' | 'sidebar' | 'intro' }) {
  const id = useId()
  const animated = variant === 'hero'
  const intro = variant === 'intro'
  return (
    <span className={css.whale} data-variant={variant} aria-hidden="true">
      <svg
        className={css.art}
        width={size} height={size * 20.1 / 23.16}
        viewBox="0 -3.06 23.16 20.1"
        style={animated ? tailStyles : undefined}
      >
        <defs>
          <linearGradient id={id + '-blue'} x2=".36" y2="1">
            <stop stopColor="#1777ef" />
            <stop offset=".3333" stopColor="#0c4fba" />
            <stop offset=".6667" stopColor="#122e74" />
            <stop offset="1" stopColor="#0a2047" />
          </linearGradient>
          <linearGradient id={id + '-gold'} x2=".36" y2="1">
            <stop stopColor="#f6a11c" />
            <stop offset=".3333" stopColor="#ffe282" />
            <stop offset=".6667" stopColor="#f9b323" />
            <stop offset="1" stopColor="#d87506" />
          </linearGradient>
          <linearGradient id={id + '-crystal'} x2=".36" y2="1">
            <stop stopColor="#86ffff" />
            <stop offset=".5" stopColor="#13dfea" />
            <stop offset="1" stopColor="#00a0df" />
          </linearGradient>
        </defs>
        {!intro && (
          <g fill="currentColor">
            <path className={css.body} d={BODY} />
            <path d={VISOR} />
          </g>
        )}
        {variant !== 'sidebar' && (
          <g className={css.blue}>
            <path className={css.body} d={BODY} fill={`url(#${id}-blue)`} />
          </g>
        )}
        <g className={css.visor}>
          <path d={VISOR} fill={`url(#${id}-gold)`} />
          <path fill="#fff2bd" d="M.08 5.12Q.85 .31 5.63 -.31L8.58 -2.9 5.94 .13Q1.58 .62 .08 5.12" />
          <path fill="#be610e" d="M14.6 -.84 9.87 6.07 6.42 3.52 9.7 5.04Z" />
        </g>
        <g className={css.gem}>
          <path d={GEM} fill={`url(#${id}-crystal)`} />
          <path fill="#fff" opacity=".7" d="M8.73 -.84 7.61 1.16 9.1 1.03Z" />
          <path fill="#006bc4" opacity=".65" d="M10.5 1.01 9.1 1.03 9.46 3.16Z" />
        </g>
      </svg>
    </span>
  )
}

function buildVersion(): string | undefined {
  const version = process.env.DSH_CLIENT_VERSION
  if (version === undefined) return undefined
  const hash = process.env.DSH_CLIENT_COMMIT_HASH
  const suffix = hash === undefined ? '' : `-${hash}`
  const dirty = process.env.DSH_CLIENT_GIT_DIRTY === 'true' ? '-dirty' : ''
  return version + suffix + dirty
}

function CopyVersion({ children, text, version }: { children: ReactNode; text: string; version: string }) {
  const [copied, setCopied] = useState(0)
  const copy = (event: MouseEvent<HTMLSpanElement>): void => {
    // In the collapsed rail, the mark is the sidebar toggle.
    if (event.currentTarget.closest('[data-sidebar-toggle]')) return
    void writeClipboard(version).then(ok => {
      if (ok) setCopied(sequence => sequence + 1)
    })
  }
  return (
    <span className={css.copy} data-copy-version onClick={copy}>
      {children}
      {copied > 0 && <Toast key={copied} tone="success" text={text} onDone={() => { setCopied(0) }} />}
    </span>
  )
}

/**
 * Render the sidebar slot's compact whale.
 * @param props - Host-supplied width and translations.
 * @returns The brand mark with the local build copy action when available.
 */
export function SidebarMark({ size, t }: SidebarBrandMarkOwnerProps & PropsLocale<'sidebar'>) {
  const version = buildVersion()
  const mark = <Whale size={size} variant="sidebar" />
  if (version === undefined) return mark
  return <CopyVersion version={version} text={t('version.copied')}>{mark}</CopyVersion>
}

/**
 * Render the localized build identity next to the expanded sidebar mark.
 * @param props - The sidebar's locale dictionary.
 * @returns The name and, for complete builds, a copyable version.
 */
export function SidebarName({ t }: PropsLocale<'sidebar'>) {
  const version = buildVersion()
  const title = t('brand.localBuild').replace('DSH', 'veriDSH')
  if (version === undefined) return <span className={css.name}>{title}</span>
  return (
    <CopyVersion version={version} text={t('version.copied')}>
      <span className={css.name}>
        {title}
        <span className={css.version}>{version}</span>
      </span>
    </CopyVersion>
  )
}
