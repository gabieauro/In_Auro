'use client';
import { useEffect, useState } from 'react';
import { newId, parseNum } from '@/lib/format';
import { OPT_OUT, STATUS, br, calc, f0, f1, insights, msgs, optOut, pct, regra, sameHandle, samplePerfis } from '@/lib/prospeccao';
import AppHeader from './AppHeader';
import { useItems } from './workspace';
import { CenterMessage, ConfirmButton, btnAccent, btnGhost, btnPrimary, card } from './ui';
import { useMe } from './me';
import { useDialog } from './useDialog';

const ini = n => String(n || '?').replace(/\(exemplo\)/, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); } catch (err) {} a.remove(); return true;
  }
}

export default function Prospeccao() {
  const { items, save, remove, error } = useItems('prospect', samplePerfis);
  const [me, setMe] = useMe();
  const [sel, setSel] = useState(null);
  const [edit, setEdit] = useState(false);
  const [dialog, setDialog] = useState(null); // 'me' | 'imp'

  useEffect(() => { if (items && !items.some(p => p.id === sel)) setSel(items[0]?.id || null); }, [items, sel]);

  if (!items) return <><AppHeader /><CenterMessage title="Carregando perfis…" /></>;
  const p = items.find(x => x.id === sel);

  const novo = () => {
    const np = { id: newId(), handle: '', nome: 'Novo perfil', chamar: '', nicho: '', publico: '', cidade: '', seguidores: 0, seguindo: 0, posts: 0, bio: '', coletado: new Date().toISOString().slice(0, 10), status: 'A abordar', checks: {}, reels: [] };
    save(np); setSel(np.id); setEdit(true);
  };

  return (
    <div className="fade-in">
      <AppHeader>
        <button type="button" className={btnGhost + ' hidden md:inline-flex'} onClick={() => setDialog('me')}>Meus dados</button>
        <button type="button" className={btnGhost + ' hidden md:inline-flex'} onClick={() => setDialog('imp')}>Importar</button>
        <button type="button" className={btnAccent} onClick={novo}>+ Novo perfil</button>
      </AppHeader>
      <main className="gutter max-w-6xl mx-auto py-8">
        <div className="mb-6">
          <p className="text-xs font-semibold text-[#B82E62] eyebrow">Prospecção</p>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight mt-1">Análise de perfis</h1>
          <p className="text-sm text-slate-500 mt-1">Coloque os números dos últimos Reels de um perfil e receba o diagnóstico e a mensagem de abordagem pronta para WhatsApp, direct e e-mail.</p>
        </div>
        {error && <p className="mb-4 text-sm text-rose-600">{error}</p>}
        <div className="flex gap-2 mb-4 md:hidden">
          <button type="button" className={btnGhost} onClick={() => setDialog('me')}>Meus dados</button>
          <button type="button" className={btnGhost} onClick={() => setDialog('imp')}>Importar</button>
        </div>
        <div className="grid md:grid-cols-[240px_minmax(0,1fr)] gap-6">
          <nav aria-label="Perfis" className="hidden md:grid gap-1 content-start">
            {items.map(x => (
              <button key={x.id} type="button" onClick={() => { setSel(x.id); setEdit(false); }}
                className={`w-full overflow-hidden flex items-center gap-3 p-2.5 rounded-lg text-left border ${x.id === sel ? 'bg-white border-slate-200' : 'border-transparent hover:bg-white'}`}>
                <span className="w-9 h-9 rounded-full bg-[#171717] text-[#EED4DC] grid place-items-center text-xs font-semibold shrink-0">{ini(x.nome)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium truncate">{x.nome || x.handle}</span>
                  <span className="block text-xs text-slate-500 truncate">@{x.handle}</span>
                  <StatusChip s={x.status} />
                </span>
              </button>
            ))}
            {!items.length && <p className="text-sm text-slate-500">Nenhum perfil ainda.</p>}
          </nav>
          <div className="min-w-0">
            <label className="md:hidden grid gap-1 text-xs text-slate-500 mb-4">Perfil
              <select className="text-input" value={sel || ''} onChange={e => { setSel(e.target.value); setEdit(false); }}>
                {items.map(x => <option key={x.id} value={x.id}>{x.nome || x.handle} · {x.status}</option>)}
              </select>
            </label>
            {!p ? <div className={card + ' p-6'}><h2 className="font-semibold">Nenhum perfil</h2><p className="text-sm text-slate-500">Clique em “+ Novo perfil”.</p></div>
              : edit ? <EditPerfil p={p} onDone={np => { save(np); setEdit(false); }} />
                : <Ficha p={p} me={me} save={save} onEdit={() => setEdit(true)} onDelete={() => remove(p.id)} />}
          </div>
        </div>
      </main>
      {dialog === 'me' && <MeDialog me={me} onSave={v => { setMe(v); setDialog(null); }} onClose={() => setDialog(null)} />}
      {dialog === 'imp' && <ImportDialog items={items} onImport={list => { list.filter(x => !items.some(o => o.status === OPT_OUT && sameHandle(o.handle, x.handle))).forEach(x => save({ ...x, id: x.id && /^[0-9a-f-]{36}$/.test(x.id) ? x.id : newId(), reels: Array.isArray(x.reels) ? x.reels : [], checks: x.checks || {}, status: x.status || 'A abordar' })); setDialog(null); }} onClose={() => setDialog(null)} />}
    </div>
  );
}

function StatusChip({ s }) {
  const tone = s === 'Fechou' ? 'bg-emerald-50 text-emerald-700' : (s === 'Sem interesse' || s === OPT_OUT) ? 'bg-slate-100 text-slate-600' : 'bg-[#EED4DC] text-[#171717]';
  return <span className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${tone}`}>{s || 'A abordar'}</span>;
}

function Ficha({ p, me, save, onEdit, onDelete }) {
  const [tab, setTab] = useState('whats');
  const [tom, setTom] = useState('consultivo');
  const [copied, setCopied] = useState('');
  const m = calc(p), ins = insights(p, m), auto = msgs(p, m, ins, me, tom), ov = (p.msg || {})[tab];
  const mx = Math.max(...m.r.map(x => +x.plays), 1);
  const wa = String(p.contatoWa || '').replace(/\D/g, '');
  const text = ov ?? auto[tab];
  const rg = regra(p);
  const kp = [[f0(m.P), 'visualizações por Reel'], [pct(m.engF), 'engajamento sobre seguidores'], [pct(m.alc), 'alcance: views ÷ seguidores'], [f1(m.freq), 'Reels por mês'], [m.dias == null ? '—' : m.dias + ' dias', 'desde o último Reel']];

  return (
    <div className="grid gap-4">
      <section className={card + ' p-5'}>
        <div className="flex flex-wrap gap-4 items-start">
          <span className="w-16 h-16 rounded-full bg-[#171717] text-[#EED4DC] grid place-items-center text-xl font-semibold shrink-0">{ini(p.nome)}</span>
          <div className="flex-1 min-w-[220px]">
            <h2 className="text-2xl font-semibold tracking-tight">{p.nome}</h2>
            <p className="text-sm text-slate-500">@{p.handle} · {p.nicho} · {p.cidade}</p>
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-slate-100">{f0(+p.seguidores || 0)} seguidores</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100">{f0(+p.seguindo || 0)} seguindo</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100">{f0(+p.posts || 0)} posts</span>
              <span className="text-slate-500">dados de {br(p.coletado)}</span>
            </div>
            {p.bio && <p className="text-sm text-slate-500 whitespace-pre-line mt-2">{p.bio}</p>}
          </div>
          <label className="grid gap-1 text-xs text-slate-500 min-w-[170px]">Status
            <select className="text-input" value={p.status} onChange={e => save(e.target.value === OPT_OUT ? optOut(p) : { ...p, status: e.target.value })}>
              {STATUS.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {p.handle && <a className={btnGhost} href={`https://www.instagram.com/${encodeURIComponent(p.handle)}/`} target="_blank" rel="noopener noreferrer">Abrir no Instagram</a>}
          <button type="button" className={btnGhost} onClick={onEdit}>Editar dados e Reels</button>
          <button type="button" className={btnGhost} onClick={async () => { await copyText(JSON.stringify(p, null, 1)); setCopied('JSON copiado.'); }}>Copiar JSON</button>
          <ConfirmButton label="Excluir" confirmLabel="Excluir perfil" onConfirm={onDelete} />
        </div>
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {kp.map(([v, l]) => <div key={l} className={card + ' p-4'}><div className="text-2xl font-bold tnum">{v}</div><div className="text-xs text-slate-500">{l}</div></div>)}
      </div>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-4">
        <section className={card + ' p-5'}>
          <h3 className="font-semibold mb-3">Visualizações por Reel</h3>
          {!m.n && <p className="text-sm text-slate-500">Nenhum Reel cadastrado. Clique em “Editar dados e Reels”.</p>}
          <div className="grid gap-1.5">
            {m.r.map((x, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,9.5em)_minmax(0,1fr)_3.5em] gap-2 items-center text-xs">
                <span className="truncate text-slate-500" title={x.tema}>{x.tema || br(x.data)}</span>
                <span className="h-4 rounded bg-slate-100 overflow-hidden"><i className={`block h-full rounded ${+x.dur > 60 ? 'bg-slate-400' : 'bg-[#E0457B]'}`} style={{ width: (x.plays / mx * 100).toFixed(1) + '%' }} /></span>
                <span className="text-right font-semibold tnum">{f0(x.plays)}</span>
              </div>
            ))}
          </div>
          {m.n > 0 && <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-3">
            <span><i className="inline-block w-2.5 h-2.5 rounded-sm bg-[#E0457B] mr-1" />até 60s</span>
            <span><i className="inline-block w-2.5 h-2.5 rounded-sm bg-slate-400 mr-1" />acima de 60s</span>
            <span>mais recente no topo · {m.n} Reels</span>
          </div>}
        </section>
        <section className={card + ' p-5'}>
          <h3 className="font-semibold mb-3">Diagnóstico</h3>
          <ul className="grid gap-2.5">
            {ins.map((i, k) => (
              <li key={k} className={`border-l-[3px] pl-3 ${i.k === 'forte' ? 'border-emerald-600' : 'border-amber-500'}`}>
                <b className="block text-sm">{i.t}</b><span className="text-sm text-slate-500">{i.d}</span>
              </li>
            ))}
          </ul>
          {p.notas && <p className="text-xs text-slate-500 mt-3"><b>Suas notas:</b> {p.notas}</p>}
        </section>
      </div>

      {p.status === OPT_OUT ? (
        <section className={card + ' p-5'} role="status">
          <h3 className="font-semibold">Este contato pediu para não receber mensagens</h3>
          <p className="text-sm text-slate-600 mt-1">O WhatsApp, o e-mail e as mensagens salvas foram apagados{p.optOutAt ? ` em ${br(p.optOutAt)}` : ''}. O perfil fica aqui só para você não chamar de novo; se importar a mesma conta outra vez, ela é ignorada. Se preferir, exclua o perfil de vez.</p>
        </section>
      ) : (
      <section className={card + ' p-5'}>
        <div className="flex flex-wrap justify-between gap-3 items-end mb-3">
          <div>
            <h3 className="font-semibold mb-2">Mensagem pronta</h3>
            <div className="flex flex-wrap gap-1.5" role="tablist">
              {[['whats', 'WhatsApp'], ['insta', 'Direct do Instagram'], ['email', 'E-mail']].map(([k, l]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium border ${tab === k ? 'bg-[#171717] text-white border-[#171717]' : 'border-slate-200'}`}>{l}</button>
              ))}
            </div>
          </div>
          <label className="grid gap-1 text-xs text-slate-500">Tom
            <select className="text-input" value={tom} onChange={e => setTom(e.target.value)}><option value="consultivo">Consultivo</option><option value="direto">Direto</option></select>
          </label>
        </div>
        <textarea aria-label="Mensagem" className="text-input min-h-[280px] leading-relaxed" value={text}
          onChange={e => save({ ...p, msg: { ...(p.msg || {}), [tab]: e.target.value } })} />
        <div className="flex flex-wrap gap-2 items-center mt-3">
          <button type="button" className={btnAccent} onClick={async () => { await copyText(text); setCopied('Copiado! É só colar.'); }}>Copiar mensagem</button>
          <button type="button" className={btnGhost} disabled={ov == null} onClick={() => { const nm = { ...(p.msg || {}) }; delete nm[tab]; save({ ...p, msg: nm }); }}>Voltar ao texto automático</button>
          {tab === 'whats' && wa && <a className={btnGhost} href={`https://wa.me/${wa}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Abrir no WhatsApp</a>}
          <span className="text-xs text-slate-500" aria-live="polite">{copied || (me.nome ? '' : 'Preencha “Meus dados” para assinar com seu nome.')}</span>
        </div>
        {tab === 'email' && p.contatoEmail && <p className="text-xs text-slate-500 mt-2">E-mail do contato: {p.contatoEmail}</p>}
        {rg && <p className="text-xs text-slate-500 mt-2">{rg.nota}</p>}
        <p className="text-xs text-slate-500 mt-2">Se a pessoa responder que não quer receber, mude o status para “{OPT_OUT}”: o contato é apagado e ela não recebe mais nada.</p>
      </section>
      )}
    </div>
  );
}

function EditPerfil({ p, onDone }) {
  const [d, setD] = useState(() => JSON.parse(JSON.stringify(p)));
  const F = [['nome', 'Nome'], ['handle', '@ do Instagram'], ['chamar', 'Como chamar na mensagem'], ['nicho', 'Nicho'], ['publico', 'Você trabalha com (ex.: escritórios de advocacia)'], ['cidade', 'Cidade'], ['seguidores', 'Seguidores', 'n'], ['seguindo', 'Seguindo', 'n'], ['posts', 'Posts', 'n'], ['coletado', 'Data da coleta', 'd'], ['contatoWa', 'WhatsApp do contato'], ['contatoEmail', 'E-mail do contato']];
  const C = [['cta', 'Bio com chamada para ação'], ['whats', 'Link direto para WhatsApp'], ['destaques', 'Destaques organizados'], ['foto', 'Foto profissional']];
  const set = (k, v) => setD(x => ({ ...x, [k]: v }));
  const setReel = (i, k, v) => setD(x => ({ ...x, reels: x.reels.map((r, j) => j === i ? { ...r, [k]: v } : r) }));
  const finish = () => {
    const out = { ...d, handle: String(d.handle || '').replace(/^@|https?:\/\/(www\.)?instagram\.com\/|\/$/g, '') };
    ['seguidores', 'seguindo', 'posts'].forEach(k => { out[k] = parseNum(String(out[k])) || 0; });
    out.reels = out.reels.map(r => ({ ...r, plays: parseNum(String(r.plays)) || 0, likes: parseNum(String(r.likes)) || 0, coms: parseNum(String(r.coms)) || 0, dur: parseNum(String(r.dur)) || 0 }));
    onDone(out);
  };
  return (
    <div className="grid gap-4">
      <section className={card + ' p-5'}>
        <h3 className="font-semibold mb-3">Dados do perfil</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {F.map(([k, l, t]) => (
            <label key={k} className="grid gap-1 text-xs text-slate-500">{l}
              <input className="text-input text-sm text-slate-900" type={t === 'd' ? 'date' : 'text'} inputMode={t === 'n' ? 'numeric' : undefined} value={d[k] ?? ''} onChange={e => set(k, e.target.value)} />
            </label>
          ))}
        </div>
        <label className="grid gap-1 text-xs text-slate-500 mt-3">Bio<textarea className="text-input text-sm text-slate-900" rows={3} value={d.bio || ''} onChange={e => set('bio', e.target.value)} /></label>
        <div className="flex flex-wrap gap-4 mt-3">
          {C.map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!(d.checks || {})[k]} onChange={e => set('checks', { ...(d.checks || {}), [k]: e.target.checked })} />{l}</label>
          ))}
        </div>
        <label className="grid gap-1 text-xs text-slate-500 mt-3">Suas notas<textarea className="text-input text-sm text-slate-900" rows={3} value={d.notas || ''} onChange={e => set('notas', e.target.value)} /></label>
      </section>
      <section className={card + ' p-5'}>
        <h3 className="font-semibold">Reels</h3>
        <p className="text-xs text-slate-500 mb-3">Copie do perfil: data, visualizações, curtidas, comentários, duração em segundos e o tema. Marque “Publi” nos vídeos patrocinados.</p>
        <div className="scroll-x">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-500">{['Data', 'Views', 'Curtidas', 'Coment.', 'Seg.', 'Tema', 'Publi', ''].map(h => <th key={h} className="px-1 py-1 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {d.reels.map((r, i) => (
                <tr key={i} className="border-t border-slate-100">
                  <td className="p-1"><input type="date" className="text-input !py-1" value={r.data || ''} onChange={e => setReel(i, 'data', e.target.value)} /></td>
                  {['plays', 'likes', 'coms', 'dur'].map(k => <td key={k} className="p-1"><input inputMode="numeric" className="text-input !py-1 !w-20" value={r[k] ?? ''} onChange={e => setReel(i, k, e.target.value)} /></td>)}
                  <td className="p-1"><input className="text-input !py-1 min-w-[150px]" value={r.tema || ''} onChange={e => setReel(i, 'tema', e.target.value)} /></td>
                  <td className="p-1 text-center"><input type="checkbox" aria-label="Publi" checked={!!r.publi} onChange={e => setReel(i, 'publi', e.target.checked)} /></td>
                  <td className="p-1"><button type="button" className="text-slate-400 hover:text-rose-600 px-2" aria-label="Remover" onClick={() => setD(x => ({ ...x, reels: x.reels.filter((_, j) => j !== i) }))}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className={btnGhost + ' mt-3'} onClick={() => setD(x => ({ ...x, reels: [...x.reels, { data: '', plays: '', likes: '', coms: '', dur: '', tema: '' }] }))}>+ Reel</button>
      </section>
      <div><button type="button" className={btnPrimary} onClick={finish}>Salvar e ver análise</button></div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  const ref = useDialog(onClose);
  return (
    <div className="fixed inset-0 z-40 bg-slate-900/50 grid place-items-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="bg-white rounded-xl w-full max-w-lg p-5 grid gap-3 outline-none max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start"><h2 className="font-semibold">{title}</h2><button type="button" className="text-slate-600 hover:text-slate-900 text-2xl leading-none w-11 h-11 -mr-3 -mt-3 grid place-items-center rounded-lg" onClick={onClose} aria-label="Fechar">×</button></div>
        {children}
      </div>
    </div>
  );
}

function MeDialog({ me, onSave, onClose }) {
  const [d, setD] = useState(me);
  return (
    <Modal title="Seus dados (vão na assinatura das mensagens)" onClose={onClose}>
      {[['nome', 'Seu nome'], ['emp', 'Empresa ou @'], ['wa', 'Seu WhatsApp (com DDI e DDD)']].map(([k, l]) => (
        <label key={k} className="grid gap-1 text-xs text-slate-500">{l}<input className="text-input text-sm text-slate-900" value={d[k] || ''} onChange={e => setD({ ...d, [k]: e.target.value })} /></label>
      ))}
      <div><button type="button" className={btnAccent} onClick={() => onSave(d)}>Salvar</button></div>
    </Modal>
  );
}

function ImportDialog({ items, onImport, onClose }) {
  const [tx, setTx] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <Modal title="Importar ou exportar perfis" onClose={onClose}>
      <p className="text-xs text-slate-500">Cole o JSON de um perfil ou o backup de todos (também funciona com o backup copiado do painel antigo de Análise de Perfis).</p>
      <textarea className="text-input text-sm" rows={8} value={tx} onChange={e => setTx(e.target.value)} placeholder='{"handle":"...","reels":[...]}' />
      <div className="flex flex-wrap gap-2 items-center">
        <button type="button" className={btnAccent} onClick={() => { try { const v = JSON.parse(tx); onImport((Array.isArray(v) ? v : [v]).filter(x => x && typeof x === 'object')); } catch (e) { setMsg('Não consegui ler esse JSON.'); } }}>Importar</button>
        <button type="button" className={btnGhost} onClick={async () => { await copyText(JSON.stringify(items)); setMsg('Backup copiado.'); }}>Copiar backup de todos</button>
        <span className="text-xs text-slate-500">{msg}</span>
      </div>
    </Modal>
  );
}
