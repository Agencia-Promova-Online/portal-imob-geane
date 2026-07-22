import React, { useState, useEffect } from 'react';
import { useWatermark } from '../hooks/useWatermark';

interface WatermarkedImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function WatermarkedImage({ 
  src, 
  alt, 
  title, 
  className, 
  loading = 'lazy', 
  onError, 
  onClick,
  style 
}: WatermarkedImageProps) {
  const [watermarkedSrc, setWatermarkedSrc] = useState<string>(src);
  const [isProcessing, setIsProcessing] = useState(false);
  const { applyWatermark } = useWatermark();

  useEffect(() => {
    let isMounted = true;
    
    const processImage = async () => {
      if (!src) return;
      
      setIsProcessing(true);
      
      try {
        const watermarked = await applyWatermark(src);
        if (isMounted) {
          setWatermarkedSrc(watermarked);
        }
      } catch (error) {
        console.error('Erro ao processar marca d\'água:', error);
        if (isMounted) {
          setWatermarkedSrc(src); // Fallback para imagem original
        }
      } finally {
        if (isMounted) {
          setIsProcessing(false);
        }
      }
    };

    processImage();
    
    return () => {
      isMounted = false;
    };
  }, [src, applyWatermark]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    // Se houver erro com a imagem com marca d'água, tenta usar a original
    if (watermarkedSrc !== src) {
      setWatermarkedSrc(src);
      return;
    }
    
    // Se ainda assim houver erro, chama o handler personalizado ou usa imagem padrão
    if (onError) {
      onError(e);
    } else {
      const target = e.target as HTMLImageElement;
      target.src = 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800';
    }
  };

  return (
    <>
      {isProcessing && (
        <div className={`${className} bg-gray-200 animate-pulse flex items-center justify-center`} style={style}>
          <div className="text-gray-400 text-sm">Processando...</div>
        </div>
      )}
      <img
        src={watermarkedSrc}
        alt={alt}
        title={title}
        className={`${className} ${isProcessing ? 'hidden' : ''}`}
        loading={loading}
        onError={handleError}
        onClick={onClick}
        style={style}
      />
    </>
  );
}