'use client';
import { useEffect, useState } from 'react';
import { cloudEnabled } from '@/lib/supabase';
import { applyClientAction, cloudShared, cloudSharedAction, cloudSharedCards, demoShared, demoSharedAction, demoSharedCards } from '@/lib/store';
import { ClientPanelView } from './ClientPanel';
import { CenterMessage, Logo } from './ui';
import { Board, Calendar, CardBody, Sheet, pinkBtn, softBtn } from './quadro-ui';

/** Link do cliente: aprovação de conteúdos + relatório de performance, sem login. */
export default function SharedReport({ token }) {
  const demo = token.startsWith('demo-');
  const [report, setReport] = useState(undefined); // undefined = carregando, null = não encontrado
  const [cards, setCards] = useState([]);
  const [area, setArea] = useState('relatorio');
  const [tab, setTab] = useState('executivo');
  const [monthId, setMonthId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        if (demo) { setReport(demoShared(token)); setCards(demoSharedCards(token)); }
        else if (!cloudEnabled) setReport(null);
        else {
          const [r, cs] = await Promise.all([cloudShared(token), cloudSharedCards(token).catch(() => [])]);
          setReport(r); setCards(cs);
        }
      } catch (e) { setReport(null); }
    })();
  }, [token, demo]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('aba');
    if (q === 'aprovar' || cards.some(c => c.col === 'aprovacao')) setArea('aprovar');
  }, [cards]);

  if (report === undefined) return <CenterMessage title="Carregando…" />;
  if (!report) return (
    <CenterMessage title="Link não encontrado">
      <p>Este link expirou, foi desativado ou está incompleto. Peça um link novo para a sua gestora de social media.</p>
    </CenterMessage>
  );

  const act = async (id, action, text) => {
    if (demo) { const c = demoSharedAction(token, id, action, text); if (c) setCards(cs => cs.map(x => x.id === id ? c : x)); return; }
    const local = cards.find(x => x.id === id);
    setCards(cs => cs.map(x => x.id === id ? applyClientAction(JSON.parse(JSON.stringify(local)), action, text) : x));
    try {
      const c = await cloudSharedAction(token, id, action, text);
      if (!c) { alert('Este conteúdo não está mais esperando sua resposta. Atualize a página.'); setCards(cs => cs.map(x => x.id === id ? local : x)); return; }
      setCards(cs => cs.map(x => x.id === id ? c : x));
    }
    catch (e) { alert('Não foi possível salvar sua resposta. Tente de novo.'); setCards(cs => cs.map(x => x.id === id ? local : x)); }
  };

  const pend = cards.filter(c => c.col === 'aprovacao').length;
  return (
    <div className="fade-in">
      <div className="bg-[#171717] text-[#F7F3EF]">
        <div className="gutter max-w-6xl mx-auto py-3 flex flex-wrap items-center gap-3">
          <span className="font-extrabold tracking-tight">IN AURO</span>
          <span className="text-sm text-[#d9d2cb]">{report.client.name}</span>
          <nav className="ml-auto flex bg-white/10 rounded-xl p-1" aria-label="Áreas">
            {[['aprovar', `Aprovar conteúdos${pend ? ` (${pend})` : ''}`], ['relatorio', 'Relatório']].map(([k, l]) => (
              <button key={k} type="button" aria-pressed={area === k} onClick={() => setArea(k)} className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold ${area === k ? 'bg-[#F7F3EF] text-[#171717]' : ''}`}>{l}</button>
            ))}
          </nav>
        </div>
      </div>
      {area === 'relatorio'
        ? <ClientPanelView client={report.client} gestora={report.gestora} update={() => {}} editable={false} clientMode tab={tab} setTab={setTab} monthId={monthId} setMonthId={setMonthId} />
        : <ClientApproval cards={cards} name={report.client.name} gestora={report.gestora} onAct={act} />}
    </div>
  );
}

function ClientApproval({ cards, name, gestora, onAct }) {
  const [open, setOpen] = useState(null);
  const [view, setView] = useState('board');
  const [adjust, setAdjust] = useState('');
  const [asking, setAsking] = useState(false);
  const c = cards.find(x => x.id === open);
  const pend = cards.filter(x => x.col === 'aprovacao').length;
  const close = () => { setOpen(null); setAsking(false); setAdjust(''); };
  const quick = x => x.col === 'aprovacao' && (
    <div className="grid grid-cols-2 gap-2 mt-1" onClick={e => e.stopPropagation()}>
      <button type="button" className={pinkBtn} onClick={() => onAct(x.id, 'aprovar')}>Aprovar</button>
      <button type="button" className={softBtn} onClick={() => { setOpen(x.id); setAsking(true); }}>Pedir ajuste</button>
    </div>
  );
  return (
    <main className="gutter max-w-[1400px] mx-auto py-8 bg-[#FAF6EF]">
      <div className="grid md:grid-cols-[minmax(0,1fr)_auto] gap-4 items-end mb-6">
        <div>
          <h1 className="font-display font-extrabold text-4xl tracking-tight">Olá, {name}</h1>
          <p className="text-slate-500 mt-1">Toque em um conteúdo para ver, aprovar ou comentar.</p>
        </div>
        <div className="bg-[#EED4DC] rounded-2xl px-4 py-3 flex items-center gap-3">
          <b className={`font-display font-extrabold text-4xl leading-none ${pend ? 'text-[#B82E62]' : ''}`}>{pend}</b>
          <span className="font-semibold leading-tight text-sm">{pend === 1 ? 'conteúdo esperando sua aprovação' : 'conteúdos esperando sua aprovação'}</span>
        </div>
      </div>
      <div className="flex bg-[#EFE8DC] rounded-xl p-1 w-max mb-4" role="group" aria-label="Visão">
        {[['board', 'Quadro'], ['cal', 'Calendário']].map(([k, l]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)} className={`px-4 py-1.5 rounded-lg font-semibold text-sm ${view === k ? 'bg-[#171717] text-white' : ''}`}>{l}</button>)}
      </div>
      {!cards.length ? <p className="text-slate-500">Ainda não há conteúdos por aqui.</p>
        : view === 'board' ? <Board cards={cards} onOpen={setOpen} emptyApproval="Nada esperando por você agora." tileActions={quick} /> : <Calendar cards={cards} onOpen={setOpen} />}
      {c && <Sheet label={c.title} onClose={close}>
        {asking ? (
          <div className="grid gap-4">
            <h2 className="font-display font-extrabold text-3xl pr-12">O que você quer ajustar?</h2>
            <p className="text-slate-500">“{c.title}”</p>
            <textarea autoFocus className="text-input min-h-[120px]" placeholder="Ex.: trocar a foto do slide 2 e deixar a legenda mais curta" value={adjust} onChange={e => setAdjust(e.target.value)} />
            <div className="grid sm:grid-cols-2 gap-2">
              <button type="button" className={pinkBtn + ' !py-4 text-lg'} onClick={() => { if (!adjust.trim()) return; onAct(c.id, 'ajuste', adjust.trim()); setAsking(false); setAdjust(''); }}>Enviar pedido de ajuste</button>
              <button type="button" className="rounded-xl border border-slate-300 font-semibold py-3" onClick={() => setAsking(false)}>Voltar</button>
            </div>
          </div>
        ) : (
          <CardBody c={c} onComment={t => onAct(c.id, 'comentar', t)}
            top={c.col === 'aprovacao' ? (
              <div className="grid sm:grid-cols-2 gap-2.5">
                <button type="button" className={pinkBtn + ' !py-4 text-lg'} onClick={() => onAct(c.id, 'aprovar')}>Aprovar</button>
                <button type="button" className={softBtn + ' !py-4 text-lg'} onClick={() => setAsking(true)}>Pedir ajuste</button>
              </div>
            ) : c.col === 'aprovado' ? <div className="bg-[#F6E7A1] rounded-2xl p-4 font-semibold">Você aprovou este conteúdo. Obrigada!</div> : null} />
        )}
      </Sheet>}
      <footer className="mt-10 pt-5 border-t border-[#e6dfd2] flex flex-wrap justify-between gap-2 text-xs text-slate-500">
        <span>Quadro preparado por <span className="font-medium text-slate-700">{gestora}</span></span><Logo className="scale-90 origin-right" />
      </footer>
    </main>
  );
}
