'use client';
import { useMemo, useState } from 'react';
import { newId } from '@/lib/format';
import { COLS, FORMATS, LINES, colName, isLate, ymd } from '@/lib/quadro';
import AppHeader from './AppHeader';
import { useWorkspace } from './workspace';
import { useCards } from './useCards';
import { shareValid } from '@/lib/store';
import { CenterMessage, btnAccent, btnGhost } from './ui';
import { Board, Calendar, CardBody, Sheet, pinkBtn } from './quadro-ui';

const SEEN = 'in-auro-seen-v1';

export function newCard(extra) {
  return { id: newId(), client: '', title: '', format: 'Post', date: ymd(new Date()), col: 'ideias', line: '', slides: '', copy: '', link: '', comments: [], history: [], ...extra };
}
export const logTo = (c, a, note) => ({ ...c, history: [...(c.history || []), { a, note: note || '', role: 'Gestora', at: Date.now() }] });

export default function Aprovacao() {
  const { state, mode } = useWorkspace();
  const { cards, saveCard, remove, error, notice, clearNotice } = useCards();
  const save = c => saveCard(c, (cards || []).find(x => x.id === c.id));
  const [view, setView] = useState('board');
  const [f, setF] = useState({ client: '', format: '', month: '' });
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [seen, setSeen] = useState(() => { try { return +localStorage.getItem(SEEN) || 0; } catch (e) { return 0; } });

  const clients = state.clients;
  const nameOf = c => clients.find(x => x.id === c.client)?.name || 'Sem cliente';
  const list = useMemo(() => (cards || []).filter(c => (!f.client || c.client === f.client) && (!f.format || c.format === f.format) && (!f.month || (c.date || '').startsWith(f.month))), [cards, f]);

  if (!cards) return <><AppHeader /><CenterMessage title="Carregando o quadro…" /></>;

  const novas = list.filter(c => (c.history || []).some(h => h.role === 'Cliente' && h.at > seen)).length;
  const esperando = list.filter(c => c.col === 'aprovacao').length, atrasados = list.filter(isLate).length;
  const move = (id, col) => {
    const c = cards.find(x => x.id === id); if (!c || c.col === col) return;
    save(logTo({ ...c, col, sentAt: col === 'aprovacao' ? Date.now() : c.sentAt, updatedAt: Date.now() }, 'Moveu para ' + colName(col)));
  };
  const card = cards.find(c => c.id === open);

  return (
    <div className="fade-in">
      <AppHeader><button type="button" className={btnAccent} onClick={() => setEditing(newCard({ client: f.client || clients[0]?.id || '' }))}>+ Novo card</button></AppHeader>
      <main className="gutter max-w-[1400px] mx-auto py-8">
        <div className="grid md:grid-cols-[minmax(0,1fr)_auto] gap-4 items-end mb-5">
          <div>
            <p className="text-xs font-semibold text-[#B82E62] eyebrow">Aprovação de conteúdo</p>
            <h1 className="font-display font-extrabold text-4xl tracking-tight mt-1">Todos os clientes</h1>
            <p className="text-sm text-slate-500 mt-1">{clients.length} clientes · {cards.length} conteúdos. O cliente aprova pelo mesmo link do relatório.</p>
          </div>
          <button type="button" onClick={() => { const t = Date.now(); setSeen(t); try { localStorage.setItem(SEEN, String(t)); } catch (e) {} }}
            className="bg-[#EED4DC] rounded-2xl px-4 py-3 flex items-center gap-3 text-left" title="Marcar respostas como vistas">
            <b className={`font-display font-extrabold text-4xl leading-none ${novas ? 'text-[#B82E62]' : ''}`}>{novas}</b>
            <span className="font-semibold leading-tight text-sm max-w-[16em]">{novas === 1 ? 'resposta nova de cliente' : 'respostas novas de clientes'} · {esperando} esperando{atrasados ? `, ${atrasados} há mais de 48h` : ''}</span>
          </button>
        </div>
        {error && <p className="mb-3 text-sm text-rose-600">{error}</p>}
        {notice && <p role="status" className="mb-3 text-sm text-amber-800 bg-amber-50 rounded-lg px-3 py-2 flex justify-between gap-3">{notice}<button type="button" onClick={clearNotice} aria-label="Fechar aviso">✕</button></p>}
        {mode === 'cloud' && !clients.length && <p className="mb-4 text-sm bg-white rounded-xl p-3">Cadastre um cliente em <b>Performance</b> primeiro: o quadro usa os mesmos clientes.</p>}
        <div className="flex flex-wrap gap-2.5 items-center pb-4">
          <div className="flex bg-[#EFE8DC] rounded-xl p-1" role="group" aria-label="Visão">
            {[['board', 'Quadro'], ['cal', 'Calendário']].map(([k, l]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)} className={`px-4 py-1.5 rounded-lg font-semibold text-sm ${view === k ? 'bg-[#171717] text-white' : ''}`}>{l}</button>)}
          </div>
          <span className="flex-1" />
          <select aria-label="Filtrar por cliente" className="text-input !w-auto" value={f.client} onChange={e => setF({ ...f, client: e.target.value })}><option value="">Todos os clientes</option>{clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select aria-label="Filtrar por formato" className="text-input !w-auto" value={f.format} onChange={e => setF({ ...f, format: e.target.value })}><option value="">Todos os formatos</option>{FORMATS.map(x => <option key={x}>{x}</option>)}</select>
          <input type="month" aria-label="Filtrar por mês" className="text-input !w-auto" value={f.month} onChange={e => setF({ ...f, month: e.target.value })} />
        </div>
        {view === 'board' ? <Board cards={list} clientName={nameOf} onOpen={setOpen} onMove={move} /> : <Calendar cards={list} onOpen={setOpen} />}
      </main>

      {card && !editing && <Sheet label={card.title} onClose={() => setOpen(null)}>
        <CardBody c={card} clientName={nameOf(card)} showHistory
          onComment={t => save(logTo({ ...card, comments: [...(card.comments || []), { about: 'Geral', text: t, role: 'Gestora', at: Date.now() }] }, 'Comentou', t.slice(0, 80)))}
          top={<NotifyClient c={card} />}>
          <div className="flex flex-wrap gap-3 items-end">
            <label className="grid gap-1 text-sm font-semibold">Mover para
              <select className="text-input" value={card.col} onChange={e => move(card.id, e.target.value)}>{COLS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            </label>
            <button type="button" className="rounded-xl bg-[#171717] text-white font-semibold px-4 py-2.5" onClick={() => setEditing(card)}>Editar</button>
            <button type="button" className={btnGhost + ' !py-2.5'} onClick={() => { const d = logTo({ ...card, id: newId(), title: card.title + ' (cópia)', col: 'ideias', comments: [], history: [], sentAt: null }, 'Duplicou de “' + card.title + '”'); save(d); setOpen(d.id); }}>Duplicar</button>
            <DeleteBtn onConfirm={() => { remove(card.id); setOpen(null); }} />
          </div>
        </CardBody>
      </Sheet>}

      {editing && <Sheet label="Editar card" onClose={() => setEditing(null)}>
        <CardEditor c={editing} clients={clients} onCancel={() => setEditing(null)}
          onSave={c => { const isNew = !cards.some(x => x.id === c.id); const prev = cards.find(x => x.id === c.id); const sent = c.col === 'aprovacao' && prev?.col !== 'aprovacao' ? { sentAt: Date.now() } : {}; save(logTo({ ...c, ...sent }, isNew ? 'Criou o card' : 'Editou o card')); setEditing(null); setOpen(c.id); }} />
      </Sheet>}
    </div>
  );
}

function DeleteBtn({ onConfirm }) {
  const [armed, setArmed] = useState(false);
  return <button type="button" className={armed ? pinkBtn : btnGhost + ' !py-2.5'} onClick={() => armed ? onConfirm() : setArmed(true)}>{armed ? 'Tocar de novo para excluir' : 'Excluir'}</button>;
}

/** Avisar o cliente no WhatsApp com o link dele (o mesmo do relatório). */
function NotifyClient({ c }) {
  const { state, updateClient, setShare, mode } = useWorkspace();
  const [busy, setBusy] = useState(false);
  const cl = state.clients.find(x => x.id === c.client);
  if (!cl || c.col !== 'aprovacao') return null;
  const expired = !!cl.shareToken && !shareValid(cl);
  const link = cl.shareToken && !expired ? `${window.location.origin}/r/${cl.shareToken}?aba=aprovar` : '';
  const wa = String(cl.whatsapp || '').replace(/\D/g, '');
  const msg = `Oi! Tem conteúdo novo esperando sua aprovação: “${c.title}”. É só abrir: ${link}`;
  return (
    <div className="bg-[#F6E7A1] rounded-2xl p-4 grid gap-3">
      <b>Avisar {cl.name} que chegou algo para aprovar</b>
      {!link ? (
        <div className="flex flex-wrap gap-2 items-center">
          <button type="button" disabled={busy} className={pinkBtn} onClick={async () => { setBusy(true); try { await setShare(cl.id, true); } finally { setBusy(false); } }}>{busy ? 'Criando…' : expired ? 'Gerar link novo' : 'Criar link do cliente'}</button>
          <span className="text-xs">{expired ? 'O link anterior passou dos 90 dias e parou de abrir. ' : ''}O link mostra o relatório e os conteúdos para aprovar e vale 90 dias.{mode === 'demo' ? ' Na demonstração, só abre neste navegador.' : ''}</span>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 items-end">
          <label className="grid gap-1 text-xs font-semibold">WhatsApp do cliente (com DDI e DDD)
            <input className="text-input !w-56" inputMode="tel" placeholder="5511999990000" defaultValue={cl.whatsapp || ''} onBlur={e => { const v = e.target.value.trim(); if (v !== (cl.whatsapp || '')) updateClient(cl.id, x => { x.whatsapp = v; }); }} />
          </label>
          {wa ? <a className={pinkBtn} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`}>Enviar no WhatsApp</a>
            : <button type="button" className={pinkBtn} onClick={() => navigator.clipboard?.writeText(msg)}>Copiar mensagem</button>}
          <a className="text-sm underline font-semibold py-2" href={link} target="_blank" rel="noreferrer">Ver como cliente</a>
        </div>
      )}
    </div>
  );
}

export function CardEditor({ c, clients, onSave, onCancel }) {
  const [d, setD] = useState(c);
  const [err, setErr] = useState('');
  const set = (k, v) => setD(x => ({ ...x, [k]: v }));
  const lbl = 'grid gap-1.5 text-sm font-semibold';
  return (
    <div className="grid gap-4">
      <h2 className="font-display font-extrabold text-3xl">{c.title ? 'Editar card' : 'Novo card'}</h2>
      {!clients.length && <p className="bg-[#F6E7A1] rounded-xl p-3 text-sm">Cadastre um cliente em Performance primeiro.</p>}
      <label className={lbl}>Título<input className="text-input" value={d.title} onChange={e => set('title', e.target.value)} placeholder="Ex.: 3 erros no primeiro treino" /></label>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className={lbl}>Cliente<select className="text-input" value={d.client} onChange={e => set('client', e.target.value)}><option value="">Escolha</option>{clients.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label className={lbl}>Formato<select className="text-input" value={d.format} onChange={e => set('format', e.target.value)}>{FORMATS.map(x => <option key={x}>{x}</option>)}</select></label>
        <label className={lbl}>Data prevista<input type="date" className="text-input" value={d.date} onChange={e => set('date', e.target.value)} /></label>
        <label className={lbl}>Etapa<select className="text-input" value={d.col} onChange={e => set('col', e.target.value)}>{COLS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <label className={lbl}>Linha editorial<select className="text-input" value={d.line} onChange={e => set('line', e.target.value)}><option value="">Sem linha</option>{LINES.map(l => <option key={l.n}>{l.n}</option>)}</select></label>
        <label className={lbl}>Link da arte ou vídeo (Canva, Drive…)<input className="text-input" value={d.link || ''} onChange={e => set('link', e.target.value)} placeholder="https://" /></label>
      </div>
      <label className={lbl}>Texto dos slides <span className="font-normal text-slate-500 text-xs">Um slide por linha. Vira a prévia que o cliente vê.</span><textarea className="text-input" rows={4} value={d.slides || ''} onChange={e => set('slides', e.target.value)} /></label>
      <label className={lbl}>Roteiro ou legenda<textarea className="text-input" rows={7} value={d.copy || ''} onChange={e => set('copy', e.target.value)} /></label>
      {err && <p className="text-sm text-rose-600">{err}</p>}
      <div className="flex gap-2">
        <button type="button" className={pinkBtn} onClick={() => { if (!d.title.trim()) return setErr('Dê um título ao card.'); if (!d.client) return setErr('Escolha um cliente.'); if (d.link && !/^https:\/\//.test(d.link)) return setErr('O link precisa começar com https://'); onSave({ ...d, title: d.title.trim(), updatedAt: Date.now() }); }}>Salvar card</button>
        <button type="button" className={btnGhost + ' !py-2.5'} onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  );
}
