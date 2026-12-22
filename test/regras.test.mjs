// Testes das regras do painel que não dependem de tela. Rode com: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { merge3, mergeCard } from '../src/lib/merge.js';
import { cardToContent, contentToCard, moveCard, pipelineToCard, addPublishedPost } from '../src/lib/cards.js';
import { isLate, H48 } from '../src/lib/quadro.js';
import { safeHref } from '../src/lib/format.js';
import { profissoesDe, promptConteudo } from '../src/lib/gerador.js';
import { optOut, msgs, calc, insights, OPT_OUT } from '../src/lib/prospeccao.js';
import { clientCanAct, sharedCardView, applyClientAction } from '../src/lib/store.js';
import { traduzErro } from '../src/lib/erros.js';

test('edição da gestora não apaga a aprovação do cliente', () => {
  const base = { id: 'c1', title: 'A', col: 'aprovacao', history: [{ a: 'Criou', at: 1 }] };
  const cliente = applyClientAction(structuredClone(base), 'aprovar');
  const gestora = { ...base, title: 'A revisado', history: [...base.history, { a: 'Editou', at: 9 }] };
  const r = mergeCard(base, gestora, cliente);
  assert.equal(r.title, 'A revisado');
  assert.equal(r.col, 'aprovado');
  assert.deepEqual(r.history.map(h => h.a), ['Criou', 'Aprovou', 'Editou']);
});

test('duas abas editando campos diferentes do mesmo cliente', () => {
  const base = { commercial: { contact: '', approver: '' }, posts: [{ id: 'p1', reach: 1 }, { id: 'p2', reach: 2 }] };
  const aba1 = { ...base, commercial: { ...base.commercial, contact: 'Ana' }, posts: [{ id: 'p1', reach: 10 }, base.posts[1]] };
  const aba2 = { ...base, commercial: { ...base.commercial, approver: 'Bia' }, posts: [base.posts[0]] };
  const r = merge3(base, aba2, aba1);
  assert.deepEqual(r.commercial, { contact: 'Ana', approver: 'Bia' });
  assert.deepEqual(r.posts, [{ id: 'p1', reach: 10 }]);
});

test('regra única de atraso: 48 horas desde o envio', () => {
  const now = Date.now();
  assert.equal(isLate({ col: 'aprovacao', sentAt: now - H48 - 1000 }, now), true);
  assert.equal(isLate({ col: 'aprovacao', sentAt: now - H48 + 60000 }, now), false);
  assert.equal(isLate({ col: 'ajustes', sentAt: now - 10 * H48 }, now), false);
});

test('Produção e Aprovação usam o mesmo card', () => {
  const novo = contentToCard({ title: 'Pauta', status: 'Em aprovação', date: '2026-12-30', format: 'Reels', pillar: 'Educativo', caption: 'x', link: '' }, null, 'cli');
  assert.equal(novo.col, 'aprovacao');
  assert.ok(novo.sentAt);
  const visto = cardToContent(novo);
  assert.equal(visto.status, 'Em aprovação');
  assert.ok(visto.approvalDue);
  const publicado = moveCard(novo, 'publicado');
  const cliente = { posts: [] };
  addPublishedPost(cliente, publicado);
  addPublishedPost(cliente, publicado);
  assert.equal(cliente.posts.length, 1);
  const migrado = pipelineToCard('cli', { id: 'p9', title: 'Antiga', status: 'Ajustes', pillar: 'Oferta', format: 'Foto', clientNotes: 'trocar' });
  assert.equal(migrado.col, 'ajustes');
  assert.equal(migrado.line, 'Vendas');
  assert.equal(migrado.format, 'Post');
  assert.equal(migrado.fromPipeline, 'p9');
});

test('cliente só aprova o que está esperando e não vê o histórico', () => {
  assert.equal(clientCanAct({ col: 'publicado' }, 'aprovar'), false);
  assert.equal(clientCanAct({ col: 'aprovacao' }, 'aprovar'), true);
  assert.equal(clientCanAct({ col: 'aprovacao' }, 'ajuste', ''), false);
  assert.equal('history' in sharedCardView({ id: 1, history: [1] }), false);
});

test('links da arte só abrem se forem http(s)', () => {
  assert.equal(safeHref('javascript:alert(1)'), null);
  assert.equal(safeHref(' JaVaScRiPt:alert(1)'), null);
  assert.equal(safeHref('data:text/html,x'), null);
  assert.equal(safeHref('https://canva.com/x'), 'https://canva.com/x');
});

test('regras das profissões entram no pedido ao gerador', () => {
  assert.deepEqual(profissoesDe('Advogada de família').map(p => p.key), ['advocacia']);
  assert.deepEqual(profissoesDe('Clínica de estética'), []);
  const t = promptConteudo({ pos: { resumo: 'r' }, funil: 'fundo', formato: 'Reels', tema: 't', line: '', recent: [], nicho: 'Médica dermatologista' });
  assert.match(t, /CFM 2\.336\/2023/);
  assert.match(t, /CRM/);
});

test('prospecção: mensagens com saída e pedido de não receber apaga o contato', () => {
  const p = { handle: 'x', nome: 'X', reels: [], checks: {}, contatoWa: '11999', contatoEmail: 'a@b', msg: { whats: 'oi' } };
  const m = calc(p);
  const out = msgs(p, m, insights(p, m), { nome: 'Gabi' }, 'consultivo');
  assert.match(out.whats, /não quero/);
  assert.match(out.email, /não quero receber/);
  const o = optOut(p);
  assert.equal(o.status, OPT_OUT);
  assert.equal(o.contatoWa, '');
  assert.equal(o.contatoEmail, '');
  assert.deepEqual(o.msg, {});
});

test('erros em português', () => {
  assert.equal(traduzErro({ message: 'Invalid login credentials' }), 'E-mail ou senha incorretos.');
  assert.match(traduzErro({ message: 'Você chegou ao limite de clientes do plano Solo (5 clientes).' }), /limite de clientes/);
  assert.equal(traduzErro({ message: 'Failed to fetch' }), 'Sem conexão com o servidor. Confira a internet e tente de novo.');
});
