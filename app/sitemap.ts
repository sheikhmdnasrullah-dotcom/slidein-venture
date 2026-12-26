import type { MetadataRoute } from 'next';
import { SITE_ORIGIN } from '@/lib/site';

/** SITEMAP: every public route. */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { path: '', changeFrequency: 'weekly', priority: 1 },
    { path: '/hyperso', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/hyperso/use-cases', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/hyperso/pricing', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/contact', changeFrequency: 'yearly', priority: 0.6 },
  ].map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_ORIGIN}${path}`,
    lastModified: new Date(),
    changeFrequency: changeFrequency as MetadataRoute.Sitemap[number]['changeFrequency'],
    priority,
  }));

  return staticRoutes;
}
