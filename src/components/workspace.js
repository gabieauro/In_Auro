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
import { sampleCards } from '@/lib/quadro';
import { CenterMessage, btnPrimary, btnGhost } from './ui';

const WorkspaceContext = createContext(null);
export const useWorkspace = () => useContext(WorkspaceContext);

const SAVE_DELAY = 700;

export function WorkspaceProvider({ mode, children }) {
  const router = useRouter();
  const base = mode === 'demo' ? '/demo' : '/app';
  const [status, setStatus] = useState('loading'); // loading | ready | error | unconfigured
  const [errorMsg, setErrorMsg] = useState('');
  const [state, setState] = useState(null);
  const [user, setUser] = useState(null);
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved | error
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
      await storeRef.current.save(next);
      clients.push(next);
    }
    return { ...s, clients };
  };
  const applyLoaded = s => apply({ ...s, clients: s.clients.map(normalizeClient) });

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
  }, [mode, router]);

  useEffect(() => {
    if (mode !== 'cloud' || !cloudEnabled) return;
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') router.replace('/entrar'); });
    return () => data.subscription.unsubscribe();
  }, [mode, router]);

  const flush = useCallback(async id => {
    const client = pending.current[id];
    if (!client) return;
    delete pending.current[id];
    try {
      await storeRef.current.save(client);
      setSaveState(Object.keys(pending.current).length ? 'saving' : 'saved');
    } catch (e) {
      pending.current[id] = pending.current[id] || client;
      setSaveState('error');
    }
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
    const expiresAt = await storeRef.current.setShare(id, token);
    apply({ ...stateRef.current, clients: stateRef.current.clients.map(c => c.id === id ? { ...c, shareToken: token, shareExpiresAt: token ? expiresAt : null } : c) });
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
    mode, base, user, state, saveState,
    updateClient, retrySave, addClient, loadSample, deleteClient, removeSamples, setGestora, setShare, signOut,
  };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function SaveIndicator() {
  const { saveState, retrySave, mode } = useWorkspace();
  if (saveState === 'idle') return null;
  if (saveState === 'error') return <button type="button" onClick={retrySave} className="text-xs font-medium text-rose-600 hover:underline">Não salvou. Tentar de novo</button>;
  const where = mode === 'demo' ? 'neste navegador' : 'na nuvem';
  return <span className="text-xs text-slate-400" aria-live="polite">{saveState === 'saving' ? 'Salvando…' : `Salvo ${where}`}</span>;
}

/** Lista de itens de um módulo (prospecção, quadro), salva no navegador (demo) ou na nuvem. */
export function useItems(kind, seed) {
  const { mode } = useWorkspace();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const storeRef = useRef(null);
  const listRef = useRef([]);

  useEffect(() => {
    let cancelled = false;
    storeRef.current = mode === 'demo' ? demoItems(kind, seed) : cloudItems(kind);
    storeRef.current.list()
      .then(l => { if (!cancelled) { listRef.current = l; setItems(l); } })
      .catch(e => { if (!cancelled) { setError(traduzErro(e)); setItems([]); } });
    return () => { cancelled = true; };
    // seed é estável (função de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, kind]);

  const save = useCallback(async item => {
    const next = listRef.current.some(x => x.id === item.id) ? listRef.current.map(x => x.id === item.id ? item : x) : [...listRef.current, item];
    listRef.current = next; setItems(next);
    try { await storeRef.current.save(item); setError(''); } catch (e) { setError('Não foi possível salvar: ' + traduzErro(e)); }
  }, []);
  const remove = useCallback(async id => {
    listRef.current = listRef.current.filter(x => x.id !== id); setItems(listRef.current);
    try { await storeRef.current.remove(id); } catch (e) { setError('Não foi possível excluir: ' + traduzErro(e)); }
  }, []);

  return { items, save, remove, error };
}
