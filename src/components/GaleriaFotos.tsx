import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ImageFile } from '../utils/imageUtils';
import { generateImageAltText, generateImageTitle, getImageLoadingStrategy } from '../utils/seoUtils';
import { Imovel } from '../data/mockData';
import { createPortal } from 'react-dom';
import { WatermarkedImage } from './WatermarkedImage';

interface GaleriaFotosProps {
  fotos: ImageFile[];
  titulo: string;
  imovel?: Imovel;
}

export function GaleriaFotos({ fotos, titulo, imovel }: GaleriaFotosProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);

  // Autoplay para o carrossel
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (autoPlay && fotos.length > 1) {
      interval = setInterval(() => {
        nextImage();
      }, 5000); // Muda a imagem a cada 5 segundos
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoPlay, currentIndex, fotos.length]);

  // Pausa o autoplay quando o modal estiver aberto
  useEffect(() => {
    if (isModalOpen) {
      setAutoPlay(false);
    } else {
      setAutoPlay(true);
    }
  }, [isModalOpen]);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % fotos.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + fotos.length) % fotos.length);
  };

  const openModal = (index: number) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };
  
  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <div className="w-full" data-aos="fade-up" data-aos-duration="600">
      {/* Carrossel principal - altura reduzida */}
      <div className="relative w-full h-[350px] md:h-[400px] overflow-hidden mb-4">
        {fotos.map((foto, index) => (
          <div
            key={foto.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
            onClick={() => openModal(currentIndex)}
          >
            <div className="relative w-full h-full cursor-pointer">
              <WatermarkedImage
                src={foto.url}
                alt={imovel ? generateImageAltText(imovel, foto, index, 'gallery') : `${titulo} - Foto ${index + 1}`}
                title={imovel ? generateImageTitle(imovel, foto, index) : `${titulo} - Foto ${index + 1}`}
                className="w-full h-full object-cover rounded"
                loading={getImageLoadingStrategy(index, 'gallery')}
              />

              <div className="absolute bottom-0 left-0 right-0 p-6 text-white bg-black bg-opacity-40">
                {/* Faixa preta em cima da imagem com titulo do imovel */}
                <h2 className="text-2xl font-bold mb-2">{titulo}</h2>
                <p className="text-sm">{foto.name || `Foto ${index + 1} de ${fotos.length}`}</p>
              </div>
            </div>
          </div>
        ))}
        
        {/* Controles de navegação */}
        {fotos.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-2 shadow-lg z-20 hover:bg-opacity-100 transition-all"
              aria-label="Imagem anterior"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-2 shadow-lg z-20 hover:bg-opacity-100 transition-all"
              aria-label="Próxima imagem"
            >
              <ChevronRight size={24} className="text-gray-800" />
            </button>
          </>
        )}
        
        {/* Indicadores */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {fotos.map((_, index) => (
            <button
              key={index}
              onClick={(e) => { e.stopPropagation(); goToSlide(index); }}
              className={`w-3 h-3 rounded-full transition-all ${index === currentIndex ? 'bg-white scale-125' : 'bg-white bg-opacity-50'}`}
              aria-label={`Ir para imagem ${index + 1}`}
            />
          ))}
        </div>
      </div>
      
      {/* Miniaturas com rolagem horizontal em dispositivos móveis */}
      <div className="flex overflow-x-auto md:grid md:grid-cols-6 lg:grid-cols-8 gap-2 mt-4 pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {fotos.map((foto, index) => (
          <div
            key={foto.id}
            className={`relative cursor-pointer overflow-hidden rounded-lg aspect-square flex-shrink-0 w-20 md:w-auto ${index === currentIndex ? 'ring-2 ring-blue-500' : ''}`}
            onClick={() => goToSlide(index)}
          >
            <WatermarkedImage
              src={foto.url}
              alt={imovel ? generateImageAltText(imovel, foto, index, 'thumbnail') : `${titulo} - Miniatura ${index + 1}`}
              title={imovel ? generateImageTitle(imovel, foto, index) : `${titulo} - Foto ${index + 1}`}
              className="w-full h-full object-cover"
              loading={getImageLoadingStrategy(index, 'thumbnail')}
            />
          </div>
        ))}
      </div>

      {/* Modal */}
   {/* Modal */}
{isModalOpen &&
  createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-95 z-[99999] flex items-center justify-center">
      {/* Botão fechar */}
      <button
        onClick={closeModal}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-20 bg-black bg-opacity-70 p-3 rounded-full"
      >
        <X size={32} />
      </button>

      {/* Navegação */}
      {fotos.length > 1 && (
        <>
          <button
            onClick={prevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 transition-colors z-20 bg-black bg-opacity-70 p-3 rounded-full"
          >
            <ChevronLeft size={32} />
          </button>
          <button
            onClick={nextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 transition-colors z-20 bg-black bg-opacity-70 p-3 rounded-full"
          >
            <ChevronRight size={32} />
          </button>
        </>
      )}

      {/* Imagem principal ocupando a tela toda */}
        <WatermarkedImage
          src={fotos[currentIndex].url}
          alt={imovel ? generateImageAltText(imovel, fotos[currentIndex], currentIndex, 'modal') : `${titulo} - Foto ${currentIndex + 1}`}
          title={imovel ? generateImageTitle(imovel, fotos[currentIndex], currentIndex) : `${titulo} - Foto ${currentIndex + 1}`}
          className="max-w-full max-h-full object-contain"
          loading="eager"
        />

      {/* Contador */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-white text-sm bg-black bg-opacity-70 px-4 py-2 rounded-full">
        {currentIndex + 1} / {fotos.length}
      </div>
    </div>,
    document.body
  )}


    </div>
  );
}