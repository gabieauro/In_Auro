import Link from 'next/link';
import { site } from '@/site.config';
import { Logo } from '@/components/ui';

// Atualize a data sempre que mudar o texto das páginas legais.
export const LEGAL_UPDATED = '22 de dezembro de 2026';

// Canal de contato do titular dos dados (LGPD). Preencha contactEmail em src/site.config.js.
export function Contato() {
  if (site.contactEmail) return <a href={`mailto:${site.contactEmail}`} className="font-semibold underline">{site.contactEmail}</a>;
  return <strong>[e-mail de contato: preencha contactEmail em src/site.config.js]</strong>;
}

// Quem é a responsável pelos dados: razão social, CNPJ e cidade. Preencha em src/site.config.js.
export function Empresa() {
  const parts = [site.legalName || '[razão social: preencha legalName em src/site.config.js]',
    site.cnpj ? `CNPJ ${site.cnpj}` : '[CNPJ: preencha cnpj em src/site.config.js]',
    site.city].filter(Boolean);
  const missing = !site.legalName || !site.cnpj;
  return missing ? <strong>{parts.join(', ')}</strong> : <span>{parts.join(', ')}</span>;
}

export function LegalPage({ title, children }) {
  return (
    <div className="min-h-screen bg-[#F7F3EF] text-[#171717]">
      <header className="gutter max-w-3xl mx-auto py-6 flex items-center justify-between">
        <Link href="/" aria-label="Página inicial"><Logo /></Link>
        <Link href="/" className="text-sm text-[#5C5650] hover:underline">Voltar ao site</Link>
      </header>
      <main className="gutter max-w-3xl mx-auto pb-20">
        <h1 className="font-display font-extrabold text-4xl tracking-tight">{title}</h1>
        <p className="text-sm text-[#5C5650] mt-2">Última atualização: {LEGAL_UPDATED}</p>
        <div className="legal mt-8 space-y-4 leading-relaxed text-[#2B2724]">{children}</div>
      </main>
      <LegalFooter />
    </div>
  );
}

export function LegalFooter() {
  return (
    <footer className="gutter max-w-3xl mx-auto pb-10 flex flex-wrap gap-4 text-sm text-[#5C5650]">
      <Link href="/privacidade" className="hover:underline">Política de privacidade</Link>
      <Link href="/termos" className="hover:underline">Termos de uso</Link>
    </footer>
  );
}

export function H2({ children }) {
  return <h2 className="font-display font-bold text-xl tracking-tight pt-4">{children}</h2>;
}
