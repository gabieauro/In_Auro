// Gestão de clientes (Etapa 1 do Kit da Gestora): dados comerciais, status,
// produção de conteúdos, demandas e histórico. Tudo fica dentro dos dados do
// cliente, ao lado do Marco Zero e dos meses.
import { todayISO, uid } from './format';
import { LINES, isLate } from './quadro';

export const STATUS = ['Proposta enviada', 'Onboarding', 'Ativo', 'Em atenção', 'Pausado', 'Encerrado'];
export const STATUS_TONE = {
  'Proposta enviada': 'bg-slate-100 text-slate-600 ring-slate-200',
  'Onboarding': 'bg-sky-50 text-sky-700 ring-sky-200',
  'Ativo': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'Em atenção': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Pausado': 'bg-slate-100 text-slate-500 ring-slate-200',
  'Encerrado': 'bg-slate-100 text-slate-400 ring-slate-200',
};

export const HEALTH = ['Saudável', 'Atenção', 'Risco'];
export const HEALTH_DOT = { 'Saudável': 'bg-emerald-500', 'Atenção': 'bg-amber-400', 'Risco': 'bg-rose-500' };

export const PLANOS = ['Essencial', 'Profissional', 'Completo', 'Personalizado'];
export const PAGAMENTOS = ['Pix', 'Boleto', 'Cartão', 'Transferência'];
export const FIDELIDADES = ['Sem fidelidade', '3 meses', '6 meses', '12 meses'];

// Produção de conteúdos
export { CONTENT_STATUS } from './cards';
export const CONTENT_STATUS_TONE = {
  'Ideia': 'bg-slate-100 text-slate-600',
  'Em produção': 'bg-sky-50 text-sky-700',
  'Em aprovação': 'bg-amber-50 text-amber-700',
  'Ajustes': 'bg-rose-50 text-rose-700',
  'Aprovado': 'bg-emerald-50 text-emerald-700',
  'Agendado': 'bg-indigo-50 text-indigo-700',
  'Publicado': 'bg-slate-800 text-white',
};
// Mesmos formatos e linhas editoriais do quadro de Aprovação (lista única de conteúdos).
export { FORMATS as CONTENT_FORMATS } from './quadro';
export const PILARES = LINES.map(l => l.n);
export const lineDot = n => LINES.find(l => l.n === n)?.c || '#cbd5e1';

// Demandas
export const DEMAND_TYPES = ['Conteúdo extra', 'Ajuste', 'Arte avulsa', 'Campanha', 'Suporte', 'Dúvida'];
export const PRIORIDADES = ['Urgente', 'Alta', 'Média', 'Baixa'];
export const PRIORIDADE_TONE = {
  'Urgente': 'bg-rose-50 text-rose-700 ring-rose-200', 'Alta': 'bg-orange-50 text-orange-700 ring-orange-200',
  'Média': 'bg-amber-50 text-amber-700 ring-amber-200', 'Baixa': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};
export const DEMAND_STATUS = ['Recebida', 'Em execução', 'Aguardando cliente', 'Concluída', 'Recusada'];
export const CANAIS = ['WhatsApp', 'E-mail', 'Reunião', 'Ligação'];

// Histórico
export const HISTORY_TYPES = ['Conversa', 'Pedido', 'Decisão', 'Reclamação', 'Elogio', 'Alinhamento', 'Financeiro'];
export const HISTORY_TONE = {
  'Conversa': 'bg-slate-100 text-slate-600', 'Pedido': 'bg-sky-50 text-sky-700', 'Decisão': 'bg-indigo-50 text-indigo-700',
  'Reclamação': 'bg-rose-50 text-rose-700', 'Elogio': 'bg-emerald-50 text-emerald-700', 'Alinhamento': 'bg-amber-50 text-amber-700',
  'Financeiro': 'bg-slate-100 text-slate-700',
};

export const emptyCommercial = () => ({
  plan: '', scope: '', value: null, dueDay: null, payment: '', start: '', end: '', loyalty: '', noticeDays: 30,
  contact: '', approver: '', whatsapp: '', email: '',
});

/** Completa os campos de gestão que clientes antigos ainda não têm. */
export function normalizeClient(c) {
  return {
    ...c,
    status: c.status || 'Ativo',
    health: c.health || 'Saudável',
    commercial: { ...emptyCommercial(), ...(c.commercial || {}) },
    pipeline: c.pipeline || [],
    demands: c.demands || [],
    history: c.history || [],
  };
}

/** Só o que o cliente vê no link do relatório. Nada de valores, demandas ou conversas. */
export const REPORT_KEYS = ['id', 'name', 'niche', 'handle', 'photo', 'tone', 'sample', 'marcoZero', 'months', 'posts'];
export const reportOnly = c => Object.fromEntries(REPORT_KEYS.filter(k => k in c).map(k => [k, c[k]]));

export const daysBetween = (fromISO, toISO) => Math.round((new Date(toISO + 'T12:00:00') - new Date(fromISO + 'T12:00:00')) / 86400000);
export const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export const isOpenDemand = d => d.status !== 'Concluída' && d.status !== 'Recusada';
export const lastContact = c => (c.history || []).reduce((max, h) => (h.date > max ? h.date : max), '');

/** Os alertas da ficha, na ordem de urgência (como a fórmula "Alerta" do kit).
 *  `cards` são os cards de conteúdo (todos ou só deste cliente). */
export function clientAlerts(c, cards = [], today = todayISO()) {
  const out = [];
  if (c.status === 'Encerrado' || c.status === 'Proposta enviada') return out;
  const end = c.commercial?.end;
  if (end) {
    const left = daysBetween(today, end);
    if (left < 0) out.push({ key: 'vencido', tone: 'rose', text: `Contrato venceu há ${-left} dia${left === -1 ? '' : 's'}` });
    else if (left <= 30) out.push({ key: 'renova', tone: 'amber', text: left === 0 ? 'Contrato termina hoje' : `Renovação em ${left} dia${left === 1 ? '' : 's'}` });
  }
  const mine = (cards || []).filter(k => k.client === c.id);
  const late = mine.filter(k => isLate(k)).length;
  const waiting = mine.filter(k => k.col === 'aprovacao').length;
  if (late) out.push({ key: 'aprovacao-atrasada', tone: 'rose', text: `${late} aprovação${late > 1 ? 'ões' : ''} atrasada${late > 1 ? 's' : ''}` });
  else if (waiting) out.push({ key: 'aprovacao', tone: 'amber', text: `${waiting} conteúdo${waiting > 1 ? 's' : ''} aguardando aprovação` });
  const open = c.demands.filter(isOpenDemand);
  const urgent = open.filter(d => d.priority === 'Urgente').length;
  const overdue = open.filter(d => d.due && d.due < today).length;
  if (urgent) out.push({ key: 'urgente', tone: 'rose', text: `${urgent} demanda${urgent > 1 ? 's' : ''} urgente${urgent > 1 ? 's' : ''}` });
  if (overdue) out.push({ key: 'atrasada', tone: 'rose', text: `${overdue} demanda${overdue > 1 ? 's' : ''} com prazo vencido` });
  else if (open.length > 5) out.push({ key: 'muitas', tone: 'amber', text: `${open.length} demandas abertas` });
  if (c.status === 'Ativo' || c.status === 'Em atenção') {
    const lc = lastContact(c);
    const since = lc ? daysBetween(lc, today) : null;
    if (since == null) out.push({ key: 'contato', tone: 'amber', text: 'Nenhuma conversa registrada' });
    else if (since > 10) out.push({ key: 'contato', tone: 'amber', text: `Sem contato registrado há ${since} dias` });
  }
  return out;
}

// Pauta nova na aba Produção (vira um card ao salvar).
export const newContent = (over = {}) => ({
  id: '', title: '', date: todayISO(), format: 'Reels', pillar: 'Autoridade', objective: 'Alcance', status: 'Ideia',
  caption: '', link: '', approvalDue: '', round: 0, approvedBy: '', approvedAt: '', ...over,
});

export const newDemand = (over = {}) => ({
  id: uid(), title: '', type: 'Conteúdo extra', priority: 'Média', status: 'Recebida', channel: 'WhatsApp',
  receivedAt: todayISO(), due: '', inScope: true, extraValue: null, notes: '', ...over,
});

export const newHistory = (over = {}) => ({
  id: uid(), date: todayISO(), subject: '', type: 'Conversa', channel: 'WhatsApp', summary: '', decision: '', ...over,
});

// Dados de exemplo da demonstração, com datas em torno de hoje para o calendário ter o que mostrar.
export function sampleGestao(key, today = todayISO()) {
  const d = n => addDays(today, n);
  if (key === 'carlos') return {
    status: 'Ativo', health: 'Saudável',
    commercial: { ...emptyCommercial(), plan: 'Profissional', scope: '12 posts + 4 reels + stories 5x/semana', value: 2400, dueDay: 5, payment: 'Pix', start: '2026-07-01', end: d(21), loyalty: '6 meses', contact: 'Dr. Carlos Cezar', approver: 'Renata (secretária)', whatsapp: '(11) 99999-0000', email: 'contato@exemplo.com' },
    demands: [
      newDemand({ title: 'Post sobre o recesso de fim de ano', type: 'Conteúdo extra', priority: 'Alta', status: 'Em execução', receivedAt: d(-2), due: d(2) }),
      newDemand({ title: 'Trocar foto de perfil', type: 'Suporte', priority: 'Baixa', status: 'Aguardando cliente', receivedAt: d(-6), notes: 'Aguardando a foto nova do ensaio.' }),
      newDemand({ title: 'Arte para o site do escritório', type: 'Arte avulsa', priority: 'Média', status: 'Recebida', receivedAt: d(-1), inScope: false, extraValue: 180 }),
    ],
    history: [
      newHistory({ date: d(-4), subject: 'Planejamento de janeiro', type: 'Decisão', channel: 'Reunião', summary: 'Janeiro com foco em rescisão e férias, dois temas que mais geram contato.', decision: 'Série "Direito em 30 segundos" continua às terças.' }),
      newHistory({ date: d(-9), subject: 'Elogio ao Reels da gestante', type: 'Elogio', summary: 'Cliente contou que 3 pessoas chegaram ao escritório citando o vídeo.' }),
    ],
  };
  if (key === 'mariana') return {
    status: 'Em atenção', health: 'Atenção',
    commercial: { ...emptyCommercial(), plan: 'Essencial', scope: '8 posts + 2 reels + stories 3x/semana', value: 1500, dueDay: 10, payment: 'Boleto', start: '2026-08-01', end: '2027-02-01', loyalty: '6 meses', contact: 'Dra. Mariana Lopes', approver: 'Dra. Mariana Lopes' },
    demands: [
      newDemand({ title: 'Campanha de limpeza de pele em janeiro', type: 'Campanha', priority: 'Urgente', status: 'Recebida', receivedAt: d(-1), due: d(1) }),
    ],
    history: [
      newHistory({ date: d(-14), subject: 'Aprovações atrasando', type: 'Alinhamento', channel: 'Ligação', summary: 'Agenda cheia de consultas. Combinamos aprovação em lote às sextas.', decision: 'Envio de conteúdos às quintas, aprovação até sexta 18h.' }),
    ],
  };
  if (key === 'aurora') return {
    status: 'Onboarding', health: 'Saudável',
    commercial: { ...emptyCommercial(), plan: 'Completo', scope: '16 posts + 8 reels + stories diários', value: 3200, dueDay: 1, payment: 'Pix', start: d(-5), end: addDays(d(-5), 365), loyalty: '12 meses', contact: 'Helena (sócia)', approver: 'Helena (sócia)' },
    demands: [],
    history: [
      newHistory({ date: d(-3), subject: 'Reunião de kickoff', type: 'Alinhamento', channel: 'Reunião', summary: 'Objetivo: vender mais pelo direct. Produto foco: linha de mesa posta.', decision: 'Primeiro calendário até sexta.' }),
    ],
  };
  return {};
}

