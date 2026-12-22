// Envia um erro que aconteceu no navegador para /api/erro (aparece nos logs da Vercel).
// Nunca manda o código do link do cliente (/r/...) nem dados digitados.
export const cleanPath = p => String(p || '').replace(/\/r\/[^/?#]+/g, '/r/[link]').replace(/[?#].*$/, '');

let sent = 0;
export function reportError(error, extra = {}) {
  try {
    if (typeof window === 'undefined' || sent >= 10) return; // no máximo 10 por página
    sent++;
    const body = JSON.stringify({
      message: String(error?.message || error || 'erro').slice(0, 500),
      stack: String(error?.stack || '').slice(0, 2000),
      digest: error?.digest || '',
      path: cleanPath(window.location.pathname),
      ...extra,
    });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/erro', new Blob([body], { type: 'application/json' }));
    else fetch('/api/erro', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
  } catch (e) { /* nunca quebra a página por causa do aviso */ }
}
