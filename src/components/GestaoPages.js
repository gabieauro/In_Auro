'use client';
import { useState } from 'react';
import { todayISO } from '@/lib/format';
import { PILARES, lineDot } from '@/lib/gestao';
import { useWorkspace } from './workspace';
import AppHeader from './AppHeader';
import { ContentCard, ContentEditor, useClientContent } from './gestao-tabs';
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

/* ---------- Calendário Editorial (todos os clientes) ---------- */
// Mostra os mesmos cards do quadro de Aprovação e da aba Produção.
export function CalendarioGeral() {
  const { state } = useWorkspace();
  const content = useClientContent(null);
  const [editing, setEditing] = useState(null);
  const [ym, setYm] = useState(todayISO().slice(0, 7));
  const [clientId, setClientId] = useState('todos');
  const clients = state.clients.filter(c => c.status !== 'Encerrado');
  const byId = Object.fromEntries(state.clients.map(c => [c.id, c]));
  const active = new Set(clients.map(c => c.id));
  const items = content.items.filter(p => active.has(p.client) && (clientId === 'todos' || p.client === clientId));
  const editor = editing && (
    <ContentEditor item={editing} onClose={() => setEditing(null)}
      onSave={item => { content.save(item, editing.client); setEditing(null); }}
      onDelete={() => { content.remove(editing.id); setEditing(null); }} />
  );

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
          {PILARES.map(p => <span key={p} className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: lineDot(p) }} />{p}</span>)}
        </div>
        <MonthCalendar ym={ym} setYm={setYm} items={items}
          renderItem={p => <ContentCard key={p.id} item={p} compact client={clientId === 'todos' ? byId[p.client] : null} onOpen={() => setEditing(p)} />} />
        {clients.length === 0 && <p className="text-sm text-slate-500 mt-4">Cadastre um cliente para começar a planejar.</p>}
      </main>
      {editor}
    </div>
  );
}
