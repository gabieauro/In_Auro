import Link from 'next/link';
import { site } from '@/site.config';
import ProductPreview from '@/components/ProductPreview';
import { Logo } from '@/components/ui';

const ink = 'inline-flex items-center justify-center rounded-full bg-[#171717] hover:bg-black text-[#F7F3EF] font-semibold px-6 py-3.5 transition-colors';
const outline = 'inline-flex items-center justify-center rounded-full border-[1.5px] border-[#171717] font-semibold px-6 py-3.5 hover:bg-[#171717] hover:text-[#F7F3EF] transition-colors';

const SERVICOS = [
  ['Estratégia', 'Diagnóstico do perfil, posicionamento, linhas editoriais e funil de conteúdo: topo para alcance, meio para autoridade, fundo para conversão.'],
  ['Conteúdo', 'Roteiros de Reels, carrosséis e posts com gancho forte, feitos para o seu nicho e dentro das regras do seu conselho profissional.'],
  ['Gestão e resultado', 'Calendário, aprovação com você antes de postar e um relatório mensal claro: do alcance ao contato no WhatsApp.'],
];

const MODULOS = [
  { n: '01', t: 'Prospecção', s: 'Análise de perfis', d: 'Coloque os números dos últimos Reels de um perfil e receba diagnóstico, gráfico por vídeo e a mensagem de abordagem pronta para WhatsApp, direct e e-mail.', bg: '#FFFFFF' },
  { n: '02', t: 'Conteúdo', s: 'Gerador de roteiros', d: 'Diagnóstico de posicionamento por cliente e roteiros de Reels, carrosséis e posts preguiçosos por funil. Vira card no quadro com um clique.', bg: '#EED4DC' },
  { n: '03', t: 'Aprovação', s: 'Quadro e calendário', d: 'De Ideias a Publicado, em seis colunas. O cliente aprova, pede ajuste ou comenta pelo celular, e você vê o alerta de quem está esperando há mais de 48h.', bg: '#F6E7A1' },
  { n: '04', t: 'Performance', s: 'Relatório mensal', d: 'Marco Zero, acompanhamento mês a mês, melhores conteúdos, leads e contratos, e um dashboard executivo pronto para mandar.', bg: '#171717', dark: true },
];

const FLUXO = [
  ['Encontrar', 'Analise o perfil do possível cliente e mande uma abordagem com números de verdade.'],
  ['Planejar', 'Registre o Marco Zero e o posicionamento. O gerador cria os roteiros no tom certo.'],
  ['Aprovar', 'Os conteúdos vão para o quadro. O cliente aprova pelo mesmo link do relatório.'],
  ['Provar', 'Feche o mês: crescimento, melhores posts e leads, com a sua análise.'],
];

const FAQ = [
  ['O cliente precisa criar conta?', 'Não. Ele recebe um link só dele, abre no celular e vê duas abas: conteúdos para aprovar e o relatório de performance. Você pode desativar o link quando quiser.'],
  ['Preciso conectar o Instagram do cliente?', 'Não. Você lança os números que já acompanha no Instagram, sem pedir senha nem acesso.'],
  ['O gerador escreve qualquer coisa?', 'Ele parte do posicionamento que você registra para cada cliente e do funil escolhido, e evita repetir ganchos de conteúdos que o cliente já tem. Você revisa antes de mandar para aprovação.'],
  ['Posso testar antes?', 'Pode. A demonstração abre com clientes, perfis e conteúdos de exemplo e funciona sem cadastro. Só o gerador fica desligado nela.'],
];

export default function Landing() {
  const wa = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Olá! Quero saber mais sobre a In Auro.')}` : null;
  return (
    <div className="bg-[#F7F3EF] text-[#171717]">
      <header className="sticky top-0 z-40 bg-[#F7F3EF]/90 backdrop-blur">
        <div className="gutter max-w-6xl mx-auto py-4 flex items-center gap-6">
          <Link href="/" aria-label="Página inicial"><Logo /></Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Seções">
            <a href="#agencia" className="hover:underline">Agência</a>
            <a href="#painel" className="hover:underline">Painel</a>
            <a href="#planos" className="hover:underline">Planos</a>
            <a href="#duvidas" className="hover:underline">Dúvidas</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/entrar" className="hidden sm:inline text-sm font-semibold px-3">Entrar</Link>
            <Link href="/demo" className="inline-flex rounded-full bg-[#171717] text-[#F7F3EF] text-sm font-semibold px-5 py-2.5">Ver demonstração</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="gutter max-w-6xl mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center pt-10 pb-20">
          <div className="grid gap-6">
            <span className="w-max bg-[#EED4DC] rounded-full px-4 py-1.5 text-sm font-semibold">Agência de social media</span>
            <h1 className="font-display font-extrabold text-[clamp(40px,6vw,64px)] leading-[1.04] tracking-tight">
              Instagram com estratégia, aprovação fácil e <span className="font-serif-it font-semibold text-[1.12em]">resultado</span> que dá pra mostrar
            </h1>
            <p className="text-lg leading-relaxed text-[#5C5650] max-w-[540px]">A In Auro cuida do seu Instagram do diagnóstico ao relatório. E o nosso painel junta tudo num lugar só: prospecção, roteiros, aprovação com o cliente e performance.</p>
            <div className="flex flex-wrap gap-3">
              {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className={ink}>Falar com a In Auro</a> : <a href="#agencia" className={ink}>Conhecer a agência</a>}
              <Link href="/demo" className={outline}>Abrir o painel de demonstração</Link>
            </div>
          </div>
          <div className="min-w-0"><ProductPreview /></div>
        </section>

        <section id="agencia" className="gutter max-w-6xl mx-auto pb-20 scroll-mt-20">
          <h2 className="font-display font-extrabold text-4xl tracking-tight">O que a agência faz</h2>
          <div className="grid md:grid-cols-3 gap-5 mt-8">
            {SERVICOS.map(([t, d], i) => (
              <div key={t} className="bg-white rounded-3xl p-8">
                <div className="font-serif-it text-5xl">{String(i + 1).padStart(2, '0')}</div>
                <h3 className="font-display font-extrabold text-xl mt-3">{t}</h3>
                <p className="text-[15px] leading-relaxed text-[#5C5650] mt-2.5">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="painel" className="gutter max-w-6xl mx-auto pb-20 scroll-mt-20">
          <h2 className="font-display font-extrabold text-4xl tracking-tight">Um painel, quatro ferramentas</h2>
          <p className="text-[#5C5650] mt-3 max-w-2xl">Os mesmos clientes passam por todas as etapas. Nada de uma planilha para cada coisa.</p>
          <div className="grid sm:grid-cols-2 gap-5 mt-8">
            {MODULOS.map(m => (
              <div key={m.n} className={`rounded-3xl p-8 min-h-[250px] flex flex-col ${m.dark ? 'text-[#F7F3EF]' : ''}`} style={{ background: m.bg }}>
                <div className="flex justify-between items-baseline"><span className="font-serif-it text-4xl">{m.n}</span><span className={`text-sm font-semibold ${m.dark ? 'text-[#d9d2cb]' : 'text-[#5C5650]'}`}>{m.s}</span></div>
                <h3 className="font-display font-extrabold text-3xl mt-auto pt-8">{m.t}</h3>
                <p className={`text-[15px] leading-relaxed mt-2 ${m.dark ? 'text-[#d9d2cb]' : 'text-[#5C5650]'}`}>{m.d}</p>
              </div>
            ))}
          </div>
          <ol className="grid md:grid-cols-4 gap-5 mt-12">
            {FLUXO.map(([t, d], i) => (
              <li key={t} className="border-t-2 border-[#171717] pt-4">
                <span className="text-sm font-semibold text-[#E0457B]">Passo {i + 1}</span>
                <h3 className="font-display font-extrabold text-xl mt-1">{t}</h3>
                <p className="text-sm text-[#5C5650] mt-1.5 leading-relaxed">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="planos" className="gutter max-w-6xl mx-auto pb-20 scroll-mt-20">
          <div className="bg-[#171717] text-[#F7F3EF] rounded-[32px] p-8 sm:p-14 grid lg:grid-cols-[0.9fr_1.1fr] gap-10 items-center">
            <div className="grid gap-4">
              <h2 className="font-display font-extrabold text-4xl leading-tight">É gestora de social media? Use o painel na sua carteira</h2>
              <p className="text-[#D9D2CB] leading-relaxed">Teste a demonstração sem cadastro. Quando quiser usar com seus clientes, crie sua conta: os dados ficam salvos na nuvem.</p>
              <Link href="/demo" className="w-max inline-flex rounded-full bg-[#EED4DC] text-[#171717] font-semibold px-6 py-3.5">Testar a demonstração</Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {site.plans.map(p => (
                <div key={p.name} className={`rounded-3xl p-6 grid gap-3 content-start ${p.highlight ? 'bg-[#EED4DC] text-[#171717]' : 'bg-[#F7F3EF] text-[#171717]'}`}>
                  <span className="font-semibold text-sm">{p.name}</span>
                  <div className="font-display font-extrabold text-4xl">{p.price}<span className="text-base font-medium">{p.period}</span></div>
                  <p className="text-sm text-[#5C5650]">{p.description}</p>
                  <ul className="text-sm grid gap-1.5 list-disc pl-5">{p.features.map(f => <li key={f}>{f}</li>)}</ul>
                  <Link href="/entrar?criar=1" className="mt-2 text-center rounded-full bg-[#171717] text-[#F7F3EF] font-semibold py-3">{p.cta}</Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="duvidas" className="gutter max-w-3xl mx-auto pb-24 scroll-mt-20">
          <h2 className="font-display font-extrabold text-4xl tracking-tight text-center">Dúvidas</h2>
          <div className="mt-8 grid gap-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="bg-white rounded-2xl px-5 py-4">
                <summary className="flex justify-between gap-4 font-semibold">{q}<span className="faq-icon text-xl transition-transform" aria-hidden="true">+</span></summary>
                <p className="text-[#5C5650] mt-3 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="gutter max-w-6xl mx-auto pb-10 flex flex-wrap justify-between gap-3 text-sm text-[#5C5650]">
        <span>IN AURO · agência de social media</span>
        <span className="flex flex-wrap gap-4">{site.contactEmail && <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>}<Link href="/privacidade">Privacidade</Link><Link href="/termos">Termos de uso</Link><Link href="/entrar">Entrar no painel</Link></span>
      </footer>
    </div>
  );
}
