'use client';
import { useState } from 'react';
import { todayISO } from '@/lib/format';
import { PILARES, PILAR_DOT, applyContentChange } from '@/lib/gestao';
import { useWorkspace } from './workspace';
import AppHeader from './AppHeader';
import { ContentCard, ContentEditor } from './gestao-tabs';
import { MonthCalendar } from './gestao-ui';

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
