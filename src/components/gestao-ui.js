'use client';
import { useEffect, useState } from 'react';
import { MESES_LONGOS, dateBR, todayISO } from '@/lib/format';
import { HEALTH_DOT, STATUS_TONE } from '@/lib/gestao';
import { btnGhost } from './ui';

export const label = 'text-xs font-medium text-slate-600';
export const fmtMoney = n => n == null || isNaN(n) ? '—' : n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const shortDate = iso => iso ? dateBR(iso).slice(0, 5) : '—';

export function StatusBadge({ status }) {
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 whitespace-nowrap ${STATUS_TONE[status] || STATUS_TONE['Pausado']}`}>{status}</span>;
}

export function HealthDot({ health, withLabel = false }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 whitespace-nowrap" title={`Saúde da relação: ${health}`}>
      <span className={`w-2.5 h-2.5 rounded-full ${HEALTH_DOT[health] || 'bg-slate-300'}`} aria-hidden="true" />
      {withLabel ? health : <span className="sr-only">Saúde da relação: {health}</span>}
    </span>
  );
}

const ALERT_TONE = { rose: 'bg-rose-50 text-rose-700 ring-rose-200', amber: 'bg-amber-50 text-amber-800 ring-amber-200' };
export function AlertChip({ alert }) {
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ${ALERT_TONE[alert.tone]}`}>{alert.text}</span>;
}

export function Chip({ children, className = '' }) {
  return <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${className}`}>{children}</span>;
}

export function Segmented({ value, onChange, options, ariaLabel }) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5" role="group" aria-label={ariaLabel}>
      {options.map(([k, l]) => (
        <button key={k} type="button" onClick={() => onChange(k)} aria-pressed={value === k}
          className={`rounded-md px-3 py-1 text-sm font-medium ${value === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}>{l}</button>
      ))}
    </div>
  );
}

/** Campo de texto que só grava ao sair do campo (evita salvar a cada letra). */
export function TextField({ id, value, onSave, placeholder, type = 'text', multiline = false, className = '' }) {
  const [draft, setDraft] = useState(value ?? '');
  useEffect(() => { setDraft(value ?? ''); }, [value]);
  const commit = () => { if ((draft ?? '') !== (value ?? '')) onSave(draft); };
  const props = { id, value: draft, placeholder, onChange: e => setDraft(e.target.value), onBlur: commit, className: `text-input ${className}` };
  if (multiline) return <textarea rows={3} {...props} />;
  return <input type={type} {...props} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />;
}

export function Modal({ title, onClose, children, footer }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] overflow-y-auto" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="gutter min-h-full flex items-start sm:items-center justify-center py-6">
        <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl border border-slate-200 fade-in" role="dialog" aria-modal="true" aria-label={title}>
          <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl leading-none px-2" aria-label="Fechar">×</button>
          </div>
          <div className="px-6 py-5 grid gap-4">{children}</div>
          {footer && <div className="px-6 py-4 border-t border-slate-100 flex flex-wrap justify-end gap-2">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

/** Grade de um mês, semana começando na segunda. items: [{ id, date, ... }]. */
export function MonthCalendar({ ym, setYm, items, renderItem }) {
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${ym}-${String(d).padStart(2, '0')}`);
  while (cells.length % 7) cells.push(null);
  const today = todayISO();
  const shift = n => { const d = new Date(y, m - 1 + n, 1); setYm(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); };
  const byDay = {};
  items.forEach(it => { if (it.date && it.date.startsWith(ym)) (byDay[it.date] = byDay[it.date] || []).push(it); });

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
        <button type="button" className={btnGhost + ' !px-2.5 !py-1'} onClick={() => shift(-1)} aria-label="Mês anterior">←</button>
        <h3 className="font-semibold text-slate-900">{MESES_LONGOS[m - 1]} de {y}</h3>
        <button type="button" className={btnGhost + ' !px-2.5 !py-1'} onClick={() => shift(1)} aria-label="Próximo mês">→</button>
      </div>
      <div className="scroll-x">
        <div className="grid grid-cols-7 min-w-[720px]">
          {WEEKDAYS.map(w => <div key={w} className="px-2 py-1.5 text-[11px] font-semibold text-slate-500 eyebrow border-b border-slate-100">{w}</div>)}
          {cells.map((iso, i) => (
            <div key={i} className={`min-h-[6.5rem] p-1.5 border-b border-r border-slate-100 ${iso ? '' : 'bg-slate-50/60'} ${i % 7 >= 5 && iso ? 'bg-slate-50/40' : ''}`}>
              {iso && (
                <>
                  <div className={`text-xs tnum mb-1 ${iso === today ? 'inline-grid place-items-center w-5 h-5 rounded-full bg-emerald-600 text-white font-semibold' : 'text-slate-500'}`}>{+iso.slice(8)}</div>
                  <div className="grid gap-1">{(byDay[iso] || []).map(renderItem)}</div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
