'use client';
import { traduzErro } from '@/lib/erros';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { FORMATOS_GER, FUNIS, POSQ, profissoesDe, textoParaCard } from '@/lib/gerador';
import { LINES, sampleCards, ymd } from '@/lib/quadro';
import AppHeader from './AppHeader';
import { useItems, useWorkspace } from './workspace';
import { CenterMessage, btnGhost } from './ui';
import { pinkBtn } from './quadro-ui';
import { logTo, newCard } from './Aprovacao';

async function gerar(payload, mode) {
  const headers = { 'Content-Type': 'application/json' };
  if (mode === 'cloud' && supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session) headers.Authorization = 'Bearer ' + data.session.access_token;
  }
  const r = await fetch('/api/gerar', { method: 'POST', headers, body: JSON.stringify(payload) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Não consegui gerar agora. Tente de novo.');
  return j;
}

function Step({ on, title, children }) {
  return <section className={`bg-white rounded-[20px] p-5 sm:p-6 grid gap-3.5 ${on ? '' : 'opacity-45 pointer-events-none'}`}><h2 className="font-display font-extrabold text-2xl">{title}</h2>{children}</section>;
}
function Opt({ on, title, desc, onClick }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`text-left rounded-2xl p-4 grid gap-1 border-2 ${on ? 'border-[#E0457B] bg-[#EED4DC]' : 'border-transparent bg-[#F3EDE1]'}`}>
      <b className="font-display font-extrabold text-lg leading-tight">{title}</b><span className={`text-sm ${on ? 'text-[#171717]' : 'text-slate-500'}`}>{desc}</span>
    </button>
  );
}

export default function Conteudo() {
  const { state, mode, updateClient, base } = useWorkspace();
  const { items: cards, save } = useItems('card', sampleCards);
  const router = useRouter();
  const clients = state.clients;
  const [clientId, setClientId] = useState('');
  const [editPos, setEditPos] = useState(false);
  const [draft, setDraft] = useState({});
  const [g, setG] = useState({ funil: '', formato: '', tema: '', line: '', date: '' });
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [left, setLeft] = useState(null); // gerações que ainda restam hoje

  useEffect(() => { if (!clients.some(c => c.id === clientId)) setClientId(clients[0]?.id || ''); }, [clients, clientId]);
  useEffect(() => { const d = new Date(); d.setDate(d.getDate() + 7); setG(x => ({ ...x, date: x.date || ymd(d) })); }, []);

  if (!cards) return <><AppHeader /><CenterMessage title="Carregando…" /></>;
  const cl = clients.find(c => c.id === clientId);
  const pos = cl?.pos || {};
  const editing = editPos || !pos.resumo, ready = !!pos.resumo && !editPos;
  const set = (k, v) => setG(x => ({ ...x, [k]: v }));

  const doResumo = async () => {
    const ans = Object.fromEntries(POSQ.map(([k]) => [k, (draft[k] ?? pos[k] ?? '').trim()]));
    if (!ans.a1 || !ans.a2 || !ans.a3) return setErr('Responda pelo menos as 3 primeiras perguntas.');
    setBusy('resumo'); setErr('');
    try { const r = await gerar({ tipo: 'resumo', ans }, mode); setLeft(r.restantes ?? null); updateClient(cl.id, c => { c.pos = { ...ans, resumo: r.text, at: Date.now() }; }); setEditPos(false); setDraft({}); }
    catch (e) { setErr(traduzErro(e)); }
    setBusy('');
  };
  const doGerar = async () => {
    if (!g.tema.trim()) return setErr('Escreva o tema do conteúdo.');
    setBusy('gerar'); setErr(''); setOut('');
    const recent = cards.filter(c => c.client === cl.id).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 15).map(c => c.title);
    try { const r = await gerar({ tipo: 'conteudo', pos, funil: g.funil, formato: g.formato, tema: g.tema, line: g.line, recent, nicho: cl.niche || '' }, mode); setOut(r.text); setLeft(r.restantes ?? null); if (r.truncated) setErr('O texto ficou longo e foi cortado no fim.'); }
    catch (e) { setErr(traduzErro(e)); }
    setBusy('');
  };
  const enviar = () => {
    const t = textoParaCard(out, g.formato, g.tema);
    const funil = FUNIS.find(x => x[0] === g.funil)?.[1] || '';
    save(logTo(newCard({ ...t, client: cl.id, format: g.formato, date: g.date, line: g.line, funil, updatedAt: Date.now() }), 'Criou com o Gerador (' + funil + ')'));
    router.push(base + '/aprovacao');
  };

  return (
    <div className="fade-in">
      <AppHeader />
      <main className="gutter max-w-[880px] mx-auto py-8 grid gap-5">
        <div>
          <p className="text-xs font-semibold text-[#B82E62] eyebrow">Conteúdo</p>
          <h1 className="font-display font-extrabold text-4xl tracking-tight mt-1">Gerador de roteiros</h1>
          <p className="text-sm text-slate-500 mt-1">Reels, carrosséis e posts preguiçosos por funil, no posicionamento de cada cliente. O conteúdo vai direto para o quadro de aprovação.</p>
          <p className="text-sm text-slate-600 mt-2">As respostas e o tema são enviados à IA para gerar o texto. Não coloque dados de pacientes, de processos ou outras informações sensíveis.</p>
        </div>
        {mode === 'demo' && <p className="bg-[#F6E7A1] rounded-2xl p-4 text-sm">Na demonstração o gerador fica desligado (cada geração usa a IA). Você pode ver o passo a passo; para gerar, <a href="/entrar?criar=1" className="font-semibold underline">crie sua conta</a>.</p>}
        {!clients.length ? <Step on title="Para quem é o conteúdo?"><p className="text-slate-500">Cadastre um cliente em Performance para começar.</p></Step> : <>
          <Step on title="Para quem é o conteúdo?">
            <label className="grid gap-1.5 text-sm font-semibold">Cliente
              <select className="text-input" value={clientId} onChange={e => { setClientId(e.target.value); setEditPos(false); setDraft({}); setOut(''); }}>{clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </label>
            {editing ? <>
              <p className="text-[17px]">Antes de criar os conteúdos, preciso entender o posicionamento para que os roteiros não fiquem genéricos.</p>
              {POSQ.map(([k, q, hint]) => (
                <label key={k} className="grid gap-1.5 text-sm font-semibold">{q}{hint && <span className="font-normal text-slate-500 text-xs">{hint}</span>}
                  <textarea className="text-input min-h-[64px]" rows={2} value={draft[k] ?? pos[k] ?? ''} onChange={e => setDraft(d => ({ ...d, [k]: e.target.value }))} />
                </label>
              ))}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={pinkBtn} disabled={!!busy} onClick={doResumo}>{busy === 'resumo' ? 'Montando o resumo…' : 'Gerar resumo estratégico'}</button>
                <button type="button" className={btnGhost + ' !py-2.5'} onClick={() => { const ans = Object.fromEntries(POSQ.map(([k]) => [k, (draft[k] ?? pos[k] ?? '').trim()])); if (!ans.a1) return setErr('Responda pelo menos a primeira pergunta.'); updateClient(cl.id, c => { c.pos = { ...ans, resumo: POSQ.map(([k, q]) => q + ' ' + (ans[k] || '—')).join('\n') }; }); setEditPos(false); }}>Usar as respostas como resumo</button>
                {pos.resumo && <button type="button" className={btnGhost + ' !py-2.5'} onClick={() => { setEditPos(false); setDraft({}); }}>Cancelar</button>}
              </div>
            </> : <>
              <label className="grid gap-1.5 text-sm font-semibold">Resumo estratégico (base de todos os conteúdos deste cliente)
                <textarea className="text-input" rows={7} defaultValue={pos.resumo} key={cl.id + (pos.at || '')} onBlur={e => { const v = e.target.value.trim(); if (v && v !== pos.resumo) updateClient(cl.id, c => { c.pos = { ...c.pos, resumo: v }; }); }} />
              </label>
              <div><button type="button" className={btnGhost + ' !py-2.5'} onClick={() => { setEditPos(true); setDraft({ ...pos }); }}>Refazer diagnóstico</button></div>
            </>}
          </Step>
          <Step on={ready} title="Qual é o objetivo do conteúdo?">
            <div className="grid sm:grid-cols-3 gap-2.5">{FUNIS.map(([k, t, d]) => <Opt key={k} on={g.funil === k} title={t} desc={d} onClick={() => set('funil', k)} />)}</div>
          </Step>
          <Step on={ready && !!g.funil} title="Reels, carrossel ou preguiçoso?">
            <div className="grid sm:grid-cols-3 gap-2.5">{FORMATOS_GER.map(([k, d]) => <Opt key={k} on={g.formato === k} title={k} desc={d} onClick={() => set('formato', k)} />)}</div>
          </Step>
          <Step on={ready && !!g.funil && !!g.formato} title="Qual assunto você quer abordar?">
            <label className="grid gap-1.5 text-sm font-semibold">Tema, dúvida, ideia ou problema do cliente. Pode ser só algumas palavras.
              <textarea className="text-input" rows={3} placeholder="Ex.: clientes que só aparecem em dezembro" value={g.tema} onChange={e => set('tema', e.target.value)} />
            </label>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="grid gap-1.5 text-sm font-semibold">Linha editorial<select className="text-input" value={g.line} onChange={e => set('line', e.target.value)}><option value="">Sem linha</option>{LINES.map(l => <option key={l.n}>{l.n}</option>)}</select></label>
              <label className="grid gap-1.5 text-sm font-semibold">Data prevista<input type="date" className="text-input" value={g.date} onChange={e => set('date', e.target.value)} /></label>
            </div>
            {profissoesDe(cl.niche, pos.a1, pos.a3, pos.resumo).map(p => <p key={p.key} className="text-xs text-slate-600 rounded-lg bg-white/70 border border-slate-200 px-3 py-2">⚖️ {p.nome}: o conteúdo segue as regras de publicidade ({p.norma}). Mesmo assim, revise antes de publicar.</p>)}
            <div><button type="button" className={pinkBtn + ' !py-3 text-[17px]'} disabled={!!busy} onClick={doGerar}>{busy === 'gerar' ? 'Criando… (20 s a 1 min)' : 'Criar conteúdo'}</button></div>
          </Step>
        </>}
        {err && <p className="text-sm font-semibold text-rose-600" role="alert">{err}</p>}
        {left != null && <p className="text-sm text-slate-600" role="status">Você ainda pode gerar {left} {left === 1 ? 'vez' : 'vezes'} hoje.</p>}
        {out && <section className="bg-white rounded-[20px] p-5 sm:p-6 grid gap-3.5">
          <h2 className="font-display font-extrabold text-2xl">Conteúdo</h2>
          <textarea className="text-input min-h-[360px] leading-relaxed" value={out} onChange={e => setOut(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={pinkBtn} onClick={enviar}>Enviar para o quadro</button>
            <button type="button" className={btnGhost + ' !py-2.5'} disabled={!!busy} onClick={doGerar}>Gerar outra versão</button>
            <button type="button" className={btnGhost + ' !py-2.5'} onClick={() => navigator.clipboard?.writeText(out)}>Copiar texto</button>
          </div>
        </section>}
      </main>
    </div>
  );
}
