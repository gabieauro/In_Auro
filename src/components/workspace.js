'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RECOVERY_KEY, cloudEnabled, supabase } from '@/lib/supabase';
import { traduzErro } from '@/lib/erros';
import { cloudItems, cloudStore, demoItems, demoStore } from '@/lib/store';
import { clone, randomToken } from '@/lib/format';
import { sampleCarlos } from '@/lib/sample';
import { normalizeClient } from '@/lib/gestao';
import { pipelineToCard } from '@/lib/cards';
import { merge3, mergeCard } from '@/lib/merge';
import { sampleCards } from '@/lib/quadro';
import { CenterMessage, btnPrimary, btnGhost } from './ui';

const WorkspaceContext = createContext(null);
export const useWorkspace = () => useContext(WorkspaceContext);

const SAVE_DELAY = 700;

export function WorkspaceProvider({ mode, children }) {
  const router = useRouter();
  const basePath = mode === 'demo' ? '/demo' : '/app';
  const [status, setStatus] = useState('loading'); // loading | ready | error | unconfigured
  const [errorMsg, setErrorMsg] = useState('');
  const [state, setState] = useState(null);
  const [user, setUser] = useState(null);
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved | error
  const [notice, setNotice] = useState('');
  const base = useRef({}); // última versão de cada cliente que veio do banco
  const chain = useRef({}); // gravações de um mesmo cliente, uma de cada vez
  const storeRef = useRef(null);
  const stateRef = useRef(null);
  const pending = useRef({});
  const timers = useRef({});

  const apply = next => { stateRef.current = next; setState(next); };

  // A antiga lista de Produção (client.pipeline) virou cards. Migra uma vez, sem duplicar:
  // cada card guarda fromPipeline com o id de origem, e a lista do cliente é esvaziada depois.
  const migratePipelines = async s => {
    const pend = s.clients.filter(c => Array.isArray(c.pipeline) && c.pipeline.length);
    if (!pend.length) return s;
    const items = mode === 'demo' ? demoItems('card', sampleCards) : cloudItems('card');
    const existing = await items.list();
    const done = new Set(existing.map(c => c.fromPipeline).filter(Boolean));
    const clients = [];
    for (const c of s.clients) {
      if (!pend.includes(c)) { clients.push(c); continue; }
      // Na demonstração os exemplos já têm cards próprios.
      if (!(mode === 'demo' && c.sample)) {
        for (const p of c.pipeline) if (!done.has(p.id)) await items.save(pipelineToCard(c.id, p));
      }
      const next = { ...c, pipeline: [] };
      const rev = await storeRef.current.save(next);
      clients.push({ ...next, _rev: rev });
    }
    return { ...s, clients };
  };
  const applyLoaded = s => {
    s.clients.forEach(c => { base.current[c.id] = clone(c); });
    apply({ ...s, clients: s.clients.map(normalizeClient) });
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (mode === 'demo') {
        storeRef.current = demoStore();
        const s = await migratePipelines(await storeRef.current.load());
        if (!cancelled) { applyLoaded(s); setStatus('ready'); }
        return;
      }
      if (!cloudEnabled) { setStatus('unconfigured'); return; }
      if (localStorage.getItem(RECOVERY_KEY)) { router.replace('/entrar?nova-senha=1'); return; }
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!session) { router.replace('/entrar'); return; }
        storeRef.current = cloudStore(session.user);
        setUser(session.user);
        const s = await migratePipelines(await storeRef.current.load());
        if (!cancelled) { applyLoaded(s); setStatus('ready'); }
      } catch (e) {
        if (!cancelled) { setErrorMsg(traduzErro(e)); setStatus('error'); }
      }
    })();
    return () => { cancelled = true; };
    // applyLoaded e migratePipelines só usam refs e setters estáveis: rodar de novo seria carregar duas vezes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, router]);

  useEffect(() => {
    if (mode !== 'cloud' || !cloudEnabled) return;
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') router.replace('/entrar'); });
    return () => data.subscription.unsubscribe();
  }, [mode, router]);

  // Grava um cliente. Se outra aba ou aparelho gravou antes, junta as duas versões
  // (merge de três vias) e grava de novo, em vez de apagar o que o outro fez.
  const saveOne = async id => {
    let mine = pending.current[id];
    if (!mine) return;
    delete pending.current[id];
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const b = base.current[id];
        const rev = await storeRef.current.save({ ...mine, _rev: b ? b._rev : mine._rev });
        base.current[id] = { ...clone(mine), _rev: rev };
        // Atualiza a versão na tela sem perder o que foi digitado enquanto gravava.
        const s = stateRef.current;
        apply({ ...s, clients: s.clients.map(c => c.id === id ? { ...c, _rev: rev } : c) });
        return;
      } catch (e) {
        if (!e.conflict) { pending.current[id] = pending.current[id] || mine; throw e; }
        const latest = normalizeClient(e.latest);
        const before = mine;
        mine = { ...merge3(base.current[id], mine, latest), _rev: latest._rev };
        base.current[id] = clone(latest);
        // Se houve digitação nova enquanto isso, ela vai por cima da versão juntada.
        const typed = pending.current[id];
        const shown = typed ? { ...merge3(before, typed, mine), _rev: latest._rev } : mine;
        if (typed) pending.current[id] = shown;
        const s = stateRef.current;
        apply({ ...s, clients: s.clients.map(c => c.id === id ? shown : c) });
        setNotice('Este cliente foi alterado em outra aba ou aparelho. Juntamos as duas versões.');
      }
    }
    throw new Error('Não foi possível juntar as alterações. Recarregue a página.');
  };

  const flush = useCallback(id => {
    chain.current[id] = (chain.current[id] || Promise.resolve()).then(() => saveOne(id)).then(
      () => setSaveState(Object.keys(pending.current).length ? 'saving' : 'saved'),
      () => setSaveState('error'),
    );
    return chain.current[id];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Avisa antes de fechar a aba com alteração ainda não salva
  useEffect(() => {
    const onBeforeUnload = e => { if (Object.keys(pending.current).length) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  const updateClient = useCallback((id, fn) => {
    const s = stateRef.current;
    const current = s.clients.find(c => c.id === id);
    if (!current) return;
    const copy = clone(current);
    fn(copy);
    apply({ ...s, clients: s.clients.map(c => c.id === id ? copy : c) });
    pending.current[id] = copy;
    setSaveState('saving');
    clearTimeout(timers.current[id]);
    timers.current[id] = setTimeout(() => flush(id), SAVE_DELAY);
  }, [flush]);

  const retrySave = () => Object.keys(pending.current).forEach(id => flush(id));

  const addClient = async client => {
    const created = normalizeClient(await storeRef.current.create(client));
    base.current[created.id] = clone(created);
    apply({ ...stateRef.current, clients: [...stateRef.current.clients, created] });
    return created;
  };

  const loadSample = async () => {
    const { id, ...sample } = sampleCarlos();
    return addClient(sample);
  };

  const deleteClient = async id => {
    clearTimeout(timers.current[id]);
    delete pending.current[id];
    await storeRef.current.remove(id);
    apply({ ...stateRef.current, clients: stateRef.current.clients.filter(c => c.id !== id) });
  };

  const removeSamples = async () => {
    for (const c of stateRef.current.clients.filter(c => c.sample)) await deleteClient(c.id);
  };

  const setGestora = async name => {
    apply({ ...stateRef.current, gestora: name });
    try { await storeRef.current.setGestora(name); } catch (e) { setSaveState('error'); }
  };

  const setShare = async (id, enabled) => {
    const token = enabled ? (mode === 'demo' ? 'demo-' : '') + randomToken() : null;
    await (chain.current[id] || Promise.resolve());
    const { expiresAt, rev } = await storeRef.current.setShare(id, token);
    if (base.current[id]) base.current[id]._rev = rev;
    apply({ ...stateRef.current, clients: stateRef.current.clients.map(c => c.id === id ? { ...c, shareToken: token, shareExpiresAt: token ? expiresAt : null, _rev: rev } : c) });
    return token;
  };

  const signOut = async () => {
    if (mode === 'cloud') await supabase.auth.signOut();
    router.replace('/');
  };

  if (status === 'unconfigured') return (
    <CenterMessage title="O banco de dados ainda não foi conectado">
      <p>Para criar contas e salvar clientes na nuvem, configure o Supabase seguindo o README do projeto (variáveis <code className="text-slate-700">NEXT_PUBLIC_SUPABASE_URL</code> e <code className="text-slate-700">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>).</p>
      <div className="flex flex-wrap gap-2 justify-center"><Link href="/demo" className={btnPrimary}>Abrir a demonstração</Link><Link href="/" className={btnGhost}>Voltar ao site</Link></div>
    </CenterMessage>
  );
  if (status === 'error') return (
    <CenterMessage title="Não foi possível carregar seus clientes">
      <p>{errorMsg}</p>
      <p>Confira se o arquivo <code className="text-slate-700">supabase/schema.sql</code> foi executado no seu projeto Supabase e tente de novo.</p>
      <button type="button" className={btnPrimary} onClick={() => window.location.reload()}>Tentar de novo</button>
    </CenterMessage>
  );
  if (status !== 'ready') return <CenterMessage title="Carregando seus clientes…" />;

  const value = {
    mode, base: basePath, user, state, saveState, notice, clearNotice: () => setNotice(''),
    updateClient, retrySave, addClient, loadSample, deleteClient, removeSamples, setGestora, setShare, signOut,
  };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function SaveIndicator() {
  const { saveState, retrySave, mode, notice, clearNotice } = useWorkspace();
  if (notice) return <button type="button" onClick={clearNotice} className="text-xs font-medium text-amber-700 hover:underline text-left" role="status">{notice} ✕</button>;
  if (saveState === 'idle') return null;
  if (saveState === 'error') return <button type="button" onClick={retrySave} className="text-xs font-medium text-rose-600 hover:underline">Não salvou. Tentar de novo</button>;
  const where = mode === 'demo' ? 'neste navegador' : 'na nuvem';
  return <span className="text-xs text-slate-400" aria-live="polite">{saveState === 'saving' ? 'Salvando…' : `Salvo ${where}`}</span>;
}

/** Lista de itens de um módulo (prospecção, quadro), salva no navegador (demo) ou na nuvem.
 *  Cada item guarda a versão do banco (_rev). Se o cliente, outra aba ou outro aparelho
 *  gravou antes, as duas versões são juntadas: a aprovação do cliente não se perde. */
export function useItems(kind, seed) {
  const { mode } = useWorkspace();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const storeRef = useRef(null);
  const listRef = useRef([]);
  const base = useRef({});
  const chain = useRef({});
  const busy = useRef(0);
  const merge = kind === 'card' ? mergeCard : merge3;

  const setList = l => { listRef.current = l; setItems(l); };
  const load = useCallback(async () => {
    const l = await storeRef.current.list();
    base.current = Object.fromEntries(l.map(x => [x.id, clone(x)]));
    setList(l);
  }, []);

  useEffect(() => {
    let cancelled = false;
    storeRef.current = mode === 'demo' ? demoItems(kind, seed) : cloudItems(kind);
    storeRef.current.list()
      .then(l => { if (!cancelled) { base.current = Object.fromEntries(l.map(x => [x.id, clone(x)])); setList(l); } })
      .catch(e => { if (!cancelled) { setError(traduzErro(e)); setItems([]); } });
    // Ao voltar para a aba, busca de novo: mostra o que o cliente aprovou enquanto isso.
    const onVisible = () => { if (document.visibilityState === 'visible' && !busy.current) load().catch(() => {}); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { cancelled = true; document.removeEventListener('visibilitychange', onVisible); };
    // seed é estável (função de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, kind]);

  const replace = item => setList(listRef.current.some(x => x.id === item.id) ? listRef.current.map(x => x.id === item.id ? item : x) : [...listRef.current, item]);

  const saveOne = async (item, enqBase) => {
    let mine = item;
    // Se outra gravação terminou depois que este item foi montado na tela, junta com ela.
    const now = base.current[item.id];
    if (enqBase && now && now._rev !== enqBase._rev) mine = { ...merge(enqBase, item, now), _rev: now._rev };
    for (let attempt = 0; attempt < 4; attempt++) {
      const b = base.current[mine.id];
      try {
        const rev = await storeRef.current.save({ ...mine, _rev: b ? b._rev : undefined });
        const saved = { ...mine, _rev: rev ?? 0 };
        base.current[mine.id] = clone(saved);
        // Só atualiza a tela se ninguém editou este item enquanto gravava.
        const shown = listRef.current.find(x => x.id === mine.id);
        if (!shown || JSON.stringify({ ...shown, _rev: 0 }) === JSON.stringify({ ...mine, _rev: 0 })) replace(saved);
        return;
      } catch (e) {
        if (!e.conflict) throw e;
        const merged = { ...merge(b, mine, e.latest), _rev: e.latest._rev };
        base.current[mine.id] = clone(e.latest);
        mine = merged;
        replace(merged);
        setNotice(kind === 'card'
          ? 'O cliente ou outra aba mudou este card ao mesmo tempo que você. Juntamos as duas versões.'
          : 'Este item foi alterado em outra aba. Juntamos as duas versões.');
      }
    }
    throw new Error('Não foi possível juntar as alterações. Recarregue a página.');
  };

  const save = useCallback(item => {
    replace(item);
    busy.current++;
    const enqBase = base.current[item.id] ? clone(base.current[item.id]) : null;
    const run = (chain.current[item.id] || Promise.resolve()).then(() => saveOne(item, enqBase));
    chain.current[item.id] = run.catch(() => {});
    return run.then(() => setError(''), e => setError('Não foi possível salvar: ' + traduzErro(e))).finally(() => { busy.current--; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const remove = useCallback(async id => {
    setList(listRef.current.filter(x => x.id !== id));
    delete base.current[id];
    try { await storeRef.current.remove(id); } catch (e) { setError('Não foi possível excluir: ' + traduzErro(e)); }
  }, []);

  return { items, save, remove, error, notice, clearNotice: () => setNotice(''), reload: load };
}
