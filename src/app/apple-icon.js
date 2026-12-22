import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#171717', color: '#F7F3EF', fontSize: 84, fontWeight: 800, position: 'relative' }}>
      IA
      <div style={{ position: 'absolute', top: 30, right: 30, width: 24, height: 24, borderRadius: 12, background: '#E0457B' }} />
    </div>,
    size,
  );
}
