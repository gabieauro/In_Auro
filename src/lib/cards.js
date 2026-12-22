// Ponte entre os cards (a lista única de conteúdos) e as telas do Kit (aba Produção e Calendário),
// que usam o vocabulário de status em português. Também faz a migração da antiga lista
// client.pipeline para cards, e o envio do conteúdo publicado para o relatório.
import { newId, uid } from './format';
import { COLS, dueAt, roundsOf, ymd } from './quadro';

export const STATUS_COL = {
  'Ideia': 'ideias', 'Em produção': 'producao', 'Em aprovação': 'aprovacao', 'Ajustes': 'ajustes',
  'Aprovado': 'aprovado', 'Agendado': 'agendado', 'Publicado': 'publicado',
};
export const COL_STATUS = Object.fromEntries(Object.entries(STATUS_COL).map(([s, c]) => [c, s]));
export const CONTENT_STATUS = COLS.map(([k]) => COL_STATUS[k]);

const PILLAR_LINE = { 'Relacionamento': 'Conexão', 'Oferta': 'Vendas' };
const FORMAT_CARD = { 'Foto': 'Post' };

const log = (c, a, note) => ({ ...c, history: [...(c.history || []), { a, note: note || '', role: 'Gestora', at: Date.now() }] });

/** Card -> item no formato que a aba Produção e o Calendário mostram. */
export function cardToContent(card) {
  const due = dueAt(card);
  const approved = [...(card.history || [])].reverse().find(h => h.a === 'Aprovou');
  return {
    id: card.id, client: card.client, title: card.title || '', date: card.date || '', format: card.format || 'Post',
    pillar: card.line || '', objective: card.objective || 'Alcance', status: COL_STATUS[card.col] || 'Ideia',
    caption: card.copy || '', link: card.link || '', approvalDue: due ? ymd(new Date(due)) : '',
    late: false, round: roundsOf(card),
    approvedBy: card.approvedBy || (approved?.role === 'Cliente' ? 'Cliente (pelo link)' : ''),
    approvedAt: card.approvedAt || (approved ? ymd(new Date(approved.at)) : ''),
  };
}

/** Aplica o que a gestora editou na aba Produção sobre o card (novo ou existente). */
export function contentToCard(content, prev, clientId) {
  const base = prev || {
    id: newId(), client: clientId, title: '', format: 'Post', date: ymd(new Date()), col: 'ideias', line: '',
    slides: '', copy: '', link: '', comments: [], history: [],
  };
  const col = STATUS_COL[content.status] || base.col;
  let next = {
    ...base, title: content.title, date: content.date, format: content.format, line: content.pillar,
    objective: content.objective, copy: content.caption, link: content.link,
    approvedBy: content.approvedBy || '', approvedAt: content.approvedAt || '', col, updatedAt: Date.now(),
  };
  if (col === 'aprovacao' && base.col !== 'aprovacao') next.sentAt = Date.now();
  next = log(next, prev ? (col !== base.col ? 'Moveu para ' + content.status : 'Editou o card') : 'Criou o card');
  return next;
}

/** Move um card de etapa, com as mesmas regras do quadro. */
export function moveCard(card, col) {
  if (!card || card.col === col) return card;
  return log({ ...card, col, sentAt: col === 'aprovacao' ? Date.now() : card.sentAt, updatedAt: Date.now() }, 'Moveu para ' + (COL_STATUS[col] || col));
}

/** Converte um item da antiga lista client.pipeline em card (migração, uma vez só). */
export function pipelineToCard(clientId, p) {
  const col = STATUS_COL[p.status] || 'ideias';
  const at = Date.now();
  const notes = String(p.clientNotes || '').trim();
  return {
    id: newId(), fromPipeline: p.id, client: clientId, title: p.title || 'Sem título', format: FORMAT_CARD[p.format] || p.format || 'Post',
    date: p.date || '', col, line: PILLAR_LINE[p.pillar] || p.pillar || '', objective: p.objective || '',
    slides: '', copy: p.caption || '', link: p.link || '', roundBase: p.round || 0,
    approvedBy: p.approvedBy || '', approvedAt: p.approvedAt || '',
    sentAt: col === 'aprovacao' ? (p.approvalDue ? new Date(p.approvalDue + 'T23:59:00').getTime() - 48 * 3600e3 : at) : undefined,
    comments: notes ? [{ about: 'Geral', text: notes, role: 'Cliente', at }] : [],
    history: [{ a: 'Veio da aba Produção', role: 'Gestora', at }],
    updatedAt: at,
  };
}

// Formatos que viram post no relatório (aba Conteúdos).
const REPORT_FORMAT = { 'Reels': 'Reels', 'Carrossel': 'Carrossel', 'Post': 'Foto', 'Preguiçoso': 'Foto' };

/** Ao publicar, o card entra nos posts do relatório do cliente (uma vez só). */
export function addPublishedPost(client, card) {
  const format = REPORT_FORMAT[card.format];
  if (!format || card.col !== 'publicado') return;
  client.posts = client.posts || [];
  if (client.posts.some(p => p.cardId === card.id || (card.fromPipeline && p.pipelineId === card.fromPipeline))) return;
  client.posts.push({
    id: uid(), cardId: card.id, date: card.date || ymd(new Date()), title: card.title, format,
    classification: card.objective || 'Alcance', reach: null, notes: '',
  });
}
