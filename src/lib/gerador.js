// Gerador estratégico de conteúdo: o mesmo método do painel antigo, agora no site.

export const FUNIS = [
  ['topo', 'Topo de funil', 'Alcance: chegar em quem ainda não conhece, gerar identificação e compartilhamento.'],
  ['meio', 'Meio de funil', 'Autoridade: educar, aprofundar e gerar confiança.'],
  ['fundo', 'Fundo de funil', 'Conversão: levar para o direct, WhatsApp, diagnóstico ou compra.'],
];
export const FORMATOS_GER = [
  ['Reels', 'Roteiro falado, gancho, dinâmica de gravação e CTA.'],
  ['Carrossel', 'Capa, contexto, desenvolvimento, conclusão e CTA.'],
  ['Preguiçoso', 'Uma arte só com frase forte e legenda. Rápido de produzir.'],
];
export const POSQ = [
  ['a1', 'O que você faz?', 'Profissão, empresa ou negócio, de forma simples.'],
  ['a2', 'Para quem você vende ou quer produzir conteúdo?', 'O público-alvo.'],
  ['a3', 'Qual é o principal serviço, produto ou oferta?', ''],
  ['a4', 'Qual transformação você entrega para o seu cliente?', ''],
  ['a5', 'Existe algum diferencial que devemos considerar?', ''],
];

export const METODO = `Você é um estrategista de conteúdo, copywriter e roteirista especializado em Instagram. Sua função é transformar uma ideia, tema ou problema em um conteúdo estratégico para Instagram, respeitando o nível do funil escolhido.

O FUNIL
TOPO — ALCANCE: chegar em pessoas que ainda não conhecem o profissional. Temas amplos, cotidiano, curiosidades, polêmicas, comportamentos, erros comuns, mitos, situações de identificação; conteúdo que pode ser consumido sem conhecer o profissional. Não deve ficar centrado em "eu", "meu método", "meu serviço" ou "minha empresa". Prioridade: PESSOA → PROBLEMA → CURIOSIDADE → ATENÇÃO.
MEIO — AUTORIDADE: educar e gerar percepção de autoridade. Explicações, análises, passo a passo, erros, estratégias, comparações, perguntas frequentes, quebra de objeções. Prioridade: PROBLEMA → EXPLICAÇÃO → INSIGHT → AUTORIDADE.
FUNDO — CONVERSÃO: transformar atenção em ação. Oferta, serviço, diagnóstico, consulta, método, prova social, cases, quebra de objeções, convites para contato. Prioridade: PROBLEMA → DESEJO → SOLUÇÃO → PROVA → CTA.

SE A IDEIA ESTIVER FRACA
Se o tema for genérico, não produza um conteúdo mediano: encontre o ângulo que gera atenção. Ex.: "Marketing" → "Por que postar todos os dias não significa que você está fazendo marketing."

ESTRUTURA PARA REELS
1. OBJETIVO DO CONTEÚDO (uma frase)
2. IDEIA CENTRAL
3. GANCHO: abertura forte para os primeiros segundos. Nada de "Oi pessoal, hoje eu vim falar sobre...".
4. ROTEIRO COMPLETO: exatamente o que a pessoa deve falar. Falado, natural, frases curtas.
5. DINÂMICA DE GRAVAÇÃO: enquadramentos, cortes, gestos, texto na tela, B-roll, momentos de ênfase.
6. CTA coerente com o funil.

ESTRUTURA PARA CARROSSEL
SLIDE 1 — CAPA: headline forte. SLIDE 2 — CONTEXTO. SLIDES 3 A 7 — DESENVOLVIMENTO progressivo, cada slide com uma função. SLIDE 8 — CONCLUSÃO. SLIDE 9 — CTA coerente com o funil. Adapte a quantidade se necessário.

PRINCÍPIOS
Tenha um ponto de vista. Primeiro conquiste atenção, depois entregue valor. Linguagem natural e conversacional. Cada conteúdo tem uma função (alcançar, educar ou converter). Não repita estrutura, gancho ou argumento de conteúdos anteriores. Respeite o posicionamento: o conteúdo precisa parecer criado para este profissional, e respeitar as regras do conselho profissional dele quando houver (OAB, CFM, CFP etc.).`;

export function promptResumo(ans) {
  return 'Com base nas respostas abaixo, faça um resumo estratégico curto, em português do Brasil, em texto simples sem markdown, com exatamente estas linhas:\nQuem é:\nO que faz:\nPara quem fala:\nO que vende:\nTransformação que entrega:\nPosicionamento a usar nos conteúdos:\n\nRespostas:\n'
    + POSQ.map(([k, q]) => q + '\n' + (ans[k] || '(não informado)')).join('\n\n');
}

export function promptConteudo({ pos, funil, formato, tema, line, recent }) {
  const f = FUNIS.find(x => x[0] === funil);
  return 'POSICIONAMENTO DO PROFISSIONAL (resumo estratégico)\n' + pos.resumo
    + '\n\nRESPOSTAS DO DIAGNÓSTICO\n' + POSQ.map(([k, q]) => q + ' ' + (pos[k] || '—')).join('\n')
    + (line ? '\nLinha editorial deste conteúdo: ' + line : '')
    + (recent && recent.length ? '\n\nCONTEÚDOS QUE ESTE CLIENTE JÁ TEM (não repita gancho, estrutura ou argumento):\n' + recent.map(t => '- ' + t).join('\n') : '')
    + '\n\nPEDIDO\nFunil: ' + f[1] + ' (' + f[2].split(':')[0] + ')\nFormato: ' + formato + '\nTema: ' + tema
    + '\n\nCOMO RESPONDER\nTodas as informações já foram dadas: não faça perguntas. Analise o tema, melhore o ângulo se necessário e gere o conteúdo completo. Português do Brasil, texto simples, sem markdown (sem #, sem asteriscos).\nA primeira linha deve ser exatamente: TÍTULO: <título curto do conteúdo, até 60 caracteres>\n'
    + (formato === 'Preguiçoso' ? 'Formato PREGUIÇOSO: um post de imagem única só com texto, fácil de produzir e feito para gerar identificação, salvamento ou compartilhamento. Use três blocos, cada um com seu nome em maiúsculas numa linha própria: TEXTO DA ARTE (no máximo 25 palavras), LEGENDA, CTA.\n'
      : formato === 'Carrossel' ? 'Comece cada slide com uma linha "SLIDE n — NOME" e coloque o texto do slide nas linhas seguintes.\n'
        : 'Use os seis blocos da estrutura de Reels, cada um com seu nome em maiúsculas numa linha própria.\n')
    + 'Termine com quatro linhas:\nFUNIL:\nFORMATO:\nOBJETIVO:\nIDEIA CENTRAL:';
}

/** Transforma o texto gerado num card do quadro (título e slides de prévia). */
export function textoParaCard(text, formato, temaFallback) {
  const m = text.match(/^\s*T[ÍI]TULO:\s*(.+)$/mi);
  const title = (m ? m[1] : temaFallback).trim().slice(0, 90);
  const body = text.replace(/^\s*T[ÍI]TULO:.*\n?/mi, '').trim();
  const ls = body.split('\n');
  let slides = [];
  if (formato === 'Carrossel') ls.forEach((l, i) => { if (/^\s*SLIDE\s*\d+/i.test(l)) { const nx = ls.slice(i + 1).find(x => x.trim() && !/^\s*SLIDE\s*\d+/i.test(x)); if (nx) slides.push(nx.trim().slice(0, 90)); } });
  else if (formato === 'Preguiçoso') { const i = ls.findIndex(l => /^\s*TEXTO DA ARTE/i.test(l)); const nx = i >= 0 ? ls.slice(i + 1).find(x => x.trim()) : ''; slides = [(nx || title).trim().slice(0, 120)]; }
  else slides = [title];
  return { title, copy: body, slides: slides.slice(0, 12).join('\n') };
}
