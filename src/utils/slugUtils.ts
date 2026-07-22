/**
 * Utilitários para conversão de títulos em slugs URL-friendly
 */

/**
 * Converte um título em um slug URL-friendly
 * @param title - O título a ser convertido
 * @returns O slug gerado
 */
export function createSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD') // Normaliza caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
    .replace(/\s+/g, '-') // Substitui espaços por hífens
    .replace(/-+/g, '-') // Remove hífens duplicados
    .replace(/^-|-$/g, ''); // Remove hífens do início e fim
}

/**
 * Converte um slug de volta para um formato mais legível
 * @param slug - O slug a ser convertido
 * @returns O título formatado
 */
export function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Gera um slug único baseado no título e ID
 * @param title - O título do imóvel
 * @param id - O ID do imóvel
 * @returns O slug único
 */
export function createUniqueSlug(title: string, id: string): string {
  const baseSlug = createSlug(title);
  return `${baseSlug}-${id}`;
}

/**
 * Extrai o ID de um slug único
 * @param slug - O slug único
 * @returns O ID extraído ou null se não encontrado
 */
export function extractIdFromSlug(slug: string): string | null {
  // Regex para encontrar UUID no formato: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  const uuidMatch = slug.match(uuidRegex);
  
  if (uuidMatch) {
    return uuidMatch[0];
  }
  
  // Fallback para IDs numéricos simples (última parte após o último hífen)
  const parts = slug.split('-');
  const lastPart = parts[parts.length - 1];
  
  if (/^\d+$/.test(lastPart)) {
    return lastPart;
  }
  
  return null;
}