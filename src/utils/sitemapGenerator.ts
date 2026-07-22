import { Imovel } from '../data/mockData';
import { createUniqueSlug } from './slugUtils';

/**
 * Interface para definir uma URL do sitemap
 */
interface SitemapUrl {
  loc: string;
  lastmod: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
}

/**
 * Gera o conteúdo XML do sitemap
 */
export function generateSitemap(imoveis: Imovel[], baseUrl: string = 'https://seusite.com'): string {
  const urls: SitemapUrl[] = [];
  const currentDate = new Date().toISOString().split('T')[0];

  // Página inicial
  urls.push({
    loc: baseUrl,
    lastmod: currentDate,
    changefreq: 'daily',
    priority: '1.0'
  });

  // Página de imóveis (listagem)
  urls.push({
    loc: `${baseUrl}/imoveis`,
    lastmod: currentDate,
    changefreq: 'daily',
    priority: '0.9'
  });

  // Páginas individuais de imóveis
  imoveis.forEach(imovel => {
    const slug = createUniqueSlug(imovel.titulo, imovel.id);
    urls.push({
      loc: `${baseUrl}/imovel/${slug}`,
      lastmod: currentDate,
      changefreq: 'weekly',
      priority: '0.8'
    });
  });

  // Outras páginas importantes
  const staticPages = [
    { path: '/sobre', priority: '0.7' },
    { path: '/contato', priority: '0.6' },
    { path: '/servicos', priority: '0.7' },
    { path: '/dashboard', priority: '0.5' }
  ];

  staticPages.forEach(page => {
    urls.push({
      loc: `${baseUrl}${page.path}`,
      lastmod: currentDate,
      changefreq: 'monthly',
      priority: page.priority
    });
  });

  // Gerar XML
  const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n';
  const urlsetOpen = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  const urlsetClose = '</urlset>';

  const urlsXml = urls.map(url => {
    return `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`;
  }).join('\n');

  return xmlHeader + urlsetOpen + urlsXml + '\n' + urlsetClose;
}

/**
 * Salva o sitemap como arquivo
 */
export function downloadSitemap(imoveis: Imovel[], baseUrl: string = 'https://seusite.com'): void {
  const sitemapContent = generateSitemap(imoveis, baseUrl);
  const blob = new Blob([sitemapContent], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sitemap.xml';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Gera sitemap específico para imóveis por tipo
 */
export function generateSitemapByType(imoveis: Imovel[], tipo: string, baseUrl: string = 'https://seusite.com'): string {
  const imoveisFiltrados = imoveis.filter(imovel => imovel.tipo === tipo);
  return generateSitemap(imoveisFiltrados, baseUrl);
}

/**
 * Gera sitemap específico para imóveis por cidade
 */
export function generateSitemapByCity(imoveis: Imovel[], cidade: string, baseUrl: string = 'https://seusite.com'): string {
  const imoveisFiltrados = imoveis.filter(imovel => imovel.cidade === cidade);
  return generateSitemap(imoveisFiltrados, baseUrl);
}

/**
 * Gera estatísticas do sitemap
 */
export function getSitemapStats(imoveis: Imovel[]): {
  totalUrls: number;
  propertyUrls: number;
  staticUrls: number;
  citiesCount: number;
  typesCount: number;
} {
  const cities = new Set(imoveis.map(imovel => imovel.cidade));
  const types = new Set(imoveis.map(imovel => imovel.tipo));
  
  return {
    totalUrls: imoveis.length + 6, // imóveis + páginas estáticas
    propertyUrls: imoveis.length,
    staticUrls: 6,
    citiesCount: cities.size,
    typesCount: types.size
  };
}