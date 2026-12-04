import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const title = (searchParams.get('title') || 'InfoEdu Comunitat Valenciana').slice(0, 90);
  const subtitle = (searchParams.get('subtitle') || 'Guía de Colegios, Institutos y Formación Profesional GVA').slice(0, 120);
  const badge = (searchParams.get('badge') || 'CENTRO EDUCATIVO').slice(0, 40);
  const meta = (searchParams.get('meta') || 'Valencia • Alicante • Castellón').slice(0, 70);

  const response = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 70px',
          background: 'linear-gradient(135deg, #06131c 0%, #114b5f 60%, #1e3b4a 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '10px',
            background: 'linear-gradient(90deg, #114b5f 0%, #d38c28 50%, #f59e0b 100%)',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 22px',
              borderRadius: '999px',
              background: 'rgba(245, 158, 11, 0.2)',
              border: '1px solid rgba(245, 158, 11, 0.5)',
              color: '#fde68a',
              fontSize: 22,
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {badge}
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: '#f8fafc',
            }}
          >
            InfoEdu <span style={{ color: '#fbbf24', marginLeft: '6px' }}>CV</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1040px' }}>
          <div
            style={{
              fontSize: title.length > 48 ? 50 : 60,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.38,
              color: '#cbd5e1',
              fontWeight: 500,
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.16)',
            paddingTop: '24px',
          }}
        >
          <div style={{ fontSize: 22, color: '#bae6fd', fontWeight: 700 }}>{meta}</div>
          <div style={{ fontSize: 20, color: '#94a3b8', fontWeight: 600 }}>
            Datos Abiertos GVA • Mapa y Oferta Oficial
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );

  response.headers.set('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  return response;
}
