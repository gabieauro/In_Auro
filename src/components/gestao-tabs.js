'use client';
import { useState } from 'react';
import { CLASSIFICACOES, dateBR, parseNum, todayISO, ymLabel } from '@/lib/format';
import {
  CANAIS, CONTENT_FORMATS, CONTENT_STATUS, CONTENT_STATUS_TONE, DEMAND_STATUS, DEMAND_TYPES, FIDELIDADES, HEALTH,
  HISTORY_TONE, HISTORY_TYPES, PAGAMENTOS, PILARES, PLANOS, PRIORIDADES, PRIORIDADE_TONE, STATUS,
  clientAlerts, daysBetween, isOpenDemand, lastContact, lineDot, newContent, newDemand, newHistory,
} from '@/lib/gestao';
import { cardToContent, contentToCard, moveCard, STATUS_COL } from '@/lib/cards';
import { isLate } from '@/lib/quadro';
import { useCards } from './useCards';
import { ConfirmButton, SectionTitle, btnGhost, btnPrimary, card, td, th } from './ui';
import { AlertChip, Chip, MonthCalendar, Modal, Segmented, TextField, fmtMoney, label, shortDate } from './gestao-ui';

/* ---------- Dados e contrato ---------- */
export function DadosTab({ client, update }) {
  const cm = client.commercial;
  const setC = (k, v) => update(c => { c.commercial[k] = v; });
  const set = (k, v) => update(c => { c[k] = v; });
  const today = todayISO();
  const { cards } = useCards();
  const alerts = clientAlerts(client, cards || []);
  const facts = [
    ['Dias de casa', cm.start ? `${Math.max(0, daysBetween(cm.start, today))} dias` : '—'],
    ['Renova em', cm.end ? (daysBetween(today, cm.end) >= 0 ? `${daysBetween(today, cm.end)} dias` : 'Vencido') : '—'],
    ['Ticket anual', cm.value ? fmtMoney(cm.value * 12) : '—'],
    ['Último contato', lastContact(client) ? dateBR(lastContact(client)) : '—'],
  ];
  const field = (k, l, props = {}) => (
    <div className={props.wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={`cm-${k}`} className={label}>{l}</label>
      <TextField id={`cm-${k}`} className="mt-1" value={cm[k]} type={props.type} placeholder={props.placeholder} onSave={v => setC(k, v)} />
    </div>
  );
  const select = (k, l, options, value, onChange) => (
    <div>
      <label htmlFor={`cm-${k}`} className={label}>{l}</label>
      <select id={`cm-${k}`} className="text-input mt-1" value={value || ''} onChange={e => onChange(e.target.value)}>
        <option value="">—</option>{options.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
  const number = (k, l, placeholder, clamp = v => v) => (
    <div>
      <label htmlFor={`cm-${k}`} className={label}>{l}</label>
      <TextField id={`cm-${k}`} className="mt-1 tnum" value={cm[k] == null ? '' : String(cm[k])} placeholder={placeholder} onSave={v => setC(k, clamp(parseNum(v)))} />
    </div>
  );

  return (
    <section className="grid gap-6">
      <div className={`${card} p-5 grid gap-4 md:grid-cols-[1fr_1fr_2fr] items-start`}>
        <div>
          <label htmlFor="cl-status" className={label}>Status</label>
          <select id="cl-status" className="text-input mt-1" value={client.status} onChange={e => set('status', e.target.value)}>{STATUS.map(s => <option key={s}>{s}</option>)}</select>
        </div>
        <div>
          <label htmlFor="cl-saude" className={label}>Saúde da relação</label>
          <select id="cl-saude" className="text-input mt-1" value={client.health} onChange={e => set('health', e.target.value)}>{HEALTH.map(s => <option key={s}>{s}</option>)}</select>
          <p className="text-[11px] text-slate-500 mt-1">Revise toda segunda-feira. Cliente em risco: ligação em até 48 h.</p>
        </div>
        <div>
          <div className={label}>Precisa de atenção</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {alerts.length ? alerts.map(a => <AlertChip key={a.key} alert={a} />) : <span className="text-sm text-emerald-700">✅ Tudo em dia</span>}
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {facts.map(([l, v]) => (
          <div key={l} className={`${card} p-4`}><dt className="text-xs text-slate-500">{l}</dt><dd className="text-lg font-semibold text-slate-900 tnum mt-0.5">{v}</dd></div>
        ))}
      </dl>

      <div className={`${card} p-5`}>
        <SectionTitle title="Dados comerciais" hint="O que foi contratado e como o cliente paga. Só você vê esta aba." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {select('plan', 'Plano', PLANOS, cm.plan, v => setC('plan', v))}
          {number('value', 'Valor mensal (R$)', 'Ex.: 2.400', v => (v == null ? null : Math.max(0, v)))}
          {number('dueDay', 'Dia de vencimento', '1 a 31', v => (v == null ? null : Math.min(31, Math.max(1, Math.round(v)))))}
          {select('payment', 'Forma de pagamento', PAGAMENTOS, cm.payment, v => setC('payment', v))}
          {field('scope', 'Escopo mensal', { wide: true, placeholder: 'Ex.: 12 posts + 4 reels + stories 5x/semana' })}
          {field('start', 'Início do contrato', { type: 'date' })}
          {field('end', 'Fim / renovação', { type: 'date' })}
          {select('loyalty', 'Fidelidade', FIDELIDADES, cm.loyalty, v => setC('loyalty', v))}
          {number('noticeDays', 'Aviso prévio (dias)', '30', v => (v == null ? null : Math.max(0, Math.round(v))))}
        </div>
      </div>

      <div className={`${card} p-5`}>
        <SectionTitle title="Contatos" hint="Quem decide e quem aprova os conteúdos (às vezes não é a mesma pessoa)." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {field('contact', 'Responsável')}
          {field('approver', 'Quem aprova')}
          {field('whatsapp', 'WhatsApp', { type: 'tel' })}
          {field('email', 'E-mail', { type: 'email' })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Produção de conteúdos ---------- */
export function ContentEditor({ item, onSave, onDelete, onClose }) {
  const [f, setF] = useState(item);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const [err, setErr] = useState('');
  const save = () => {
    if (!f.title.trim()) return setErr('Dê um título à pauta.');
    if (f.link && !/^https:\/\//.test(f.link.trim())) return setErr('O link precisa começar com https://');
    onSave({ ...f, title: f.title.trim(), link: (f.link || '').trim() });
  };
  const sel = (k, l, options) => (
    <div><label htmlFor={`ce-${k}`} className={label}>{l}</label>
      <select id={`ce-${k}`} className="text-input mt-1" value={f[k]} onChange={e => set(k, e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select></div>
  );
  const inp = (k, l, props = {}) => (
    <div className={props.wide ? 'sm:col-span-2' : ''}><label htmlFor={`ce-${k}`} className={label}>{l}</label>
      {props.multiline
        ? <textarea id={`ce-${k}`} rows={props.rows || 3} className="text-input mt-1" placeholder={props.placeholder} value={f[k]} onChange={e => set(k, e.target.value)} />
        : <input id={`ce-${k}`} type={props.type || 'text'} className="text-input mt-1" placeholder={props.placeholder} value={f[k]} onChange={e => set(k, e.target.value)} />}
    </div>
  );
  return (
    <Modal title={item.title ? 'Editar conteúdo' : 'Nova pauta'} onClose={onClose}
      footer={<>
        {onDelete && <ConfirmButton label="Excluir pauta" confirmLabel="Excluir?" onConfirm={onDelete} className="mr-auto self-center" />}
        <button type="button" className={btnGhost} onClick={onClose}>Cancelar</button>
        <button type="button" className={btnPrimary} onClick={save}>Salvar</button>
      </>}>
      <div className="grid sm:grid-cols-2 gap-3">
        {inp('title', 'Título / pauta', { wide: true, placeholder: 'Ex.: 3 erros na rescisão' })}
        {inp('date', 'Data de publicação', { type: 'date' })}
        {sel('status', 'Status', CONTENT_STATUS)}
        {sel('format', 'Formato', CONTENT_FORMATS)}
        {sel('pillar', 'Linha editorial', PILARES)}
        {sel('objective', 'Objetivo', Object.keys(CLASSIFICACOES))}
        {inp('link', 'Link da arte (Canva, Drive)', { placeholder: 'https://' })}
        {inp('caption', 'Legenda / roteiro', { wide: true, multiline: true, rows: 4 })}
      </div>
      <fieldset className="rounded-xl bg-slate-50 border border-slate-200 p-4 grid sm:grid-cols-2 gap-3">
        <legend className="px-1 text-xs font-semibold text-slate-700 eyebrow">Aprovação</legend>
        <div><div className={label}>Prazo de aprovação</div>
          <p className="text-sm mt-1.5">{f.approvalDue ? shortDate(f.approvalDue) : 'Começa a contar ao mudar para “Em aprovação”'}</p>
          <p className="text-[11px] text-slate-500">O cliente tem 48 horas a partir do envio.</p></div>
        <div><div className={label}>Rodadas de ajuste</div>
          <p className="text-sm mt-1.5 tnum">{f.round || 0}</p>
          <p className="text-[11px] text-slate-500">Conta sozinha a cada pedido de ajuste do cliente.</p></div>
        {inp('approvedBy', 'Aprovado por')}
        {inp('approvedAt', 'Aprovado em', { type: 'date' })}
        <p className="sm:col-span-2 text-[11px] text-slate-500">Comentários e aprovações do cliente pelo link aparecem no card, na aba Aprovação.</p>
      </fieldset>
      {f.status === 'Publicado' && ['Reels', 'Carrossel', 'Post', 'Preguiçoso'].includes(f.format) && <p className="text-xs text-slate-500">Ao salvar como Publicado, o post entra na aba Conteúdos do relatório para você lançar o alcance.</p>}
      {err && <p className="text-sm text-rose-600" role="alert">{err}</p>}
    </Modal>
  );
}

export function ContentCard({ item, onOpen, client, compact = false }) {
  const late = item.late;
  return (
    <button type="button" onClick={onOpen} className={`w-full text-left rounded-lg border bg-white hover:border-slate-300 hover:shadow-sm transition ${compact ? 'px-1.5 py-1' : 'p-3'} ${late ? 'border-rose-300' : 'border-slate-200'}`}>
      {client && <div className="text-[10px] font-semibold text-slate-500 eyebrow truncate">{client.name}</div>}
      <div className={`flex items-start gap-1.5 ${compact ? 'text-[11px] leading-snug' : 'text-sm'} font-medium text-slate-800`}>
        <span className="mt-1 w-2 h-2 rounded-full shrink-0" style={{ background: lineDot(item.pillar) }} aria-hidden="true" />
        <span className={compact ? 'line-clamp-2' : ''}>{item.title}</span>
      </div>
      {!compact && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <span className="tnum">{shortDate(item.date)}</span>
          <Chip className="bg-slate-100 text-slate-600">{item.format}</Chip>
          {late && <Chip className="bg-rose-50 text-rose-700">Aprovação atrasada</Chip>}
          {item.round > 0 && <Chip className="bg-slate-100 text-slate-600">{item.round}ª rodada</Chip>}
        </div>
      )}
      {compact && <div className="mt-0.5"><Chip className={`!px-1 !py-0 !text-[10px] ${CONTENT_STATUS_TONE[item.status]}`}>{item.status}</Chip></div>}
    </button>
  );
}

/** Cards do cliente no formato da aba Produção, já com o atraso calculado pela regra única de 48h. */
export function useClientContent(clientId) {
  const { cards, saveCard, remove } = useCards();
  const mine = (cards || []).filter(c => !clientId || c.client === clientId);
  const items = mine.map(c => ({ ...cardToContent(c), late: isLate(c) })).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const byId = id => (cards || []).find(c => c.id === id);
  const save = (item, cid) => { const prev = item.id ? byId(item.id) : null; saveCard(contentToCard(item, prev, cid || clientId), prev); };
  const move = (id, status) => { const prev = byId(id); if (prev) saveCard(moveCard(prev, STATUS_COL[status]), prev); };
  return { loading: !cards, items, save, move, remove, exists: id => !!byId(id) };
}

export function ProducaoTab({ client }) {
  const [view, setView] = useState('quadro');
  const [editing, setEditing] = useState(null);
  const [ym, setYm] = useState(todayISO().slice(0, 7));
  const content = useClientContent(client.id);
  const { items, move } = content;
  const save = item => { content.save(item); setEditing(null); };
  const remove = id => { content.remove(id); setEditing(null); };

  return (
    <section>
      <SectionTitle title="Produção de conteúdos" hint="Da ideia ao post publicado. É a mesma lista da aba Aprovação: o que você muda aqui aparece lá e no link do cliente.">
        <Segmented value={view} onChange={setView} ariaLabel="Visualização" options={[['quadro', 'Quadro'], ['calendario', 'Calendário'], ['lista', 'Lista']]} />
        <button type="button" className={btnPrimary} onClick={() => setEditing(newContent())}>+ Nova pauta</button>
      </SectionTitle>
      <div className="flex flex-wrap gap-3 mb-4 text-xs text-slate-500">
        {PILARES.map(p => <span key={p} className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: lineDot(p) }} />{p}</span>)}
      </div>

      {view === 'quadro' && (
        <div className="scroll-x -mx-1 px-1 pb-2">
          <div className="grid grid-flow-col auto-cols-[15rem] gap-3">
            {CONTENT_STATUS.map(s => {
              const col = items.filter(p => p.status === s);
              return (
                <div key={s} className="rounded-xl bg-slate-100/70 p-2 min-h-[10rem]">
                  <div className="flex items-center justify-between px-1 pb-2">
                    <Chip className={CONTENT_STATUS_TONE[s]}>{s}</Chip>
                    <span className="text-xs text-slate-500 tnum">{col.length}</span>
                  </div>
                  <div className="grid gap-2">
                    {col.map(p => (
                      <div key={p.id} className="grid gap-1">
                        <ContentCard item={p} onOpen={() => setEditing(p)} />
                        <label className="sr-only" htmlFor={`mv-${p.id}`}>Mover “{p.title}”</label>
                        <select id={`mv-${p.id}`} className="text-[11px] text-slate-500 bg-transparent px-1" value={p.status} onChange={e => move(p.id, e.target.value)}>
                          {CONTENT_STATUS.map(o => <option key={o} value={o}>{o === p.status ? 'Mover para…' : `→ ${o}`}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === 'calendario' && (
        <MonthCalendar ym={ym} setYm={setYm} items={items} renderItem={p => <ContentCard key={p.id} item={p} compact onOpen={() => setEditing(p)} />} />
      )}

      {view === 'lista' && (
        <div className={`${card} scroll-x`}>
          <table className="w-full min-w-[720px]">
            <thead className="bg-slate-50"><tr>
              <th className={th}>Data</th><th className={th}>Pauta</th><th className={th}>Formato</th><th className={th}>Linha</th><th className={th}>Status</th><th className={th}>Aprovação</th>
            </tr></thead>
            <tbody>
              {items.length === 0 && <tr><td colSpan={6} className={td + ' text-center text-slate-500 py-8'}>Nenhuma pauta ainda. Comece pelo banco de ideias.</td></tr>}
              {items.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setEditing(p)}>
                  <td className={td + ' tnum text-slate-500 whitespace-nowrap'}>{dateBR(p.date)}</td>
                  <td className={td + ' font-medium'}>{p.title}</td>
                  <td className={td}>{p.format}</td>
                  <td className={td}><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: lineDot(p.pillar) }} />{p.pillar}</span></td>
                  <td className={td}><Chip className={CONTENT_STATUS_TONE[p.status]}>{p.status}</Chip></td>
                  <td className={td + ' text-xs text-slate-500'}>
                    {p.approvedAt ? `✅ ${shortDate(p.approvedAt)}${p.approvedBy ? ` · ${p.approvedBy}` : ''}` : p.approvalDue ? <span className={p.late ? 'text-rose-600 font-medium' : ''}>Prazo {shortDate(p.approvalDue)}</span> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && <ContentEditor item={editing} onClose={() => setEditing(null)} onSave={save}
        onDelete={content.exists(editing.id) ? () => remove(editing.id) : null} />}
    </section>
  );
}

/* ---------- Demandas ---------- */
export function DemandasTab({ client, update }) {
  const [filter, setFilter] = useState('abertas');
  const [draft, setDraft] = useState(newDemand());
  const [err, setErr] = useState('');
  const today = todayISO();
  const order = { Urgente: 0, Alta: 1, 'Média': 2, Baixa: 3 };
  const list = client.demands
    .filter(d => filter === 'todas' || (filter === 'abertas' ? isOpenDemand(d) : filter === 'fora' ? !d.inScope : !isOpenDemand(d)))
    .sort((a, b) => (order[a.priority] - order[b.priority]) || (a.due || '9').localeCompare(b.due || '9'));
  const extra = client.demands.filter(d => !d.inScope).reduce((s, d) => s + (d.extraValue || 0), 0);
  const setD = (id, k, v) => update(c => { const d = c.demands.find(x => x.id === id); if (d) d[k] = v; });

  const add = e => {
    e.preventDefault();
    if (!draft.title.trim()) return setErr('Descreva o pedido.');
    update(c => { c.demands.push({ ...draft, title: draft.title.trim() }); });
    setDraft(newDemand({ channel: draft.channel })); setErr('');
  };

  return (
    <section>
      <SectionTitle title="Demandas" hint="Todo pedido que chega no WhatsApp vira uma linha aqui em até 24 h.">
        <Segmented value={filter} onChange={setFilter} ariaLabel="Filtro" options={[['abertas', 'Abertas'], ['fora', 'Fora do escopo'], ['concluidas', 'Concluídas'], ['todas', 'Todas']]} />
      </SectionTitle>

      <form onSubmit={add} className={`${card} p-4 mb-4 grid gap-3 md:grid-cols-12 items-end`}>
        <div className="md:col-span-4"><label htmlFor="nd-titulo" className={label}>Pedido</label><input id="nd-titulo" className="text-input mt-1" placeholder="Ex.: Post sobre o horário de fim de ano" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></div>
        <div className="md:col-span-2"><label htmlFor="nd-tipo" className={label}>Tipo</label><select id="nd-tipo" className="text-input mt-1" value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value })}>{DEMAND_TYPES.map(o => <option key={o}>{o}</option>)}</select></div>
        <div className="md:col-span-2"><label htmlFor="nd-prio" className={label}>Prioridade</label><select id="nd-prio" className="text-input mt-1" value={draft.priority} onChange={e => setDraft({ ...draft, priority: e.target.value })}>{PRIORIDADES.map(o => <option key={o}>{o}</option>)}</select></div>
        <div className="md:col-span-2"><label htmlFor="nd-prazo" className={label}>Prazo</label><input id="nd-prazo" type="date" className="text-input mt-1" value={draft.due} onChange={e => setDraft({ ...draft, due: e.target.value })} /></div>
        <div className="md:col-span-2"><label htmlFor="nd-canal" className={label}>Chegou por</label><select id="nd-canal" className="text-input mt-1" value={draft.channel} onChange={e => setDraft({ ...draft, channel: e.target.value })}>{CANAIS.map(o => <option key={o}>{o}</option>)}</select></div>
        <label className="md:col-span-3 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={draft.inScope} onChange={e => setDraft({ ...draft, inScope: e.target.checked })} /> Está no escopo do contrato</label>
        {!draft.inScope && <div className="md:col-span-2"><label htmlFor="nd-valor" className={label}>Valor extra (R$)</label><input id="nd-valor" className="text-input mt-1 tnum" inputMode="decimal" value={draft.extraValue ?? ''} onChange={e => { const v = parseNum(e.target.value); setDraft({ ...draft, extraValue: v == null ? null : Math.max(0, v) }); }} /></div>}
        <div className="md:col-span-2 md:col-start-11"><button type="submit" className={btnPrimary + ' w-full'}>+ Registrar</button></div>
        {err && <p className="md:col-span-12 text-sm text-rose-600">{err}</p>}
      </form>

      {filter === 'fora' && <p className="text-sm text-slate-600 mb-3">Pedidos fora do escopo somam <span className="font-semibold tnum">{fmtMoney(extra)}</span>. Se acontecem todo mês, leve para a reunião como proposta de upgrade.</p>}

      <div className={`${card} scroll-x`}>
        <table className="w-full min-w-[820px]">
          <thead className="bg-slate-50"><tr>
            <th className={th}>Prioridade</th><th className={th}>Pedido</th><th className={th}>Recebida</th><th className={th}>Prazo</th><th className={th}>Status</th><th className={th}>Escopo</th><th className={th}><span className="sr-only">Ações</span></th>
          </tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={7} className={td + ' text-center text-slate-500 py-8'}>Nenhuma demanda aqui.</td></tr>}
            {list.map(d => (
              <tr key={d.id} className="align-top">
                <td className={td}>
                  <label className="sr-only" htmlFor={`dp-${d.id}`}>Prioridade</label>
                  <select id={`dp-${d.id}`} className={`rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ${PRIORIDADE_TONE[d.priority]}`} value={d.priority} onChange={e => setD(d.id, 'priority', e.target.value)}>{PRIORIDADES.map(o => <option key={o}>{o}</option>)}</select>
                </td>
                <td className={td + ' min-w-[16rem]'}>
                  <div className="font-medium">{d.title}</div>
                  <div className="text-xs text-slate-500">{d.type} · {d.channel}</div>
                  <TextField id={`dn-${d.id}`} className="!py-1 !text-xs mt-1" placeholder="Observação" value={d.notes} onSave={v => setD(d.id, 'notes', v)} />
                </td>
                <td className={td + ' tnum text-slate-500 whitespace-nowrap'}>{shortDate(d.receivedAt)}</td>
                <td className={td + ' whitespace-nowrap'}>
                  <label className="sr-only" htmlFor={`dd-${d.id}`}>Prazo</label>
                  <input id={`dd-${d.id}`} type="date" className={`bg-transparent text-sm tnum ${d.due && d.due < today && isOpenDemand(d) ? 'text-rose-600 font-medium' : ''}`} value={d.due} onChange={e => setD(d.id, 'due', e.target.value)} />
                </td>
                <td className={td}>
                  <label className="sr-only" htmlFor={`ds-${d.id}`}>Status</label>
                  <select id={`ds-${d.id}`} className="bg-transparent text-sm" value={d.status} onChange={e => setD(d.id, 'status', e.target.value)}>{DEMAND_STATUS.map(o => <option key={o}>{o}</option>)}</select>
                </td>
                <td className={td + ' text-xs whitespace-nowrap'}>{d.inScope ? <span className="text-slate-500">No escopo</span> : <span className="text-amber-700 font-medium">Extra · {fmtMoney(d.extraValue)}</span>}</td>
                <td className={td + ' text-right'}><ConfirmButton label="Excluir" confirmLabel="Excluir?" onConfirm={() => update(c => { c.demands = c.demands.filter(x => x.id !== d.id); })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ---------- Histórico ---------- */
export function HistoricoTab({ client, update }) {
  const [draft, setDraft] = useState(newHistory());
  const [type, setType] = useState('Todos');
  const [err, setErr] = useState('');
  const list = client.history.filter(h => type === 'Todos' || h.type === type).sort((a, b) => b.date.localeCompare(a.date));
  const add = e => {
    e.preventDefault();
    if (!draft.subject.trim()) return setErr('Dê um assunto ao registro.');
    update(c => { c.history.push({ ...draft, subject: draft.subject.trim() }); });
    setDraft(newHistory({ channel: draft.channel })); setErr('');
  };
  let lastYm = '';

  return (
    <section>
      <SectionTitle title="Histórico de atendimento" hint="Decisões, pedidos, elogios e reclamações, com data. Quando o cliente disser “eu nunca aprovei isso”, a resposta está aqui." />
      <form onSubmit={add} className={`${card} p-4 mb-5 grid gap-3 md:grid-cols-12 items-end`}>
        <div className="md:col-span-2"><label htmlFor="nh-data" className={label}>Data</label><input id="nh-data" type="date" className="text-input mt-1" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} /></div>
        <div className="md:col-span-4"><label htmlFor="nh-assunto" className={label}>Assunto</label><input id="nh-assunto" className="text-input mt-1" placeholder="Ex.: Mudança de foco para o lançamento" value={draft.subject} onChange={e => setDraft({ ...draft, subject: e.target.value })} /></div>
        <div className="md:col-span-3"><label htmlFor="nh-tipo" className={label}>Tipo</label><select id="nh-tipo" className="text-input mt-1" value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value })}>{HISTORY_TYPES.map(o => <option key={o}>{o}</option>)}</select></div>
        <div className="md:col-span-3"><label htmlFor="nh-canal" className={label}>Canal</label><select id="nh-canal" className="text-input mt-1" value={draft.channel} onChange={e => setDraft({ ...draft, channel: e.target.value })}>{CANAIS.map(o => <option key={o}>{o}</option>)}</select></div>
        <div className="md:col-span-6"><label htmlFor="nh-resumo" className={label}>Resumo</label><textarea id="nh-resumo" rows={2} className="text-input mt-1" placeholder="O que foi dito, em 2 ou 3 linhas" value={draft.summary} onChange={e => setDraft({ ...draft, summary: e.target.value })} /></div>
        <div className="md:col-span-4"><label htmlFor="nh-decisao" className={label}>Decisão tomada</label><textarea id="nh-decisao" rows={2} className="text-input mt-1" value={draft.decision} onChange={e => setDraft({ ...draft, decision: e.target.value })} /></div>
        <div className="md:col-span-2"><button type="submit" className={btnPrimary + ' w-full'}>+ Registrar</button></div>
        {err && <p className="md:col-span-12 text-sm text-rose-600">{err}</p>}
      </form>

      <div className="flex flex-wrap gap-2 mb-4">
        {['Todos', ...HISTORY_TYPES].map(t => (
          <button key={t} type="button" onClick={() => setType(t)} className={`rounded-full px-3 py-1 text-sm font-medium border ${type === t ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}>{t}</button>
        ))}
      </div>

      {list.length === 0 ? <div className={`${card} p-8 text-center text-sm text-slate-500`}>Nenhum registro. Dica: toda sexta, 10 minutos para passar o WhatsApp da semana e registrar o que importa.</div> : (
        <ol className="relative border-l border-slate-200 ml-2 grid gap-4">
          {list.map(h => {
            const ym = h.date.slice(0, 7); const header = ym !== lastYm; lastYm = ym;
            return (
              <li key={h.id} className="pl-5 relative">
                {header && <div className="mb-2 text-[11px] font-semibold text-slate-500 eyebrow">{ymLabel(ym)}</div>}
                <span className={`absolute -left-[6px] ${header ? 'top-9' : 'top-4'} w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-400`} aria-hidden="true" />
                <div className={`${card} p-4`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs tnum text-slate-500">{dateBR(h.date)}</span>
                    <Chip className={HISTORY_TONE[h.type]}>{h.type}</Chip>
                    <span className="text-xs text-slate-400">{h.channel}</span>
                    <ConfirmButton label="Excluir" confirmLabel="Excluir?" className="ml-auto" onConfirm={() => update(c => { c.history = c.history.filter(x => x.id !== h.id); })} />
                  </div>
                  <h3 className="font-medium text-slate-900 mt-1">{h.subject}</h3>
                  {h.summary && <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{h.summary}</p>}
                  {h.decision && <p className="text-sm text-slate-800 mt-2"><span className="font-semibold">Decisão:</span> {h.decision}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

