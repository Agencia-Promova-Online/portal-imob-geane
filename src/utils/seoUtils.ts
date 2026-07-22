import { Imovel } from '../data/mockData';
import { ImageFile } from './imageUtils';

/**
 * Gera alt-text otimizado para SEO baseado no imóvel e contexto da imagem
 */
export function generateImageAltText(
  imovel: Imovel,
  foto: ImageFile,
  index: number,
  context: 'gallery' | 'thumbnail' | 'modal' = 'gallery'
): string {
  const baseInfo = `${imovel.tipo} ${imovel.titulo}`;
  const location = `${imovel.cidade}, ${imovel.estado}`;
  const imageNumber = `foto ${index + 1}`;
  
  // Se a foto tem um nome descritivo, use-o
  if (foto.name && foto.name !== `foto-${index + 1}`) {
    return `${foto.name} - ${baseInfo} em ${location}`;
  }
  
  // Gerar descrição baseada no contexto
  const contextDescriptions = {
    gallery: `${baseInfo} em ${location} - ${imageNumber}`,
    thumbnail: `Miniatura ${imageNumber} do ${baseInfo} em ${location}`,
    modal: `Visualização ampliada do ${baseInfo} em ${location} - ${imageNumber}`
  };
  
  return contextDescriptions[context];
}

/**
 * Gera título otimizado para imagens
 */
export function generateImageTitle(
  imovel: Imovel,
  foto: ImageFile,
  index: number
): string {
  const baseTitle = `${imovel.tipo} ${imovel.titulo}`;
  const price = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
  }).format(imovel.valor);
  
  if (foto.name && foto.name !== `foto-${index + 1}`) {
    return `${foto.name} - ${baseTitle} por ${price}`;
  }
  
  return `${baseTitle} por ${price} - Foto ${index + 1}`;
}

/**
 * Gera loading strategy otimizada para imagens
 */
export function getImageLoadingStrategy(index: number, context: 'gallery' | 'thumbnail'): 'eager' | 'lazy' {
  // Primeira imagem da galeria deve carregar imediatamente
  if (context === 'gallery' && index === 0) {
    return 'eager';
  }
  
  // Primeiras 3 miniaturas devem carregar rapidamente
  if (context === 'thumbnail' && index < 3) {
    return 'eager';
  }
  
  return 'lazy';
}