import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://raktdaan.org';

  const routes = [
    '',
    '/find-donors',
    '/blood-requests',
    '/campaigns',
    '/blood-banks',
    '/community',
    '/education',
    '/privacy',
    '/terms',
    '/login',
    '/register',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/blood-requests' ? 'hourly' : 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));
}
