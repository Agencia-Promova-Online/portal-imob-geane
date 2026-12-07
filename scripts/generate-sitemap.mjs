/**
 * Gera o public/sitemap.xml com as páginas fixas do site, os imóveis cadastrados
 * e os artigos publicados do blog, lendo os dados direto do Supabase.
 *
 * Roda no workflow de deploy antes do build, para que o Vite copie o arquivo
 * para dist/ e o sitemap seja publicado junto com o site.
 *
 * Variáveis de ambiente:
 *   VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY  acesso de leitura ao banco
 *   SITE_URL                                    domínio público (opcional)
 */

import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputFile = resolve(projectRoot, 'public', 'sitemap.xml');

const siteUrl = (process.env.SITE_URL || 'https://geanepaulaimobiliaria.com.br').replace(/\/+$/, '');
const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// Mesmo formato de slug usado em src/utils/slugUtils.ts
const createSlug = (title) =>
  String(title || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const toLastmod = (value) => {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};

async function fetchRows(table, query) {
  const response = await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GET ${table} retornou HTTP ${response.status}: ${body.slice(0, 200)}`);
  }

  return response.json();
}

async function main() {
  const now = new Date().toISOString();

  const urls = [
    { loc: `${siteUrl}/`, lastmod: now, changefreq: 'daily', priority: '1.0' },
    { loc: `${siteUrl}/imoveis`, lastmod: now, changefreq: 'daily', priority: '0.9' },
  ];

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('[sitemap] VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY ausentes: gerando apenas as páginas fixas.');
  } else {
    try {
      const imoveis = await fetchRows('imoveis', 'select=id,titulo,updated_at&order=updated_at.desc');

      for (const imovel of imoveis) {
        urls.push({
          loc: `${siteUrl}/imovel/${createSlug(imovel.titulo)}-${imovel.id}`,
          lastmod: toLastmod(imovel.updated_at),
          changefreq: 'weekly',
          priority: '0.8',
        });
      }

      const posts = await fetchRows(
        'blog_posts',
        'select=slug,titulo,updated_at&status=eq.publicado&order=updated_at.desc'
      );

      // A seção do blog só existe quando há artigo publicado.
      if (posts.length > 0) {
        urls.push({ loc: `${siteUrl}/blog`, lastmod: now, changefreq: 'daily', priority: '0.8' });
      }

      for (const post of posts) {
        urls.push({
          loc: `${siteUrl}/blog/${post.slug || createSlug(post.titulo)}`,
          lastmod: toLastmod(post.updated_at),
          changefreq: 'weekly',
          priority: '0.7',
        });
      }

      console.log(`[sitemap] Incluídos ${imoveis.length} imóvel(is) e ${posts.length} artigo(s) publicado(s).`);
    } catch (error) {
      console.warn(`[sitemap] Falha ao ler o Supabase (${error.message}). Gerando apenas as páginas fixas.`);
    }
  }

  urls.push({ loc: `${siteUrl}/sobre-nos`, lastmod: now, changefreq: 'monthly', priority: '0.6' });
  urls.push({ loc: `${siteUrl}/contato`, lastmod: now, changefreq: 'monthly', priority: '0.6' });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) =>
      [
        '  <url>',
        `    <loc>${escapeXml(url.loc)}</loc>`,
        `    <lastmod>${url.lastmod}</lastmod>`,
        `    <changefreq>${url.changefreq}</changefreq>`,
        `    <priority>${url.priority}</priority>`,
        '  </url>',
      ].join('\n')
    ),
    '</urlset>',
    '',
  ].join('\n');

  await writeFile(outputFile, xml, 'utf8');
  console.log(`[sitemap] Arquivo gerado com ${urls.length} URLs: ${outputFile}`);
}

main().catch((error) => {
  console.error(`[sitemap] Erro inesperado: ${error.message}`);
  process.exit(1);
});
