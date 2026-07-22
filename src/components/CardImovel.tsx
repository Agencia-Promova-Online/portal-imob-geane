import React from 'react';
import { Link } from 'react-router-dom';
import { Bed, Bath, Car, Square, MapPin } from 'lucide-react';
import { Imovel } from '../data/mockData';
import { createUniqueSlug } from '../utils/slugUtils';
import { generateImageAltText, generateImageTitle } from '../utils/seoUtils';
import { WatermarkedImage } from './WatermarkedImage';

interface CardImovelProps {
  imovel: Imovel;
}

export function CardImovel({ imovel }: CardImovelProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const capitalizeType = (type: string) => {
    const types: { [key: string]: string } = {
      apartamento: 'Apartamento',
      casa: 'Casa',
      kitnet: 'Kitnet',
      cobertura: 'Cobertura',
      sobrado: 'Sobrado',
      chacara: 'Chácara',
      fazenda: 'Fazenda',
      terreno: 'Terreno'
    };
    return types[type] || type;
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
      data-aos="fade-up"
      data-aos-duration="600"
    >
      {/* Imagem */}
      <div className="relative overflow-hidden">
        <WatermarkedImage
          src={imovel.capa || imovel.fotos[0]?.url || 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800'}
          alt={imovel.fotos[0] ? generateImageAltText(imovel, imovel.fotos[0], 0, 'gallery') : `${capitalizeType(imovel.tipo)} ${imovel.titulo} em ${imovel.cidade}, ${imovel.estado}`}
          title={imovel.fotos[0] ? generateImageTitle(imovel, imovel.fotos[0], 0) : `${capitalizeType(imovel.tipo)} ${imovel.titulo} - ${formatPrice(imovel.valor)}`}
          className="w-full h-48 object-cover transition-transform duration-300 hover:scale-110"
          loading="lazy"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {capitalizeType(imovel.tipo)}
          </span>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
          {imovel.titulo}
        </h3>
        
        <div className="flex items-center text-gray-500 mb-2">
          <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded">
            Código: #{imovel.id}
          </span>
        </div>
        
        <div className="flex items-center text-gray-600 mb-3">
          <MapPin size={16} className="mr-1" />
          <span className="text-sm">{imovel.bairro}, {imovel.cidade}</span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {imovel.descricao}
        </p>

        {/* Características */}
        <div className="flex justify-between items-center mb-4 text-sm text-gray-600">
          {imovel.campos_visiveis?.metros_quadrados && (
            <div className="flex items-center space-x-1">
              <Square size={16} />
              <span>{imovel.metros_quadrados}{imovel.unidade_area || 'm²'}</span>
            </div>
          )}
          {imovel.campos_visiveis?.quartos && (
            <div className="flex items-center space-x-1">
              <Bed size={16} />
              <span>{imovel.quartos}</span>
            </div>
          )}
          {imovel.campos_visiveis?.banheiros && (
            <div className="flex items-center space-x-1">
              <Bath size={16} />
              <span>{imovel.banheiros}</span>
            </div>
          )}
          {imovel.campos_visiveis?.garagem && (
            <div className="flex items-center space-x-1">
              <Car size={16} />
              <span>{imovel.garagem}</span>
            </div>
          )}
          {/* Campos Customizados */}
          {Object.entries(imovel.campos_customizados || {}).slice(0, 2).map(([key, value]) => (
            <div key={key} className="flex items-center space-x-1">
              <span className="text-xs font-medium">{key}:</span>
              <span>{value}</span>
            </div>
          ))}
        </div>

        {/* Preço e Botão */}
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-green-600">
            {formatPrice(imovel.valor)}
          </div>
          <Link
            to={`/imovel/${createUniqueSlug(imovel.titulo, imovel.id)}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
          >
            Ver Detalhes
          </Link>
        </div>
      </div>
    </div>
  );
}