import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url)
  const title = searchParams.get('title') || 'Hollali Kelvin'
  const subtitle = searchParams.get('subtitle') || 'Software Engineer · Accra, Ghana'
  const isDefault = !searchParams.get('title')

  let avatarSrc: string | ArrayBuffer = ''
  try {
    const avatarRes = await fetch(new URL('/hollali.jpeg', origin), { cache: 'force-cache' })
    if (avatarRes.ok) {
      avatarSrc = await avatarRes.arrayBuffer()
    }
  } catch {
    // fall back to initials block
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#0a0a0a',
          fontFamily: 'monospace',
          padding: '56px 64px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* grid background */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage:
              'linear-gradient(rgba(0,255,65,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            display: 'flex',
          }}
        />
        {/* glow */}
        <div
          style={{
            position: 'absolute',
            top: '-120px',
            right: '-80px',
            width: '420px',
            height: '420px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,255,65,0.18) 0%, rgba(0,255,65,0) 70%)',
            display: 'flex',
          }}
        />

        {/* top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '48px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#22c55e', display: 'flex' }} />
            <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#eab308', display: 'flex' }} />
            <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#ef4444', display: 'flex' }} />
            <div
              style={{
                marginLeft: '20px',
                fontSize: 20,
                color: '#6b7280',
                letterSpacing: '0.08em',
                display: 'flex',
              }}
            >
              hollali@portfolio:~$
            </div>
          </div>
          <div
            style={{
              fontSize: 18,
              color: '#00ff41',
              border: '1px solid rgba(0,255,65,0.35)',
              padding: '8px 16px',
              display: 'flex',
              letterSpacing: '0.08em',
            }}
          >
            hollali.dev
          </div>
        </div>

        {/* main content */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '48px', flex: 1 }}>
          {avatarSrc ? (
            <img
              src={avatarSrc as unknown as string}
              width={180}
              height={180}
              style={{
                width: 180,
                height: 180,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid #00ff41',
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              style={{
                width: 180,
                height: 180,
                borderRadius: '50%',
                border: '3px solid #00ff41',
                backgroundColor: '#111111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#00ff41',
                fontSize: 64,
                flexShrink: 0,
              }}
            >
              HK
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: isDefault ? 64 : 52,
                color: '#f5f5f5',
                lineHeight: 1.15,
                fontWeight: 700,
                marginBottom: '20px',
                display: 'flex',
              }}
            >
              {isDefault ? (
                <span style={{ display: 'flex' }}>
                  <span style={{ color: '#00ff41', marginRight: '16px' }}>&gt;</span>
                  <span>{title}</span>
                </span>
              ) : (
                <span>{title}</span>
              )}
            </div>
            <div style={{ fontSize: 28, color: '#00ff41', marginBottom: '16px', display: 'flex' }}>
              {isDefault ? subtitle : 'hollali.dev/blogs'}
            </div>
            <div style={{ fontSize: 20, color: '#8a8a8a', display: 'flex', gap: '20px', marginTop: '8px' }}>
              <span>React</span>
              <span style={{ color: '#333333' }}>•</span>
              <span>Next.js</span>
              <span style={{ color: '#333333' }}>•</span>
              <span>Node.js</span>
              <span style={{ color: '#333333' }}>•</span>
              <span>TypeScript</span>
            </div>
          </div>
        </div>

        {/* bottom command line */}
        <div
          style={{
            marginTop: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #1f1f1f',
            paddingTop: '24px',
          }}
        >
          <div style={{ fontSize: 18, color: '#555555', display: 'flex', gap: '8px' }}>
            <span style={{ color: '#00ff41' }}>$</span>
            <span>cat about.md</span>
            <span style={{ color: '#333333' }}> | </span>
            <span>ls ./projects</span>
            <span style={{ color: '#333333' }}> | </span>
            <span>./contact</span>
          </div>
          <div style={{ fontSize: 16, color: '#444444', display: 'flex' }}>
            © {new Date().getFullYear()} Hollali Kelvin
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
