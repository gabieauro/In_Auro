'use client';
import { useState } from 'react';
import { useDialog } from './useDialog';
import { safeHref } from '@/lib/format';
import { COLS, SLIDE_BG, colName, fdate, ftime, isLate, lineColor, pdate, slidesOf, ymd } from '@/lib/quadro';

export const pinkBtn = 'inline-flex items-center justify-center rounded-xl bg-[#C2346A] hover:bg-[#A82A5B] text-white font-semibold px-4 py-2.5 transition-colors disabled:opacity-60';
export const softBtn = 'inline-flex items-center justify-center rounded-xl bg-[#F6E7A1] hover:bg-[#f0dc80] text-[#171717] font-semibold px-4 py-2.5 transition-colors';

export function Slide({ text, i, big }) {
  return (
    <div className={`grid items-end p-3 ${big ? 'aspect-[4/5] p-6' : 'aspect-[16/10]'}`} style={{ background: SLIDE_BG[i % 2] }}>
      <span className={`font-display font-extrabold leading-tight text-[#171717] ${big ? 'text-3xl' : 'text-lg'}`}>{text}</span>
    </div>
  );
}

export function LineTag({ line }) {
  if (!line) return null;
  return <span className="inline-flex items-center gap-1.5 text-xs font-semibold rounded-full pl-2 pr-2.5 py-0.5 bg-[#F3EDE1] w-max"><i className="w-2.5 h-2.5 rounded-full" style={{ background: lineColor(line) }} />{line}</span>;
}

/** Card pequeno do quadro (usado pela gestora e pelo cliente). */
export function CardTile({ c, clientName, onOpen, draggable, onDragStart, actions }) {
  const s = slidesOf(c), late = isLate(c), n = (c.comments || []).length;
  return (
    <article tabIndex={0} draggable={draggable} onDragStart={onDragStart} onClick={onOpen} onKeyDown={e => e.key === 'Enter' && onOpen()}
      className={`bg-white rounded-2xl overflow-hidden border-2 ${late ? 'border-[#E0457B]' : 'border-transparent'} shadow-[0_1px_0_#e6dfd2] cursor-pointer hover:-translate-y-0.5 transition-transform`}>
      {s.length > 0 && <div className="relative"><Slide text={s[0]} i={0} />{s.length > 1 && <span className="absolute top-2 right-2 bg-[#171717] text-white text-[11px] font-bold rounded-full px-2">1/{s.length}</span>}</div>}
      <div className="p-3.5 grid gap-1.5">
        <LineTag line={c.line} />
        <h3 className="font-display font-extrabold text-[17px] leading-tight">{c.title}</h3>
        <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-500">
          <span>{c.format}</span><span>{fdate(c.date)}</span>{c.funil && <span>{c.funil}</span>}{clientName && <span>{clientName}</span>}{n > 0 && <span>💬 {n}</span>}
        </div>
        {late && <span className="text-xs font-bold text-[#B82E62]">Esperando há mais de 48h</span>}
        {actions}
      </div>
    </article>
  );
}

export function Board({ cards, clientName, onOpen, onMove, emptyApproval, tileActions }) {
  const [over, setOver] = useState(null);
  const drag = !!onMove;
  return (
    <div className="grid grid-flow-col auto-cols-[86%] sm:auto-cols-[minmax(272px,300px)] gap-3.5 overflow-x-auto pb-6 snap-x items-start">
      {COLS.map(([k, t]) => {
        const cs = cards.filter(c => c.col === k).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
        return (
          <section key={k} data-col={k} className={`rounded-[20px] p-3 snap-start min-h-[180px] ${k === 'aprovacao' ? 'bg-[#EED4DC]' : 'bg-[#EFE8DC]'} ${over === k ? 'outline-dashed outline-[3px] outline-[#E0457B]' : ''}`}
            onDragOver={drag ? e => { e.preventDefault(); setOver(k); } : undefined} onDragLeave={drag ? () => setOver(null) : undefined}
            onDrop={drag ? e => { e.preventDefault(); setOver(null); onMove(e.dataTransfer.getData('text/plain'), k); } : undefined}>
            <div className="flex justify-between items-center px-1.5 pb-2.5">
              <h2 className="font-display font-extrabold text-lg">{t}</h2>
              <span className="text-xs font-bold bg-white rounded-full px-2.5 py-0.5">{cs.length}</span>
            </div>
            <div className="grid gap-3">
              {cs.map(c => <CardTile key={c.id} c={c} clientName={clientName && clientName(c)} onOpen={() => onOpen(c.id)} draggable={drag}
                onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.id); }} actions={tileActions && tileActions(c)} />)}
              {!cs.length && <p className="text-sm text-slate-500 px-1.5 py-2">{k === 'aprovacao' && emptyApproval ? emptyApproval : 'Vazio'}</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function Calendar({ cards, onOpen }) {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const y = month.getFullYear(), mo = month.getMonth();
  const start = new Date(y, mo, 1 - ((new Date(y, mo, 1).getDay() + 6) % 7)), today = ymd(new Date());
  const days = [];
  for (let i = 0; i < 42; i++) { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i); if (i >= 35 && d.getMonth() !== mo) break; days.push(d); }
  const chip = c => (
    <button key={c.id} type="button" onClick={() => onOpen(c.id)} title={c.title}
      className={`text-left text-[12.5px] leading-tight font-semibold rounded-lg px-1.5 py-1 bg-white border-l-4 truncate w-full ${isLate(c) ? 'outline outline-2 outline-[#E0457B]' : ''}`} style={{ borderLeftColor: lineColor(c.line) }}>
      {c.format} · {c.title}
    </button>
  );
  const inMonth = [...new Set(cards.filter(c => { const d = pdate(c.date); return d && d.getMonth() === mo && d.getFullYear() === y; }).map(c => c.date))].sort();
  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 pb-3">
        <button type="button" className="rounded-xl border border-slate-300 px-3 py-1.5" aria-label="Mês anterior" onClick={() => setMonth(new Date(y, mo - 1, 1))}>‹</button>
        <h2 className="font-display font-extrabold text-2xl capitalize min-w-[9em]">{month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
        <button type="button" className="rounded-xl border border-slate-300 px-3 py-1.5" aria-label="Próximo mês" onClick={() => setMonth(new Date(y, mo + 1, 1))}>›</button>
      </div>
      <div className="hidden sm:grid grid-cols-7 gap-1.5">
        {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d => <div key={d} className="text-xs font-semibold text-slate-500 px-1">{d}</div>)}
        {days.map(d => { const k = ymd(d); return (
          <div key={k} className={`rounded-xl min-h-[110px] p-1.5 grid content-start gap-1 ${k === today ? 'bg-[#F6E7A1]' : 'bg-[#EFE8DC]'} ${d.getMonth() !== mo ? 'opacity-45' : ''}`}>
            <b className="text-xs px-1">{d.getDate()}</b>{cards.filter(c => c.date === k).map(chip)}
          </div>); })}
      </div>
      <div className="sm:hidden grid gap-2">
        {inMonth.length ? inMonth.map(k => <div key={k} className="grid gap-1.5"><h3 className="font-semibold text-sm mt-2">{fdate(k)}, {pdate(k).toLocaleDateString('pt-BR', { weekday: 'long' })}</h3>{cards.filter(c => c.date === k).map(chip)}</div>)
          : <p className="text-sm text-slate-500">Nenhum conteúdo neste mês.</p>}
      </div>
    </div>
  );
}

/** Corpo do card aberto: slides, roteiro, comentários, histórico. Botões de ação ficam por conta de quem usa. */
export function CardBody({ c, clientName, top, children, onComment, showHistory }) {
  const s = slidesOf(c);
  const [txt, setTxt] = useState('');
  const hist = (c.history || []).slice().reverse();
  return (
    <div className="grid gap-5">
      <div>
        <div className="flex flex-wrap gap-2 items-center text-xs text-slate-500 mb-2"><LineTag line={c.line} /><span>{c.format}</span><span>Publicação: {fdate(c.date)}</span>{clientName && <span>{clientName}</span>}</div>
        <h2 className="font-display font-extrabold text-3xl leading-tight">{c.title}</h2>
        <p className="text-sm text-slate-500 mt-1">Etapa: <b>{colName(c.col)}</b>{isLate(c) && <span className="text-[#B82E62] font-bold"> · esperando há mais de 48h</span>}</p>
      </div>
      {top}
      {s.length > 0 && <div className="grid grid-flow-col auto-cols-[min(80%,320px)] gap-3 overflow-x-auto snap-x">{s.map((t, i) => <div key={i} className="snap-start rounded-2xl overflow-hidden"><Slide text={t} i={i} big /></div>)}</div>}
      {safeHref(c.link) && <a href={safeHref(c.link)} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline break-all">Ver a arte / vídeo final ↗</a>}
      {c.copy && <div><h3 className="font-display font-extrabold text-lg mb-2">Roteiro e legenda</h3><div className="bg-white rounded-2xl p-4 whitespace-pre-wrap leading-relaxed text-[15px]">{c.copy}</div></div>}
      <div className="grid gap-2.5">
        <h3 className="font-display font-extrabold text-lg">Comentários</h3>
        {(c.comments || []).map((m, i) => (
          <article key={i} className="bg-white rounded-xl px-3.5 py-3"><q className="block text-xs text-slate-500 mb-1 not-italic">{m.about || 'Geral'}</q>{m.text}<div className="text-xs font-semibold text-slate-500 mt-1.5">{m.role === 'Cliente' ? 'Cliente' : 'Gestora'} · {ftime(m.at)}</div></article>
        ))}
        {!(c.comments || []).length && <p className="text-sm text-slate-500">Nenhum comentário ainda.</p>}
        {onComment && <>
          <textarea className="text-input min-h-[90px]" placeholder="Escreva seu comentário" value={txt} onChange={e => setTxt(e.target.value)} />
          <button type="button" className="inline-flex justify-center rounded-xl bg-[#171717] text-white font-semibold px-4 py-2.5 w-max" onClick={() => { if (txt.trim()) { onComment(txt.trim()); setTxt(''); } }}>Enviar comentário</button>
        </>}
      </div>
      {children}
      {showHistory && <div><h3 className="font-display font-extrabold text-lg mb-2">Histórico</h3>
        <ul className="grid gap-1 text-sm">{hist.map((h, i) => <li key={i} className="flex justify-between gap-3 border-b border-[#e6dfd2] py-1.5"><span><b>{h.role === 'Cliente' ? 'Cliente' : 'Gestora'}</b> {h.a}{h.note ? `: “${h.note}”` : ''}</span><time className="text-slate-500 whitespace-nowrap">{ftime(h.at)}</time></li>)}{!hist.length && <li>Sem registros.</li>}</ul>
      </div>}
    </div>
  );
}

export function Sheet({ onClose, children, label }) {
  const ref = useDialog(onClose);
  return (
    <div className="fixed inset-0 z-40 bg-[#171717]/50 grid sm:place-items-center sm:p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className="outline-none bg-[#FAF6EF] sm:rounded-3xl w-full sm:max-w-3xl max-h-full overflow-y-auto p-5 sm:p-8 relative">
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute top-4 right-4 w-11 h-11 rounded-xl bg-[#EFE8DC] text-2xl leading-none text-[#171717]">×</button>
        {children}
      </div>
    </div>
  );
}
