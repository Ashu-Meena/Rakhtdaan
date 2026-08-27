import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/messages', '/dashboard'],
    },
    sitemap: 'https://raktdaan.org/sitemap.xml',
  };
}
