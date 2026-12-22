// Quadro de aprovação de conteúdos: colunas, formatos, linhas editoriais e exemplos.
import { uid } from './format';

// Uma lista só de conteúdos: o quadro de Aprovação, a aba Produção do cliente e o
// Calendário mostram os mesmos cards (tabela items, kind 'card').
export const COLS = [
  ['ideias', 'Ideias'], ['producao', 'Em produção'], ['aprovacao', 'Para aprovação'],
  ['ajustes', 'Ajustes pedidos'], ['aprovado', 'Aprovado'], ['agendado', 'Agendado'], ['publicado', 'Publicado'],
];
export const colName = k => (COLS.find(c => c[0] === k) || [k, k])[1];
export const FORMATS = ['Reels', 'Carrossel', 'Post', 'Preguiçoso', 'Stories', 'Vídeo'];
export const LINES = [
  { n: 'Educativo', c: '#7FB3D5' }, { n: 'Autoridade', c: '#9BC59D' }, { n: 'Prova social', c: '#5FB3A1' },
  { n: 'Bastidores', c: '#E0457B' }, { n: 'Conexão', c: '#C9A0DC' }, { n: 'Vendas', c: '#E9B949' },
];
export const lineColor = n => (LINES.find(l => l.n === n) || { c: '#cbd5e1' }).c;
// Regra única de atraso: o cliente tem 48 horas, contadas do envio para aprovação.
export const H48 = 48 * 3600e3;
export const isLate = (c, now = Date.now()) => c.col === 'aprovacao' && !!c.sentAt && now - c.sentAt > H48;
export const dueAt = c => (c.col === 'aprovacao' && c.sentAt ? c.sentAt + H48 : null);
/** Rodadas de ajuste: cada pedido de ajuste do cliente conta uma (mais as anteriores à união). */
export const roundsOf = c => (c.roundBase || 0) + (c.history || []).filter(h => h.a === 'Pediu ajuste').length;

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const pad2 = n => String(n).padStart(2, '0');
export const ymd = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
export const pdate = s => { const [y, m, d] = String(s || '').split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
export const fdate = s => { const d = pdate(s); return d ? d.getDate() + ' ' + MES[d.getMonth()] : 'Sem data'; };
export const ftime = t => { const d = new Date(t); return d.getDate() + ' ' + MES[d.getMonth()] + ', ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };

/** Slides do card: cada linha de `slides` vira um slide de texto. */
export const slidesOf = c => String(c.slides || '').split('\n').map(s => s.trim()).filter(Boolean);
export const SLIDE_BG = ['#F6E7A1', '#EED4DC'];

export function sampleCards() {
  const d = o => { const x = new Date(); x.setDate(x.getDate() + o); return ymd(x); };
  const now = Date.now(), h = 3600e3;
  const mk = (client, title, format, o, col, line, slides, copy, extra) => ({
    id: 'ex-' + uid(), sample: true, client, title, format, date: d(o), col, line, slides: slides.join('\n'), copy, link: '',
    comments: [], history: [{ a: 'Criou o card', role: 'Gestora', at: now - 96 * h }], ...extra,
  });
  return [
    mk('carlos', 'Fui demitida grávida: o que fazer?', 'Reels', 2, 'aprovacao', 'Educativo', ['Fui demitida grávida. E agora?'],
      'GANCHO\nVocê foi demitida grávida? Para tudo e escuta isso.\n\nROTEIRO\nA lei garante estabilidade desde a confirmação da gravidez até 5 meses depois do parto...\n\nCTA\nSalva e manda para uma amiga que precisa saber disso.', { sentAt: now - 60 * h }),
    mk('carlos', '5 verbas que a empresa esquece de pagar', 'Carrossel', 4, 'aprovacao', 'Autoridade', ['5 verbas que a empresa esquece', '1. Férias proporcionais', '2. 13º proporcional', '3. Multa do FGTS', 'Salva para conferir na rescisão'],
      'Sua rescisão pode estar incompleta. Confira item por item.', { sentAt: now - 5 * h }),
    mk('carlos', 'Bastidores: a primeira consulta', 'Stories', 6, 'ajustes', 'Bastidores', ['Como funciona a primeira consulta', 'Toque no link'],
      'Sequência de 2 stories com figurinha de link.', { comments: [{ about: 'Geral', text: 'Pode trocar a foto do escritório por uma mais recente?', role: 'Cliente', at: now - 20 * h }] }),
    mk('carlos', 'Horas extras no home office', 'Reels', 9, 'producao', 'Educativo', ['Horas extras no home office'], 'Roteiro em produção.'),
    mk('carlos', 'Ideia: assédio moral, parte 2', 'Carrossel', 14, 'ideias', 'Conexão', [], 'Muitos pediram parte 2 nos comentários.'),
    mk('mariana', 'Protetor solar: quanto passar no rosto', 'Reels', 1, 'aprovacao', 'Educativo', ['A regra dos dois dedos'], 'Demonstração com a regra dos dois dedos.', { sentAt: now - 30 * h }),
    mk('mariana', 'Melasma tem cura?', 'Carrossel', 5, 'aprovado', 'Autoridade', ['Melasma tem cura?', 'Mito: só aparece no verão', 'Verdade: tem controle'], 'Mitos e verdades sobre melasma.',
      { history: [{ a: 'Criou o card', role: 'Gestora', at: now - 96 * h }, { a: 'Aprovou', role: 'Cliente', at: now - 3 * h }] }),
    mk('mariana', 'Pele oleosa: frase do dia', 'Preguiçoso', 3, 'agendado', 'Conexão', ['Pele oleosa também precisa de hidratante.'], 'Arte só com frase.'),
    mk('carlos', 'Direito em 30 segundos: aviso prévio', 'Reels', 1, 'agendado', 'Autoridade', ['Aviso prévio em 30 segundos'], 'Série das terças.',
      { objective: 'Alcance', approvedBy: 'Renata', history: [{ a: 'Criou o card', role: 'Gestora', at: now - 120 * h }, { a: 'Aprovou', role: 'Cliente', at: now - 72 * h }] }),
    mk('carlos', 'Como funciona um processo trabalhista, passo a passo', 'Carrossel', 12, 'ideias', 'Educativo', [], 'Do primeiro atendimento à sentença, sem prometer resultado.'),
    mk('mariana', 'Rotina noturna da Dra. Mariana', 'Reels', 10, 'ideias', 'Bastidores', [], 'Gravar no consultório.'),
    mk('aurora', 'Mesa posta de Ano Novo', 'Reels', 4, 'producao', 'Vendas', ['Mesa posta de Ano Novo'], 'Linha de mesa posta, foco em venda pelo direct.', { objective: 'Conversão' }),
    mk('aurora', 'Antes e depois: varanda gourmet', 'Carrossel', 7, 'ideias', 'Prova social', [], 'Fotos do projeto da cliente (com autorização).', { objective: 'Engajamento' }),
  ];
}
