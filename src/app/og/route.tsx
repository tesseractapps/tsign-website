import { ImageResponse } from 'next/og'

import { site } from '@/lib/site'

/**
 * Branded 1200×630 social sharing image: `/og?title=…`. Used when a page has no image in the CMS.
 * Lives outside `/api` because robots.txt blocks `/api`, and X/Twitter's crawler honours that.
 */
export function GET(request: Request) {
  const title = new URL(request.url).searchParams.get('title')?.slice(0, 120) || site.name

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'linear-gradient(135deg, #061a38 0%, #0b2d5b 60%, #12407a 100%)',
          color: '#ffffff',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only */}
        <img src={new URL('/assets/logo-white.png', request.url).href} alt={site.name} width={236} height={100} />
        <div style={{ display: 'flex', fontSize: title.length > 60 ? 60 : 76, fontWeight: 700, lineHeight: 1.1, letterSpacing: -2, maxWidth: 1000 }}>
          {title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, color: '#6ed1ff' }}>
          <div style={{ width: 48, height: 4, borderRadius: 2, background: '#6ed1ff' }} />
          Electronic signatures, simplified
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' },
    },
  )
}
