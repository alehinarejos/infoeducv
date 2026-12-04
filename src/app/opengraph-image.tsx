import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const alt = 'InfoEdu CV - Buscador de Colegios, Institutos y FP de la Comunitat Valenciana';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #071923 0%, #114b5f 55%, #1c333e 100%)',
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
              gap: '14px',
              padding: '10px 22px',
              borderRadius: '999px',
              background: 'rgba(245, 158, 11, 0.18)',
              border: '1px solid rgba(245, 158, 11, 0.45)',
              color: '#fcd34d',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            INFOEDU CV • DIRECTORIO EDUCATIVO GVA
          </div>
          <div
            style={{
              fontSize: 22,
              color: '#bae6fd',
              fontWeight: 600,
            }}
          >
            Valencia • Alicante • Castellón
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '980px' }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}
          >
            Colegios, Institutos y FP en la Comunitat Valenciana
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: '#cbd5e1',
              fontWeight: 500,
            }}
          >
            Más de 3.660 centros públicos, concertados y privados, 211 ciclos oficiales de FP, mapa interactivo y enlaces directos.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          {['Infantil y Primaria', 'ESO y Bachillerato', 'Ciclos FP (DAW, DAM, TCAE…)', 'Mapa y Comparador'].map((tag) => (
            <div
              key={tag}
              style={{
                padding: '10px 20px',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                fontSize: 20,
                fontWeight: 700,
                color: '#f8fafc',
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
