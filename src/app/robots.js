import { site } from '@/site.config';

// O painel, o login e os links de cliente não devem aparecer no Google.
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/app', '/demo/', '/r/', '/entrar', '/api/'] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
