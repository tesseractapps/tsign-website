import Image from 'next/image'

// Brand graphics for the Payload admin (`admin.components.graphics` in payload.config.ts).
// The admin has a dark theme (html[data-theme='dark']), so each graphic ships both versions.
const themeStyles = `
  .tsign-graphic-dark { display: none; }
  html[data-theme='dark'] .tsign-graphic-light { display: none; }
  html[data-theme='dark'] .tsign-graphic-dark { display: block; }
`

function Themed({
  light,
  dark,
  width,
  height,
  className,
}: {
  light: string
  dark: string
  width: number
  height: number
  className?: string
}) {
  return (
    <>
      {/* href + precedence make React hoist this into <head> once, instead of rendering it inline
          (inline, Payload's nav styles show the CSS as text). */}
      <style href="tsign-graphics" precedence="default">
        {themeStyles}
      </style>
      <Image
        src={light}
        alt="T sign"
        width={width}
        height={height}
        unoptimized
        loading="eager"
        className={`tsign-graphic-light ${className ?? ''}`}
      />
      <Image
        src={dark}
        alt="T sign"
        width={width}
        height={height}
        unoptimized
        loading="eager"
        className={`tsign-graphic-dark ${className ?? ''}`}
      />
    </>
  )
}

/** Login and create-first-user screens. */
export function Logo() {
  return <Themed light="/assets/logo.png" dark="/assets/logo-white.png" width={236} height={100} />
}

/** Navigation and breadcrumb icon. */
export function Icon() {
  return (
    <Themed light="/assets/favicon.png" dark="/assets/logo-mark-white.png" width={28} height={28} />
  )
}
