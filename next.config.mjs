/** @type {import('next').NextConfig} */

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseWs = supabase.replace(/^https:/, 'wss:');
const isDev = process.env.NODE_ENV !== 'production';
// A barra de comentários da Vercel só aparece nas versões de prévia.
const vercelLive = process.env.VERCEL_ENV === 'preview' ? ' https://vercel.live' : '';

// Política de conteúdo: o navegador só carrega scripts, estilos, fontes e conexões
// de onde o site realmente usa. O Next ainda precisa de 'unsafe-inline' nos scripts.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}${vercelLive}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  `connect-src 'self'${supabase ? ` ${supabase} ${supabaseWs}` : ''}${vercelLive}${isDev ? ' ws:' : ''}`,
  `frame-src 'self'${vercelLive}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const security = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: security },
      // O endereço do link do cliente tem o código de acesso: não vaza para outros sites.
      { source: '/r/:token*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }, { key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ];
  },
};

export default nextConfig;
