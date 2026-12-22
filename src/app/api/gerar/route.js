import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';
import { METODO, promptConteudo, promptResumo } from '@/lib/gerador';

// Gera o resumo de posicionamento ou o roteiro. A chave fica só no servidor (ANTHROPIC_API_KEY).
export const runtime = 'nodejs';
export const maxDuration = 120;

const MAX = 4000;
const SEM_CONTA = 'Entre na sua conta para usar o gerador. Na demonstração ele fica desligado.';
// Gerações por pessoa por dia (horário de Brasília). Mude com a variável GERADOR_LIMITE_DIA.
const LIMITE_DIA = Math.max(1, parseInt(process.env.GERADOR_LIMITE_DIA, 10) || 20);
const clip = (v, n = MAX) => String(v ?? '').slice(0, n);

export async function POST(req) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'O gerador ainda não foi ligado: falta a variável ANTHROPIC_API_KEY no servidor (veja o README).' }, { status: 503 });
  }
  // Só quem tem conta usa o gerador (cada geração custa). Sem Supabase, só com GERADOR_ABERTO=1 (uso local).
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let db = null;
  if (url && anon) {
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token) return Response.json({ error: SEM_CONTA }, { status: 401 });
    db = createClient(url, anon, {
      global: { headers: { Authorization: 'Bearer ' + token } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await db.auth.getUser(token);
    if (error || !data?.user) return Response.json({ error: SEM_CONTA }, { status: 401 });
  } else if (process.env.GERADOR_ABERTO !== '1') {
    return Response.json({ error: SEM_CONTA }, { status: 401 });
  }

  let body;
  try { body = await req.json(); } catch (e) { return Response.json({ error: 'Pedido inválido.' }, { status: 400 }); }
  if (!body || typeof body !== 'object') return Response.json({ error: 'Pedido inválido.' }, { status: 400 });

  let prompt;
  if (body.tipo === 'resumo') {
    const ans = Object.fromEntries(['a1', 'a2', 'a3', 'a4', 'a5'].map(k => [k, clip(body.ans?.[k], 1500)]));
    if (!ans.a1 || !ans.a2 || !ans.a3) return Response.json({ error: 'Responda pelo menos as 3 primeiras perguntas.' }, { status: 400 });
    prompt = promptResumo(ans);
  } else if (body.tipo === 'conteudo') {
    const pos = Object.fromEntries(['a1', 'a2', 'a3', 'a4', 'a5', 'resumo'].map(k => [k, clip(body.pos?.[k], 3000)]));
    const funil = ['topo', 'meio', 'fundo'].includes(body.funil) ? body.funil : null;
    const formato = ['Reels', 'Carrossel', 'Preguiçoso'].includes(body.formato) ? body.formato : null;
    const tema = clip(body.tema, 1000).trim();
    if (!pos.resumo || !funil || !formato || !tema) return Response.json({ error: 'Faltam informações para gerar.' }, { status: 400 });
    const recent = Array.isArray(body.recent) ? body.recent.slice(0, 15).map(t => clip(t, 120)) : [];
    prompt = promptConteudo({ pos, funil, formato, tema, line: clip(body.line, 60), recent, nicho: clip(body.nicho, 120) });
  } else {
    return Response.json({ error: 'Pedido inválido.' }, { status: 400 });
  }

  // Conta a geração antes de chamar a IA. Se a cota não puder ser conferida, não gera.
  let restantes = null;
  if (db) {
    const { data: left, error } = await db.rpc('use_generation', { p_limit: LIMITE_DIA });
    if (error) {
      console.error('gerar: cota', error.code, error.message);
      return Response.json({ error: 'O gerador está em manutenção. Tente de novo mais tarde.' }, { status: 503 });
    }
    if (left < 0) return Response.json({ error: `Você chegou ao limite de ${LIMITE_DIA} gerações de hoje. Amanhã o limite volta.` }, { status: 429 });
    restantes = left;
  }

  const client = new Anthropic({ timeout: 110_000, maxRetries: 0 }) // cabe nos 120 s da função;
  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-6',
      max_tokens: 6000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium' },
      system: METODO,
      messages: [{ role: 'user', content: prompt }],
    });
    if (response.stop_reason === 'refusal') return Response.json({ error: 'Não foi possível gerar com esse tema. Tente reformular.' }, { status: 422 });
    const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
    return Response.json({ text, truncated: response.stop_reason === 'max_tokens', restantes });
  } catch (error) {
    console.error('gerar: IA', error?.status, error?.request_id || error?.name);
    if (error instanceof Anthropic.RateLimitError) return Response.json({ error: 'Muitos pedidos seguidos. Tente de novo daqui a pouco.' }, { status: 429 });
    if (error instanceof Anthropic.AuthenticationError) return Response.json({ error: 'A chave ANTHROPIC_API_KEY do servidor não é válida.' }, { status: 500 });
    if (error instanceof Anthropic.APIError) return Response.json({ error: 'O gerador falhou (' + error.status + '). Tente de novo.' }, { status: 502 });
    return Response.json({ error: 'Não consegui gerar agora. Tente de novo.' }, { status: 500 });
  }
}
