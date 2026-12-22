import { supabase } from './supabase';
import { sampleState } from './sample';
import { uid } from './format';
import { reportOnly } from './gestao';
import { Conflict } from './merge';

// Two interchangeable stores with the same async API:
// load, setGestora, create, save, remove, setShare.

const DEMO_KEY = 'performance-social-demo-v2';

// _rev é a versão da linha no banco (sobe a cada gravação). Salvar só vale se ninguém
// gravou depois da versão que você tem; se alguém gravou, vem um Conflict com a versão nova.
const toData = client => { const { id, shareToken, shareExpiresAt, _rev, ...data } = client; return data; };
const fromRow = row => ({ ...row.data, id: row.id, shareToken: row.share_token || null, shareExpiresAt: row.share_expires_at || null, _rev: row.rev ?? 0 });
const CLIENT_COLS = 'id, data, share_token, share_expires_at, rev';

// O link do cliente vale 90 dias. No banco quem conta é a função set_share_expiry (schema.sql).
export const SHARE_DAYS = 90;
export const shareUntil = c => c && c.shareExpiresAt ? new Date(c.shareExpiresAt).toLocaleDateString('pt-BR') : '';
export const shareExpiry = () => new Date(Date.now() + SHARE_DAYS * 864e5).toISOString();
export const shareValid = c => !!c && !!c.shareToken && (!c.shareExpiresAt || new Date(c.shareExpiresAt) > new Date());

function readDemo() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && Array.isArray(s.clients)) return s; }
  } catch (e) {}
  return sampleState();
}
function writeDemo(s) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(s)); } catch (e) {} }

export function demoStore() {
  const mutate = fn => { const s = readDemo(); fn(s); writeDemo(s); return s; };
  return {
    kind: 'demo',
    async load() { const s = readDemo(); writeDemo(s); return s; },
    async setGestora(name) { mutate(s => { s.gestora = name; }); },
    async create(client) { const c = { ...client, id: uid(), _rev: 0 }; mutate(s => { s.clients.push(c); }); return c; },
    async save(client) {
      const s = readDemo();
      const cur = s.clients.find(x => x.id === client.id);
      if (!cur) throw new Error('cliente não encontrado');
      if ((cur._rev || 0) !== (client._rev || 0)) throw new Conflict(cur);
      const next = { ...client, _rev: (cur._rev || 0) + 1 };
      s.clients = s.clients.map(x => x.id === client.id ? next : x);
      writeDemo(s);
      return next._rev;
    },
    async remove(id) { mutate(s => { s.clients = s.clients.filter(x => x.id !== id); }); },
    async setShare(id, token) {
      const expiresAt = token ? shareExpiry() : null;
      let rev = 0;
      mutate(s => { const c = s.clients.find(x => x.id === id); if (c) { c.shareToken = token; c.shareExpiresAt = expiresAt; c._rev = rev = (c._rev || 0) + 1; } });
      return { expiresAt, rev };
    },
  };
}

export function demoShared(token) {
  const s = readDemo();
  const client = s.clients.find(c => c.shareToken === token);
  return shareValid(client) ? { client: reportOnly(client), gestora: s.gestora } : null;
}

export function cloudStore(user) {
  return {
    kind: 'cloud',
    async load() {
      const [profile, rows] = await Promise.all([
        supabase.from('profiles').select('name').eq('id', user.id).maybeSingle(),
        supabase.from('clients').select(CLIENT_COLS).order('created_at'),
      ]);
      if (rows.error) throw rows.error;
      const gestora = profile.data?.name || user.user_metadata?.name || user.email.split('@')[0];
      return { gestora, clients: rows.data.map(fromRow) };
    },
    async setGestora(name) {
      const { error } = await supabase.from('profiles').upsert({ id: user.id, name });
      if (error) throw error;
    },
    async create(client) {
      const { data, error } = await supabase.from('clients').insert({ data: toData(client) }).select(CLIENT_COLS).single();
      if (error) throw error;
      return fromRow(data);
    },
    async save(client) {
      const { data, error } = await supabase.from('clients').update({ data: toData(client) })
        .eq('id', client.id).eq('rev', client._rev ?? 0).select('rev');
      if (error) throw error;
      if (data.length) return data[0].rev;
      const latest = await supabase.from('clients').select(CLIENT_COLS).eq('id', client.id).maybeSingle();
      if (latest.error) throw latest.error;
      if (!latest.data) throw new Error('cliente não encontrado');
      throw new Conflict(fromRow(latest.data));
    },
    async remove(id) {
      const { error } = await supabase.from('clients').delete().eq('id', id);
      if (error) throw error;
    },
    async setShare(id, token) {
      const { data, error } = await supabase.from('clients').update({ share_token: token }).eq('id', id).select('share_expires_at, rev').single();
      if (error) throw error;
      return { expiresAt: data?.share_expires_at || null, rev: data?.rev ?? 0 };
    },
  };
}

export async function cloudShared(token) {
  const { data, error } = await supabase.rpc('get_shared_report', { p_token: token });
  if (error) throw error;
  return data;
}

// ---------------------------------------------------------------------------
// Itens dos outros módulos (prospecção e quadro de conteúdos).
// Mesma ideia: na demo ficam no navegador, logado ficam na tabela `items`.
// kind: 'prospect' | 'card'

const itemsKey = kind => `in-auro-demo-${kind}-v1`;

export function readDemoItems(kind, seed) {
  try {
    const raw = localStorage.getItem(itemsKey(kind));
    if (raw) { const v = JSON.parse(raw); if (Array.isArray(v)) return v; }
  } catch (e) {}
  const s = seed ? seed() : [];
  try { localStorage.setItem(itemsKey(kind), JSON.stringify(s)); } catch (e) {}
  return s;
}
function writeDemoItems(kind, list) { try { localStorage.setItem(itemsKey(kind), JSON.stringify(list)); } catch (e) {} }

export function demoItems(kind, seed) {
  return {
    async list() { return readDemoItems(kind, seed).map(x => (x._rev == null ? { ...x, _rev: 0 } : x)); },
    async save(item) {
      const list = readDemoItems(kind, seed);
      const i = list.findIndex(x => x.id === item.id);
      if (i >= 0 && item._rev != null && (list[i]._rev || 0) !== item._rev) throw new Conflict(list[i]);
      const next = { ...item, _rev: i >= 0 ? (list[i]._rev || 0) + 1 : 0 };
      if (i >= 0) list[i] = next; else list.push(next);
      writeDemoItems(kind, list);
      return next._rev;
    },
    async remove(id) { writeDemoItems(kind, readDemoItems(kind, seed).filter(x => x.id !== id)); },
  };
}

export function cloudItems(kind) {
  return {
    async list() {
      const { data, error } = await supabase.from('items').select('id, data, rev').eq('kind', kind).order('created_at');
      if (error) throw error;
      return data.map(r => ({ ...r.data, id: r.id, _rev: r.rev ?? 0 }));
    },
    async save(item) {
      const { id, _rev, ...data } = item;
      const row = { kind, client_id: data.client || null, data };
      if (_rev == null) {
        // Item novo (ou que esta aba nunca leu do banco): cria, sem passar por cima de um que já exista.
        const ins = await supabase.from('items').insert({ id, ...row }).select('rev').single();
        if (!ins.error) return ins.data.rev;
        if (ins.error.code !== '23505') throw ins.error;
      } else {
        const up = await supabase.from('items').update(row).eq('id', id).eq('rev', _rev).select('rev');
        if (up.error) throw up.error;
        if (up.data.length) return up.data[0].rev;
      }
      const latest = await supabase.from('items').select('id, data, rev').eq('id', id).maybeSingle();
      if (latest.error) throw latest.error;
      if (!latest.data) throw new Error('Este item foi excluído em outra aba.');
      throw new Conflict({ ...latest.data.data, id: latest.data.id, _rev: latest.data.rev });
    },
    async remove(id) {
      const { error } = await supabase.from('items').delete().eq('id', id);
      if (error) throw error;
    },
  };
}

// Link do cliente: cards do quadro de aprovação daquele cliente
export function demoSharedCards(token) {
  const s = readDemo();
  const client = s.clients.find(c => c.shareToken === token);
  if (!shareValid(client)) return [];
  return readDemoItems('card').filter(c => c.client === client.id && c.col !== 'ideias').map(sharedCardView);
}
export function demoSharedAction(token, id, action, text) {
  const s = readDemo();
  const client = s.clients.find(c => c.shareToken === token);
  const list = readDemoItems('card');
  const c = list.find(x => x.id === id && shareValid(client) && x.client === client.id && x.col !== 'ideias');
  if (!c || !clientCanAct(c, action, text)) return null;
  applyClientAction(c, action, text);
  c._rev = (c._rev || 0) + 1;
  writeDemoItems('card', list);
  return sharedCardView(c);
}

/** O que o cliente vê de cada card (igual à função shared_card_view do banco). */
export const sharedCardView = c => ({
  id: c.id, title: c.title, format: c.format, date: c.date, col: c.col, line: c.line, slides: c.slides,
  copy: c.copy, link: c.link, sentAt: c.sentAt, comments: c.comments || [],
});

/** Aprovar e pedir ajuste só valem para o que está esperando o cliente; comentar vale sempre. */
export const clientCanAct = (c, action, text) =>
  action === 'aprovar' ? c.col === 'aprovacao'
    : action === 'ajuste' ? c.col === 'aprovacao' && !!(text || '').trim()
    : action === 'comentar' && !!(text || '').trim();
export async function cloudSharedCards(token) {
  const { data, error } = await supabase.rpc('get_shared_cards', { p_token: token });
  if (error) throw error;
  return data || [];
}
export async function cloudSharedAction(token, id, action, text) {
  const { data, error } = await supabase.rpc('shared_card_action', { p_token: token, p_id: id, p_action: action, p_text: text || '' });
  if (error) throw error;
  return data;
}

/** Mesma regra usada no navegador (demo) e no banco (função shared_card_action). */
export function applyClientAction(c, action, text) {
  const at = Date.now();
  c.history = c.history || [];
  c.comments = c.comments || [];
  if (action === 'aprovar') { c.col = 'aprovado'; c.history.push({ a: 'Aprovou', role: 'Cliente', at }); }
  if (action === 'ajuste') { c.col = 'ajustes'; c.comments.push({ about: 'Pedido de ajuste', text, role: 'Cliente', at }); c.history.push({ a: 'Pediu ajuste', note: text, role: 'Cliente', at }); }
  if (action === 'comentar') { c.comments.push({ about: 'Geral', text, role: 'Cliente', at }); c.history.push({ a: 'Comentou', note: text.slice(0, 80), role: 'Cliente', at }); }
  return c;
}
