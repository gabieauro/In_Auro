// Textos e valores do site que você deve revisar antes de publicar.
export const site = {
  name: 'In Auro',
  // Endereço público do site, usado na imagem de compartilhamento, no sitemap e no robots.
  // Na Vercel ele é lido sozinho; com domínio próprio, defina NEXT_PUBLIC_SITE_URL.
  url: process.env.NEXT_PUBLIC_SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
  description: 'In Auro: agência de social media e o painel que junta tudo: análise de perfis para prospectar, aprovação de conteúdo com o cliente, gerador de roteiros e relatório de performance.',
  // Número com DDI e DDD, só dígitos (ex.: '5511999998888'). Vazio esconde o botão de WhatsApp.
  whatsapp: '',
  contactEmail: '',
  // Dados da empresa que aparecem na Política de privacidade e nos Termos (LGPD, art. 9º).
  // Razão social (ou o seu nome, se for MEI/autônoma), CNPJ e cidade/UF.
  legalName: '',
  cnpj: '',
  city: '',
  // Preços de exemplo: ajuste antes de divulgar.
  // key liga o plano do site ao plano da conta no banco (profiles.plan). Os limites
  // (clientes e gerações) ficam na função plan_limits do schema.sql: mantenha os dois iguais.
  plans: [
    {
      key: 'solo',
      name: 'Solo',
      price: 'R$ 60',
      period: '/mês',
      description: 'Para quem está começando a carteira.',
      features: ['Até 5 clientes', 'Performance, Prospecção, Aprovação e Conteúdo', '45 gerações de conteúdo por mês', 'Link do relatório para o cliente'],
      cta: 'Começar no Solo',
      highlight: false,
    },
    {
      key: 'agencia',
      name: 'Agência',
      price: 'R$ 150',
      period: '/mês',
      description: 'Para gestoras com carteira cheia.',
      features: ['Até 15 clientes', 'Tudo do plano Solo', '120 gerações de conteúdo por mês', 'Suporte prioritário no WhatsApp'],
      cta: 'Começar no Agência',
      highlight: true,
    },
  ],
};
