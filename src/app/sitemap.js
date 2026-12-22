import { site } from '@/site.config';

export default function sitemap() {
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/demo`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${site.url}/privacidade`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${site.url}/termos`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
