import { useCallback } from 'react';
import { useTheme } from '../contexts/ThemeContext';

export function useWatermark() {
  const { theme } = useTheme();

  const applyWatermark = useCallback(async (imageUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      // Se não há logo horizontal, retorna a imagem original
      if (!theme.logoHorizontal) {
        resolve(imageUrl);
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        resolve(imageUrl);
        return;
      }

      const img = new Image();
      const logo = new Image();
      
      // Configurar CORS para imagens externas
      img.crossOrigin = 'anonymous';
      logo.crossOrigin = 'anonymous';
      
      let imagesLoaded = 0;
      const totalImages = 2;
      
      const checkAllLoaded = () => {
        imagesLoaded++;
        if (imagesLoaded === totalImages) {
          try {
            // Definir tamanho do canvas baseado na imagem original
            canvas.width = img.width;
            canvas.height = img.height;
            
            // Desenhar a imagem original
            ctx.drawImage(img, 0, 0);
            
            // Calcular tamanho e posição da marca d'água
            const watermarkMaxWidth = canvas.width * 0.25; // 25% da largura da imagem
            const watermarkMaxHeight = canvas.height * 0.15; // 15% da altura da imagem
            
            // Calcular proporção do logo para manter aspect ratio
            const logoAspectRatio = logo.width / logo.height;
            let watermarkWidth = watermarkMaxWidth;
            let watermarkHeight = watermarkWidth / logoAspectRatio;
            
            // Se a altura calculada exceder o máximo, ajustar pela altura
            if (watermarkHeight > watermarkMaxHeight) {
              watermarkHeight = watermarkMaxHeight;
              watermarkWidth = watermarkHeight * logoAspectRatio;
            }
            
            // Posicionar no centro da imagem
            const x = (canvas.width - watermarkWidth) / 2;
            const y = (canvas.height - watermarkHeight) / 2;
            
            // Aplicar opacidade de 30%
            ctx.globalAlpha = 0.3;
            
            // Desenhar a marca d'água
            ctx.drawImage(logo, x, y, watermarkWidth, watermarkHeight);
            
            // Restaurar opacidade
            ctx.globalAlpha = 1.0;
            
            // Converter para data URL
            const watermarkedImageUrl = canvas.toDataURL('image/jpeg', 0.9);
            resolve(watermarkedImageUrl);
          } catch (error) {
            console.error('Erro ao aplicar marca d\'água:', error);
            resolve(imageUrl); // Retorna imagem original em caso de erro
          }
        }
      };
      
      const handleError = () => {
        console.warn('Erro ao carregar imagem para marca d\'água, usando imagem original');
        resolve(imageUrl);
      };
      
      img.onload = checkAllLoaded;
      img.onerror = handleError;
      
      logo.onload = checkAllLoaded;
      logo.onerror = handleError;
      
      // Carregar as imagens
      img.src = imageUrl;
      logo.src = theme.logoHorizontal;
    });
  }, [theme.logoHorizontal]);

  return { applyWatermark };
}