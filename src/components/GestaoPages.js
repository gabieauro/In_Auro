'use client';
import { useState } from 'react';
import Link from 'next/link';
import { todayISO } from '@/lib/format';
import { PILARES, PILAR_DOT, applyContentChange, isLateApproval } from '@/lib/gestao';
import { useWorkspace } from './workspace';
import AppHeader from './AppHeader';
import { ContentCard, ContentEditor } from './gestao-tabs';
import { Chip, MonthCalendar, shortDate } from './gestao-ui';
import { Avatar, btnGhost, btnPrimary, card } from './ui';

function PageTitle({ eyebrow, title, hint, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <p className="text-xs font-semibold text-emerald-700 eyebrow">{eyebrow}</p>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight mt-1">{title}</h1>
        {hint && <p className="text-sm text-slate-500 mt-1 max-w-2xl">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

/** Abre o editor de um conteúdo de qualquer cliente. */
function useContentEditing() {
  const { state, updateClient } = useWorkspace();
  const [editing, setEditing] = useState(null); // { clientId, item }
  const editor = editing && (
    <ContentEditor item={editing.item} onClose={() => setEditing(null)}
      onSave={item => { updateClient(editing.clientId, c => applyContentChange(c, item.id, item)); setEditing(null); }}
      onDelete={() => { updateClient(editing.clientId, c => { c.pipeline = c.pipeline.filter(p => p.id !== editing.item.id); }); setEditing(null); }} />
  );
  const open = (clientId, item) => setEditing({ clientId, item });
  return { state, updateClient, open, editor };
}

/* ---------- Calendário Editorial (todos os clientes) ---------- */
export function CalendarioGeral() {
  const { state, open, editor } = useContentEditing();
  const [ym, setYm] = useState(todayISO().slice(0, 7));
  const [clientId, setClientId] = useState('todos');
  const clients = state.clients.filter(c => c.status !== 'Encerrado');
  const byId = Object.fromEntries(state.clients.map(c => [c.id, c]));
  const items = clients.filter(c => clientId === 'todos' || c.id === clientId)
    .flatMap(c => c.pipeline.map(p => ({ ...p, clientId: c.id })));

  return (
    <div className="fade-in">
      <AppHeader />
      <main className="gutter max-w-6xl mx-auto py-8">
        <PageTitle eyebrow="Planejamento" title="Calendário Editorial" hint="Os conteúdos de todos os clientes no mês. Monte o calendário do mês seguinte até o dia 25 e envie para aprovação.">
          <div>
            <label htmlFor="cal-cliente" className="text-xs font-medium text-slate-600">Cliente</label>
            <select id="cal-cliente" className="text-input mt-1 !w-56" value={clientId} onChange={e => setClientId(e.target.value)}>
              <option value="todos">Todos os clientes</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </PageTitle>
        <div className="flex flex-wrap gap-3 mb-4 text-xs text-slate-500">
          {PILARES.map(p => <span key={p} className="inline-flex items-center gap-1.5"><span className={`w-2 h-2 rounded-full ${PILAR_DOT[p]}`} />{p}</span>)}
        </div>
        <MonthCalendar ym={ym} setYm={setYm} items={items}
          renderItem={p => <ContentCard key={p.id} item={p} compact client={clientId === 'todos' ? byId[p.clientId] : null} onOpen={() => open(p.clientId, state.clients.find(c => c.id === p.clientId).pipeline.find(x => x.id === p.id))} />} />
        {clients.length === 0 && <p className="text-sm text-slate-500 mt-4">Cadastre um cliente para começar a planejar.</p>}
      </main>
      {editor}
    </div>
  );
}

/* ---------- Central de Aprovação ---------- */
const approvalMessage = (c, items, late) => {
  const first = c.commercial?.approver || c.commercial?.contact || c.name;
  const lines = items.map(p => `• ${shortDate(p.date)} — ${p.title}${p.link ? ` (${p.link})` : ''}`).join('\n');
  const nome = first.split(' ')[0];
  return late
    ? `Oi, ${nome}! Tudo bem? Estes conteúdos ainda estão aguardando sua aprovação:\n${lines}\nO primeiro está programado para ${shortDate(items[0].date)}. Consegue olhar hoje? 🙏`
    : `Oi, ${nome}! Os conteúdos estão prontos para sua aprovação ✨\n${lines}\nPara cada um, me responde com ✅ (aprovado) ou ✏️ + o ajuste. Assim mantemos o calendário em dia!`;
};

function CopyButton({ text, children }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2000); }
    catch (e) { window.prompt('Copie a mensagem:', text); }
  };
  return <button type="button" className={btnGhost + ' !py-1 !text-xs'} onClick={copy}>{done ? 'Mensagem copiada' : children}</button>;
}

export function AprovacoesGeral() {
  const { state, updateClient, open, editor } = useContentEditing();
  const { base } = useWorkspace();
  const [notes, setNotes] = useState({});
  const today = todayISO();
  const groups = state.clients
    .map(c => ({ c, waiting: c.pipeline.filter(p => p.status === 'Em aprovação').sort((a, b) => (a.date || '').localeCompare(b.date || '')), fixing: c.pipeline.filter(p => p.status === 'Ajustes') }))
    .filter(g => g.waiting.length || g.fixing.length)
    .sort((a, b) => b.waiting.filter(p => isLateApproval(p, today)).length - a.waiting.filter(p => isLateApproval(p, today)).length);
  const total = groups.reduce((s, g) => s + g.waiting.length, 0);
  const late = groups.reduce((s, g) => s + g.waiting.filter(p => isLateApproval(p, today)).length, 0);

  const approve = (c, p) => updateClient(c.id, cl => applyContentChange(cl, p.id, { status: 'Aprovado', approvedAt: today, approvedBy: cl.commercial?.approver || '' }));
  const askFix = (c, p) => {
    const note = (notes[p.id] || '').trim();
    updateClient(c.id, cl => applyContentChange(cl, p.id, { status: 'Ajustes', clientNotes: note || p.clientNotes }));
    setNotes(n => ({ ...n, [p.id]: '' }));
  };
  const resend = (c, p) => updateClient(c.id, cl => applyContentChange(cl, p.id, { status: 'Em aprovação', approvalDue: '' }));

  return (
    <div className="fade-in">
      <AppHeader />
      <main className="gutter max-w-6xl mx-auto py-8">
        <PageTitle eyebrow="Aprovação" title="Central de Aprovação" hint="Tudo que está com o cliente, em um lugar só. Registre aqui o retorno que chegou pelo WhatsApp e copie a mensagem de envio ou de cobrança.">
          <dl className="flex gap-8 text-sm">
            <div><dt className="text-slate-500">Aguardando</dt><dd className="font-semibold text-slate-900 tnum text-lg">{total}</dd></div>
            <div><dt className="text-slate-500">Atrasadas</dt><dd className={`font-semibold tnum text-lg ${late ? 'text-rose-600' : 'text-slate-900'}`}>{late}</dd></div>
          </dl>
        </PageTitle>

        {groups.length === 0 && (
          <div className={`${card} p-10 text-center`}>
            <h2 className="text-lg font-semibold text-slate-900">Nada aguardando aprovação</h2>
            <p className="text-sm text-slate-500 mt-1">Quando um conteúdo for para “Em aprovação” na aba Produção do cliente, ele aparece aqui.</p>
          </div>
        )}

        <div className="grid gap-5">
          {groups.map(({ c, waiting, fixing }) => {
            const lateItems = waiting.filter(p => isLateApproval(p, today));
            return (
              <section key={c.id} className={`${card} overflow-hidden`} aria-label={c.name}>
                <header className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50/60">
                  <Avatar client={c} size={36} />
                  <div className="min-w-0 flex-1">
                    <Link href={`${base}/cliente/${c.id}?aba=producao`} className="font-semibold text-slate-900 hover:underline">{c.name}</Link>
                    <div className="text-xs text-slate-500">Aprova: {c.commercial?.approver || c.commercial?.contact || 'não informado'}</div>
                  </div>
                  {waiting.length > 0 && <CopyButton text={approvalMessage(c, waiting, false)}>Copiar mensagem de envio</CopyButton>}
                  {lateItems.length > 0 && <CopyButton text={approvalMessage(c, lateItems, true)}>Copiar cobrança</CopyButton>}
                </header>
                <ul className="divide-y divide-slate-100">
                  {waiting.map(p => {
                    const isLate = isLateApproval(p, today);
                    return (
                      <li key={p.id} className="px-4 py-3 grid gap-2 md:grid-cols-[1fr_auto] md:items-center">
                        <div className="min-w-0">
                          <button type="button" onClick={() => open(c.id, p)} className="text-sm font-medium text-slate-900 hover:underline text-left">{p.title}</button>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span>Publica {shortDate(p.date)}</span>
                            <Chip className="bg-slate-100 text-slate-600">{p.format}</Chip>
                            {isLate ? <Chip className="bg-rose-50 text-rose-700">Prazo venceu em {shortDate(p.approvalDue)}</Chip> : p.approvalDue && <span>Prazo {shortDate(p.approvalDue)}</span>}
                            {p.round > 0 && <Chip className="bg-slate-100 text-slate-600">{p.round}ª rodada</Chip>}
                            {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="text-emerald-700 hover:underline">abrir arte</a>}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label htmlFor={`aj-${p.id}`} className="sr-only">Ajuste pedido</label>
                          <input id={`aj-${p.id}`} className="text-input !py-1 !text-xs !w-48" placeholder="Ajuste pedido (opcional)" value={notes[p.id] || ''} onChange={e => setNotes(n => ({ ...n, [p.id]: e.target.value }))} />
                          <button type="button" className={btnGhost + ' !py-1 !text-xs'} onClick={() => askFix(c, p)}>✏️ Ajuste</button>
                          <button type="button" className={btnPrimary + ' !py-1 !text-xs'} onClick={() => approve(c, p)}>✅ Aprovado</button>
                        </div>
                      </li>
                    );
                  })}
                  {fixing.map(p => (
                    <li key={p.id} className="px-4 py-3 grid gap-2 md:grid-cols-[1fr_auto] md:items-center bg-rose-50/30">
                      <div className="min-w-0">
                        <button type="button" onClick={() => open(c.id, p)} className="text-sm font-medium text-slate-900 hover:underline text-left">{p.title}</button>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <Chip className="bg-rose-50 text-rose-700">Em ajuste</Chip>
                          {p.clientNotes && <span>“{p.clientNotes}”</span>}
                        </div>
                      </div>
                      <button type="button" className={btnGhost + ' !py-1 !text-xs'} onClick={() => resend(c, p)}>Reenviar para aprovação</button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
      {editor}
    </div>
  );
}
