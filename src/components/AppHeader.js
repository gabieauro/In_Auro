'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWorkspace } from './workspace';
import { Logo } from './ui';

export default function AppHeader({ children }) {
  const { state, setGestora, signOut, mode, base } = useWorkspace();
  const [editingName, setEditingName] = useState(false);
  const path = usePathname() || '';
  const modules = [
    [base, 'Performance', p => p === base || p.startsWith(base + '/cliente')],
    [base + '/prospeccao', 'Prospecção', p => p.startsWith(base + '/prospeccao')],
    [base + '/aprovacao', 'Aprovação', p => p.startsWith(base + '/aprovacao')],
    [base + '/conteudo', 'Conteúdo', p => p.startsWith(base + '/conteudo')],
    [base + '/calendario', 'Calendário', p => p.startsWith(base + '/calendario')],
  ];
  return (
    <>
      {mode === 'demo' && (
        <div className="bg-slate-900 text-slate-200 text-xs">
          <div className="gutter max-w-6xl mx-auto py-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Você está na demonstração. Os dados ficam só neste navegador.</span>
            <Link href="/entrar?criar=1" className="font-semibold text-emerald-300 hover:text-emerald-200">Criar minha conta →</Link>
          </div>
        </div>
      )}
      <header className="bg-white border-b border-slate-200">
        <div className="gutter max-w-6xl mx-auto py-3 flex flex-wrap items-center gap-3">
          <Link href={base} aria-label="Início do painel"><Logo /></Link>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
              <span>Gestora:</span>
              {editingName
                ? <input id="gestora-nome" autoFocus className="text-input !py-1 !w-44" defaultValue={state.gestora}
                    onBlur={e => { const v = e.target.value.trim(); if (v && v !== state.gestora) setGestora(v); setEditingName(false); }}
                    onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
                : <button type="button" onClick={() => setEditingName(true)} title="Editar nome" className="font-medium text-slate-800 hover:underline decoration-dotted underline-offset-4">{state.gestora}</button>}
            </div>
            {children}
            <Link href={`${base}/plano`} className="text-sm text-slate-600 hover:text-slate-900">Meu plano</Link>
            <button type="button" onClick={signOut} className="text-sm text-slate-500 hover:text-slate-900">{mode === 'demo' ? 'Sair da demo' : 'Sair'}</button>
          </div>
        </div>
        <nav className="gutter max-w-6xl mx-auto scroll-x" aria-label="Módulos">
          <div className="flex gap-1 min-w-max -mb-px">
            {modules.map(([href, label, on]) => (
              <Link key={href} href={href} aria-current={on(path) ? 'page' : undefined}
                className={`px-3 py-2.5 text-sm font-medium border-b-2 transition-colors ${on(path) ? 'border-[#E0457B] text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-900'}`}>{label}</Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}
