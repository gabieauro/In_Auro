// Recebe os erros do navegador e escreve nos logs da Vercel (Logs → filtre por "in-auro").
// Não guarda nada no banco. Para receber aviso por e-mail, crie um alerta de log na Vercel.
import { cleanPath } from '@/lib/report-error';

const noToken = s => String(s || '').replace(/\/r\/[^/?#\s"']+/g, '/r/[link]');

export const runtime = 'nodejs';

export async function POST(req) {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > 8000) return new Response(null, { status: 413 });
  let b = {};
  try { b = JSON.parse((await req.text()).slice(0, 8000)); } catch (e) { return new Response(null, { status: 400 }); }
  console.error('[in-auro] erro-no-navegador', JSON.stringify({
    message: noToken(b.message).slice(0, 500),
    stack: noToken(b.stack).slice(0, 2000),
    digest: String(b.digest || '').slice(0, 100),
    kind: String(b.kind || '').slice(0, 20),
    path: cleanPath(b.path).slice(0, 200),
    ua: (req.headers.get('user-agent') || '').slice(0, 160),
  }));
  return new Response(null, { status: 204 });
}
