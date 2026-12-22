'use client';
import { useEffect, useState } from 'react';
import { site } from '@/site.config';
import { supabase } from '@/lib/supabase';
import { traduzErro } from '@/lib/erros';
import AppHeader from './AppHeader';
import { useWorkspace } from './workspace';
import { CenterMessage, btnGhost, btnPrimary, card } from './ui';

const NAMES = { solo: 'Solo', agencia: 'Agência' };
// Mesmos números da função plan_limits (supabase/schema.sql), para a demonstração.
const DEMO = { plan: 'solo', chosen: 'solo', until: null, max_clients: 5, gen_month: 45, gen_used: 12 };

function Meter({ label, used, max }) {
  const pct = Math.min(100, max ? (used / max) * 100 : 0);
  const full = used >= max;
  return (
    <div>
      <div className="flex justify-between text-sm"><span className="font-medium text-slate-800">{label}</span><span className="tnum text-slate-600">{used} de {max}</span></div>
      <div className="h-2.5 rounded-full bg-slate-100 mt-1.5 overflow-hidden" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={used}>
        <div className={`h-full rounded-full ${full ? 'bg-rose-600' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: pct + '%' }} />
      </div>
      {full && <p className="text-xs text-rose-700 mt-1">Limite atingido.</p>}
    </div>
  );
}

export default function MeuPlano() {
  const { mode, state, user } = useWorkspace();
  const [info, setInfo] = useState(mode === 'demo' ? { ...DEMO, clients: state.clients.length } : null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (mode === 'demo') return;
    supabase.rpc('my_plan').then(({ data, error }) => {
      if (error) setErr(traduzErro(error) + ' Confira se o schema mais novo foi rodado no Supabase.');
      else setInfo(data);
    });
  }, [mode]);

  if (err) return <><AppHeader /><CenterMessage title="Não foi possível carregar o seu plano"><p>{err}</p></CenterMessage></>;
  if (!info) return <><AppHeader /><CenterMessage title="Carregando o seu plano…" /></>;

  const until = info.until ? new Date(info.until).toLocaleDateString('pt-BR') : '';
  const expired = info.chosen && info.chosen !== info.plan;
  const wa = String(site.whatsapp || '').replace(/\D/g, '');
  const ask = plan => {
    const who = user?.email ? ` Minha conta: ${user.email}.` : '';
    return wa ? `https://wa.me/${wa}?text=${encodeURIComponent(`Olá! Quero assinar o plano ${plan.name} do painel ${site.name}.${who}`)}` : null;
  };

  return (
    <div className="fade-in">
      <AppHeader />
      <main className="gutter max-w-5xl mx-auto py-8 grid gap-6">
        <div>
          <p className="text-xs font-semibold text-emerald-700 eyebrow">Conta</p>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight mt-1">Meu plano</h1>
        </div>

        <section className={`${card} p-5 grid gap-5 md:grid-cols-[1fr_2fr]`}>
          <div>
            <p className="text-sm text-slate-600">Plano atual</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{NAMES[info.plan] || info.plan}</p>
            {until && !expired && <p className="text-sm text-slate-600 mt-1">Pago até {until}</p>}
            {expired && <p className="text-sm text-rose-700 mt-1">O plano {NAMES[info.chosen]} venceu em {until}. A conta voltou aos limites do Solo até o próximo pagamento.</p>}
            {mode === 'demo' && <p className="text-xs text-slate-500 mt-2">Na demonstração os números são de exemplo.</p>}
          </div>
          <div className="grid gap-4">
            <Meter label="Clientes cadastrados" used={info.clients} max={info.max_clients} />
            <Meter label="Gerações de conteúdo neste mês" used={info.gen_used} max={info.gen_month} />
            <p className="text-xs text-slate-500">A cota de gerações volta no dia 1º de cada mês.</p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {site.plans.map(p => {
            const current = p.key === info.plan;
            const href = ask(p);
            return (
              <div key={p.key} className={`${card} p-5 flex flex-col ${current ? 'ring-2 ring-emerald-600' : ''}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold">{p.name}</h2>
                  <p><span className="text-2xl font-bold">{p.price}</span><span className="text-sm text-slate-600">{p.period}</span></p>
                </div>
                <p className="text-sm text-slate-600 mt-1">{p.description}</p>
                <ul className="text-sm text-slate-700 mt-3 grid gap-1.5 flex-1">{p.features.map(f => <li key={f}>✓ {f}</li>)}</ul>
                <div className="mt-4">
                  {current ? <span className={btnGhost + ' pointer-events-none'}>Seu plano atual</span>
                    : href ? <a className={btnPrimary} href={href} target="_blank" rel="noopener noreferrer">Quero o {p.name}</a>
                      : <span className="text-sm text-slate-600">Para mudar de plano, fale com a {site.name}.</span>}
                </div>
              </div>
            );
          })}
        </section>
        <p className="text-sm text-slate-600">O pagamento é por Pix ou boleto. Depois do pagamento, o plano é liberado na sua conta em até 1 dia útil.</p>
      </main>
    </div>
  );
}
