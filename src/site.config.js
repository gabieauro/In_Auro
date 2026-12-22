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
  plans: [
    {
      name: 'Solo',
      price: 'R$ 49',
      period: '/mês',
      description: 'Para quem está começando a carteira.',
      features: ['Até 5 clientes', 'Performance, Prospecção, Aprovação e Conteúdo', 'Link do relatório para o cliente', 'Dados salvos na nuvem'],
      cta: 'Começar no Solo',
      highlight: false,
    },
    {
      name: 'Agência',
      price: 'R$ 129',
      period: '/mês',
      description: 'Para gestoras com carteira cheia.',
      features: ['Clientes ilimitados', 'Tudo do plano Solo', 'Histórico completo de relatórios', 'Suporte prioritário no WhatsApp'],
      cta: 'Começar no Agência',
      highlight: true,
    },
  ],
};
