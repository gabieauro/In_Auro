import '@fontsource-variable/inter';
import './globals.css';
import { site } from '@/site.config';

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Agência e painel de social media`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, locale: 'pt_BR', type: 'website' },
};

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#171717' };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;800&family=Cormorant+Garamond:ital,wght@1,600&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  );
}
