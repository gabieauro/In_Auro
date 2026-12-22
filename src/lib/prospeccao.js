// Análise de perfis para prospecção: números dos Reels → diagnóstico → mensagem pronta.

// Quem pede para não receber mensagens fica com este status: o contato é apagado e o perfil
// fica só como lembrete para não chamar de novo (LGPD, art. 18: oposição ao tratamento).
export const OPT_OUT = 'Pediu para não receber';
export const STATUS = ['A abordar', 'Mensagem enviada', 'Respondeu', 'Reunião marcada', 'Fechou', 'Sem interesse', OPT_OUT];

/** Aplica o pedido de "não quero receber": tira WhatsApp, e-mail e mensagens salvas. */
export const optOut = p => ({ ...p, status: OPT_OUT, contatoWa: '', contatoEmail: '', msg: {}, optOutAt: new Date().toISOString().slice(0, 10) });
export const sameHandle = (a, b) => String(a || '').replace(/^@/, '').trim().toLowerCase() === String(b || '').replace(/^@/, '').trim().toLowerCase();

const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const f0 = n => Math.round(n).toLocaleString('pt-BR');
const f1 = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
export const pct = n => (n * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export const br = s => s ? pd(s).toLocaleDateString('pt-BR') : '—';
const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export { f0, f1 };

export function calc(p) {
  const r = (p.reels || []).filter(x => x.data && x.plays > 0).sort((a, b) => pd(b.data) - pd(a.data));
  const seg = +p.seguidores || 1, n = r.length;
  const P = avg(r.map(x => +x.plays)), L = avg(r.map(x => +x.likes)), C = avg(r.map(x => +x.coms));
  const curt = r.filter(x => +x.dur <= 60), lon = r.filter(x => +x.dur > 60);
  const pc = avg(curt.map(x => +x.plays)), pl = avg(lon.map(x => +x.plays));
  const span = n > 1 ? (pd(r[0].data) - pd(r[n - 1].data)) / 864e5 : 0;
  const temas = {};
  r.forEach(x => { const t = (x.tema || '').trim(); if (t) (temas[t] = temas[t] || []).push(+x.plays); });
  const tl = Object.entries(temas).map(([t, v]) => ({ t, m: avg(v), q: v.length })).sort((a, b) => b.m - a.m);
  return {
    r, n, P, L, C, engF: (L + C) / seg, alc: P / seg, freq: span > 0 ? n / (span / 30.4) : 0,
    dias: n ? Math.round((today() - pd(r[0].data)) / 864e5) : null, ult: n ? r[0].data : null, curt, lon, pc, pl, tl,
  };
}

export function insights(p, m) {
  const o = [];
  const tt = m.tl.find(x => x.q >= 2), lc = s => /\b[A-ZÀ-Ú]{2,}\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
  const resto = tt ? avg(m.r.filter(x => (x.tema || '').trim() !== tt.t).map(x => +x.plays)) : 0;
  if (tt && m.tl.length > 1 && tt.m > resto * 1.15) o.push({ k: 'forte', t: 'Tema que mais rende: ' + lc(tt.t), d: 'Média de ' + f0(tt.m) + ' visualizações, contra ' + f0(resto) + ' dos demais vídeos.', f: 'os vídeos sobre ' + lc(tt.t) + ' foram os que mais rodaram (média de ' + f0(tt.m) + ' visualizações, contra ' + f0(resto) + ' dos demais)' });
  const pub = m.r.filter(x => x.publi), npub = avg(m.r.filter(x => !x.publi).map(x => +x.plays));
  if (pub.length && npub) {
    const b = pub.slice().sort((a, c) => c.plays - a.plays)[0], x = b.plays / npub;
    if (x >= 1.5) o.push({ k: 'forte', t: 'Publi que performa: ' + lc(b.tema || 'publi'), d: f0(b.plays) + ' visualizações, ' + f1(x) + ' vezes a média dos vídeos sem publi (' + f0(npub) + ').', f: 'a ' + lc(b.tema || 'publi') + ' teve ' + f0(b.plays) + ' visualizações, ' + f1(x) + ' vezes a média dos seus outros vídeos' });
  }
  if (m.curt.length >= 2 && m.lon.length >= 2) {
    const d = m.pc / m.pl - 1;
    if (d >= 0.2) o.push({ k: 'oport', t: 'Vídeos curtos rendem ' + f0(d * 100) + '% mais', d: 'Até 60s: média de ' + f0(m.pc) + ' visualizações (' + m.curt.length + ' vídeos). Acima de 60s: ' + f0(m.pl) + ' (' + m.lon.length + ' vídeos).', f: 'seus Reels de até 1 minuto têm em média ' + f0(m.pc) + ' visualizações, contra ' + f0(m.pl) + ' dos mais longos, cerca de ' + f0(d * 100) + '% a mais' });
    else if (d <= -0.2) o.push({ k: 'forte', t: 'Vídeos longos seguram bem', d: 'Acima de 60s: média de ' + f0(m.pl) + ' visualizações, contra ' + f0(m.pc) + ' dos curtos.', f: 'seus vídeos mais longos rendem mais que os curtos, o que mostra uma audiência que gosta de aprofundamento' });
  }
  if (m.dias != null && m.dias > 30) o.push({ k: 'oport', t: 'Sem Reels há ' + m.dias + ' dias', d: 'O último foi em ' + br(m.ult) + '. Antes disso a frequência era de ' + f1(m.freq) + ' Reels por mês.', f: 'o último Reel é de ' + br(m.ult) + ', então dá para retomar aproveitando o que já funcionou' });
  else if (m.freq >= 4) o.push({ k: 'forte', t: 'Constância boa: ' + f1(m.freq) + ' Reels por mês', d: 'Último Reel há ' + m.dias + ' dias. A base de rotina já existe.', f: 'você mantém uma constância ótima, cerca de ' + f1(m.freq) + ' Reels por mês' });
  else if (m.freq && m.freq < 4) o.push({ k: 'oport', t: 'Frequência baixa: ' + f1(m.freq) + ' Reels por mês', d: 'Uma constância de 1 a 2 vídeos por semana costuma dar mais alcance.', f: 'a frequência está em torno de ' + f1(m.freq) + ' Reels por mês' });
  if (m.engF >= 0.03) o.push({ k: 'forte', t: 'Base engajada', d: 'Engajamento de ' + pct(m.engF) + ' sobre os seguidores.', f: 'a base de seguidores é bem engajada (' + pct(m.engF) + ')' });
  const c = p.checks || {};
  if (!c.cta) o.push({ k: 'oport', t: 'Bio sem chamada para ação', d: 'A bio diz o que faz, mas não diz o próximo passo (agendar, chamar no WhatsApp).', f: 'a bio não leva a pessoa a um próximo passo, como chamar no WhatsApp' });
  if (m.n && m.C < 5 && m.C / Math.max(m.L, 1) < 0.1) o.push({ k: 'oport', t: 'Pouca conversa nos comentários', d: 'Média de ' + f1(m.C) + ' comentário por Reel para ' + f1(m.L) + ' curtidas. Falta uma pergunta ou chamada no fim do vídeo.', f: 'os vídeos recebem curtidas, mas pouca conversa nos comentários (média de ' + f1(m.C) + ' por Reel)' });
  if (c.whats === false) o.push({ k: 'oport', t: 'Sem link direto para WhatsApp', d: 'Quem chega pelo conteúdo precisa de um caminho de um clique.', f: '' });
  if (c.foto) o.push({ k: 'forte', t: 'Foto profissional', d: 'Passa autoridade logo de cara.', f: '' });
  if (c.destaques === false) o.push({ k: 'oport', t: 'Destaques a organizar', d: regra(p)?.lei ? 'Destaques com áreas de atuação, dúvidas frequentes e como funciona o atendimento ajudam a converter (sem depoimentos, pelas regras da profissão).' : 'Destaques com áreas de atuação, como funciona e depoimentos ajudam a converter.', f: '' });
  return o;
}

export function regra(p) {
  const t = (p.nicho || '') + ' ' + (p.publico || '') + ' ' + (p.bio || '');
  if (/advoc|advog|jur[ií]d|direito/i.test(t)) return { lei: 'Provimento 205 da OAB', ganho: 'mais alcance e mais autoridade para o seu nome', nota: 'Advocacia: a mensagem não promete resultado nem fala em captação de clientes de forma direta, para respeitar o Provimento 205/2021 da OAB.' };
  if (/psic[oó]|CRP/i.test(t)) return { lei: 'Código de Ética do Psicólogo', ganho: 'mais alcance e mais gente conhecendo o seu trabalho', nota: 'Psicologia: a mensagem não promete resultado nem usa sensacionalismo, em linha com o Código de Ética Profissional do Psicólogo (CFP).' };
  if (/criador|influenc|parceria|publi/i.test(t)) return { lei: '', ganho: 'mais parcerias e mais bem pagas, com relatório de resultado para cada marca', ig: 'organizar suas parcerias e valorizar cada publi', resumo: 'você já tem audiência e resultado comprovado em publi; com mídia kit e tabela de preços dá para fechar', oferta: 'posso te enviar um modelo de mídia kit montado com os seus números, sem compromisso', nota: 'Criador de conteúdo: o argumento não é alcance (já tem), é profissionalizar as parcerias com mídia kit, preço por entrega e relatório para a marca.' };
  return null;
}

export function msgs(p, m, ins, me, tom) {
  const nome = me.nome || '(seu nome)', emp = me.emp ? ', da ' + me.emp : '';
  const cham = p.chamar || String(p.nome || '').split(' ')[0];
  const fr = ins.filter(i => i.f); const pos = fr.filter(i => i.k === 'forte'), neg = fr.filter(i => i.k === 'oport');
  const two = [pos[0], neg[0] || pos[1]].filter(Boolean); if (two.length < 2 && neg[1]) two.push(neg[1]);
  const three = [...two, ...fr.filter(i => !two.includes(i))].slice(0, 3);
  const rg = regra(p), lei = rg && rg.lei ? ', sempre dentro das regras do ' + rg.lei : '';
  const pub = p.publico || 'perfis profissionais';
  const ganho = rg ? rg.ganho : 'mais alcance e mais clientes chegando pelo perfil';
  const dir = tom === 'direto';
  const whats = ['Oi, ' + cham + ', tudo bem? Aqui é ' + nome + emp + '.', '',
    'Trabalho com Instagram para ' + pub + ' e fiz uma análise rápida do seu perfil (@' + p.handle + ').', '',
    (two.length > 1 ? 'Duas coisas me chamaram atenção:' : 'Uma coisa me chamou atenção:'), ...two.map(i => '• ' + cap(i.f) + '.'), '',
    'Dá para transformar isso em ' + ganho + lei + '.', '',
    dir ? 'Tem 15 minutos essa semana para eu te mostrar o plano?' : 'Posso te mandar o diagnóstico completo, sem compromisso?', '',
    'Se preferir não receber mensagens minhas, é só responder "não quero" que eu não envio mais.'].join('\n');
  const i1 = two[0];
  const insta = ['Oi, ' + cham + '! Acompanhei seus últimos Reels e gostei muito da linha de conteúdo.',
    i1 ? 'Reparei que ' + i1.f + '.' : '',
    (two[1] ? 'Também vi que ' + two[1].f + '. ' : '') + 'Tenho algumas ideias para ' + (rg && rg.ig || 'aumentar bastante o alcance') + lei + '.',
    dir ? 'Posso te chamar no WhatsApp para mostrar?' : 'Quer que eu te mande por aqui um diagnóstico rápido?',
    'Se não quiser receber, é só me dizer que eu não chamo mais.'].filter(Boolean).join('\n\n');
  const email = ['Assunto: Análise do seu Instagram (@' + p.handle + '): ' + three.length + ' pontos', '', 'Olá, ' + cham + ',', '',
    'Meu nome é ' + nome + (me.emp ? ', da ' + me.emp + ',' : '') + ' e trabalho com gestão de Instagram para ' + pub + '. Analisei os seus últimos ' + m.n + ' Reels e separei o que encontrei:', '',
    ...three.map((i, k) => (k + 1) + '. ' + cap(i.f) + '.'), '',
    'Em resumo: ' + (rg && rg.resumo ? rg.resumo + ' ' + ganho : 'o conteúdo já tem boa base, e com ajustes de formato, linha de conteúdo e chamada para ação dá para gerar ' + ganho) + lei + '.', '',
    dir ? 'Que tal uma conversa de 15 minutos esta semana? Me diga o melhor dia e horário.' : 'Se fizer sentido, ' + (rg && rg.oferta || 'posso te enviar um plano de conteúdo para os próximos 30 dias, sem compromisso') + '.', '',
    'Um abraço,', nome, me.emp || '', me.wa ? 'WhatsApp: ' + me.wa : '', '',
    'Encontrei o seu perfil público no Instagram. Se não quiser receber outros contatos meus, responda com "não quero receber" e eu tiro o seu contato da minha lista.',
  ].filter((l, k, a) => !(l === '' && a[k - 1] === '')).join('\n').trim();
  return { whats, insta, email };
}

// Perfis fictícios para a demonstração
export function samplePerfis() {
  const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  return [
    {
      id: 'exemplo-adv', sample: true, handle: 'dra.marinaexemplo', nome: 'Dra. Marina Exemplo (exemplo)', chamar: 'Dra. Marina', nicho: 'Advocacia: Direito de Família', publico: 'escritórios de advocacia', cidade: 'Curitiba/PR',
      seguidores: 2300, seguindo: 410, posts: 180, bio: 'Advogada | Direito de Família\nDivórcio, guarda e pensão', coletado: d(0), status: 'A abordar', contatoWa: '', contatoEmail: '',
      checks: { cta: false, foto: true }, notas: 'Perfil fictício para você ver como funciona.',
      reels: [
        { data: d(48), plays: 420, likes: 18, coms: 1, dur: 42, tema: 'Guarda compartilhada' },
        { data: d(60), plays: 260, likes: 7, coms: 0, dur: 110, tema: 'Partilha de bens' },
        { data: d(70), plays: 690, likes: 25, coms: 3, dur: 35, tema: 'Pensão alimentícia' },
        { data: d(85), plays: 380, likes: 14, coms: 0, dur: 95, tema: 'Divórcio em cartório' },
        { data: d(96), plays: 720, likes: 31, coms: 4, dur: 38, tema: 'Pensão alimentícia' },
        { data: d(110), plays: 330, likes: 12, coms: 0, dur: 120, tema: 'Partilha de bens' },
      ],
    },
    {
      id: 'exemplo-criador', sample: true, handle: 'joaodosertao.exemplo', nome: 'João do Sertão (exemplo)', chamar: 'João', nicho: 'Criador de conteúdo: humor e família', publico: 'criadores de conteúdo', cidade: 'Nordeste',
      seguidores: 48000, seguindo: 1200, posts: 260, bio: 'Humor, família e dia a dia\nParcerias: Direct', coletado: d(0), status: 'Mensagem enviada', contatoWa: '', contatoEmail: '',
      checks: { cta: true, foto: true, whats: false }, notas: 'Perfil fictício.',
      reels: [
        { data: d(1), plays: 15200, likes: 1900, coms: 300, dur: 36, tema: 'Avô responde perguntas' },
        { data: d(2), plays: 2400, likes: 20, coms: 2, dur: 25, tema: 'Publi consórcio', publi: true },
        { data: d(3), plays: 31000, likes: 2600, coms: 210, dur: 31, tema: 'Avô e a Coca-Cola' },
        { data: d(5), plays: 9800, likes: 600, coms: 40, dur: 80, tema: 'Feira livre' },
        { data: d(7), plays: 68000, likes: 1700, coms: 120, dur: 95, tema: 'Publi motos', publi: true },
        { data: d(9), plays: 22000, likes: 2100, coms: 400, dur: 40, tema: 'Avô responde perguntas' },
        { data: d(12), plays: 4100, likes: 90, coms: 3, dur: 62, tema: 'Paisagem' },
      ],
    },
  ];
}
