import { ImageResponse } from '@vercel/og'
import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const SIGNOS: Record<string, { simbolo: string; color: string }> = {
  aries:       { simbolo: '♈', color: '#E05555' },
  tauro:       { simbolo: '♉', color: '#7BAE6E' },
  geminis:     { simbolo: '♊', color: '#D4A843' },
  cancer:      { simbolo: '♋', color: '#8AB4C8' },
  leo:         { simbolo: '♌', color: '#E09040' },
  virgo:       { simbolo: '♍', color: '#9BAF72' },
  libra:       { simbolo: '♎', color: '#C8A96E' },
  escorpio:    { simbolo: '♏', color: '#9B5B8A' },
  sagitario:   { simbolo: '♐', color: '#C87A3A' },
  capricornio: { simbolo: '♑', color: '#8A9BAF' },
  acuario:     { simbolo: '♒', color: '#6E9BC8' },
  piscis:      { simbolo: '♓', color: '#8A7BC8' },
}

async function generarTextoHoroscopo(signo: string): Promise<string> {
  const client = new Anthropic()
  const fecha = new Date().toLocaleDateString('es-CL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: `Genera el horoscopo del dia para ${signo}. Fecha: ${fecha}. Responde SOLO con JSON sin markdown: {"texto": "2-3 oraciones, tono calido y sofisticado, espanol latinoamericano elegante"}`,
    }],
  })
  const content = response.content[0]
  if (content.type !== 'text') return ''
  try {
    const raw = content.text.trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '')
    return (JSON.parse(raw) as { texto: string }).texto
  } catch {
    return content.text.trim()
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const tipo      = searchParams.get('tipo') ?? 'horoscopo'
  const signo     = (searchParams.get('signo') ?? 'leo').toLowerCase()
  const contenido = searchParams.get('contenido') ?? ''
  const fecha     = searchParams.get('fecha') ?? new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })

  const info   = SIGNOS[signo] ?? SIGNOS['leo']
  const nombre = signo.charAt(0).toUpperCase() + signo.slice(1)
  const texto  = contenido || await generarTextoHoroscopo(nombre)

  if (tipo === 'horoscopo') {
    return new ImageResponse(
      (
        <div style={{
          width: '1080px', height: '1080px',
          background: '#100A1A',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: 'sans-serif',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Glow radial */}
          <div style={{
            position: 'absolute',
            width: '700px', height: '700px', borderRadius: '50%',
            background: `radial-gradient(circle, ${info.color}22 0%, transparent 70%)`,
            top: '190px', left: '190px',
            display: 'flex',
          }} />

          {/* Simbolo fantasma top-right */}
          <div style={{
            position: 'absolute', top: '50px', right: '70px',
            fontSize: '200px', color: info.color, opacity: 0.12,
            lineHeight: '1', display: 'flex',
          }}>
            {info.simbolo}
          </div>

          {/* Contenido central */}
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: '36px',
            padding: '0 110px',
          }}>
            <div style={{ fontSize: '88px', color: info.color, lineHeight: '1', display: 'flex' }}>
              {info.simbolo}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              <div style={{ fontSize: '64px', fontWeight: 700, color: '#F0EDE8', letterSpacing: '-0.02em', display: 'flex' }}>
                {nombre}
              </div>
              <div style={{ fontSize: '22px', color: '#C8A96E', letterSpacing: '0.14em', textTransform: 'uppercase', display: 'flex' }}>
                {fecha}
              </div>
            </div>

            <div style={{ width: '80px', height: '2px', background: '#C8A96E', opacity: 0.5, display: 'flex' }} />

            <div style={{
              fontSize: '30px', color: 'rgba(240,237,232,0.85)',
              lineHeight: 1.65, textAlign: 'center', fontStyle: 'italic',
              display: 'flex',
            }}>
              {texto}
            </div>
          </div>

          {/* Footer */}
          <div style={{
            position: 'absolute', bottom: '56px',
            display: 'flex', alignItems: 'center', gap: '12px',
            color: '#C8A96E', fontSize: '26px', opacity: 0.65,
          }}>
            <span style={{ display: 'flex' }}>* AstroLife.cl</span>
          </div>
        </div>
      ),
      { width: 1080, height: 1080 }
    )
  }

  if (tipo === 'reels') {
    return new ImageResponse(
      (
        <div style={{
          width: '1080px', height: '1920px',
          background: '#100A1A',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: 'sans-serif',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            width: '900px', height: '900px', borderRadius: '50%',
            background: `radial-gradient(circle, ${info.color}18 0%, transparent 70%)`,
            top: '510px', left: '90px',
            display: 'flex',
          }} />

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '44px', padding: '0 130px' }}>
            <div style={{ fontSize: '130px', color: info.color, lineHeight: '1', display: 'flex' }}>{info.simbolo}</div>
            <div style={{ fontSize: '86px', fontWeight: 700, color: '#F0EDE8', display: 'flex' }}>{nombre}</div>
            <div style={{ width: '80px', height: '2px', background: '#C8A96E', opacity: 0.5, display: 'flex' }} />
            <div style={{ fontSize: '40px', color: 'rgba(240,237,232,0.85)', lineHeight: 1.65, textAlign: 'center', fontStyle: 'italic', display: 'flex' }}>
              {texto}
            </div>
          </div>

          <div style={{
            position: 'absolute', bottom: '90px',
            display: 'flex', alignItems: 'center', gap: '12px',
            color: '#C8A96E', fontSize: '34px', opacity: 0.65,
          }}>
            <span style={{ display: 'flex' }}>* AstroLife.cl</span>
          </div>
        </div>
      ),
      { width: 1080, height: 1920 }
    )
  }

  return new Response('tipo no valido. Usa: horoscopo | reels', { status: 400 })
}
