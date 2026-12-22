import { ImageResponse } from 'next/og';
import { site } from '@/site.config';

// Imagem que aparece quando o link do site é compartilhado no WhatsApp, Instagram etc.
export const alt = `${site.name}: agência de social media e painel para gestoras`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#F7F3EF', padding: 72, color: '#171717' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1 }}>IN AURO</div>
        <div style={{ fontSize: 36, fontStyle: 'italic', color: '#C2346A' }}>agência</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>Social media com método, do primeiro contato ao relatório</div>
        <div style={{ fontSize: 30, color: '#4b4540' }}>Prospecção · Aprovação de conteúdo · Gerador de roteiros · Performance</div>
      </div>
      <div style={{ display: 'flex', height: 14, width: 220, borderRadius: 7, background: '#E0457B' }} />
    </div>,
    size,
  );
}
