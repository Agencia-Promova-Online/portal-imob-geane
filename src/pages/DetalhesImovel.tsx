import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bed, Bath, Car, Square, MapPin, Calendar } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { GaleriaFotos } from '../components/GaleriaFotos';
import { MapaIframe } from '../components/MapaIframe';
import { VideoEmbed } from '../components/VideoEmbed';
import { FormContato } from '../components/FormContato';
import { useImoveis } from '../hooks/useImoveis';

export function DetalhesImovel() {
  const { theme } = useTheme();
  const { id } = useParams<{ id: string }>();
  const { getImovelById } = useImoveis();
  const imovel = getImovelById(id || '');

  // Atualizar título da página com nome do imóvel
  React.useEffect(() => {
    if (imovel) {
      document.title = `${imovel.titulo} - ${theme.siteName}`;
    }
    
    // Cleanup: restaurar título original quando sair da página
    return () => {
      document.title = theme.siteName;
    };
  }, [imovel, theme.siteName]);

  if (!imovel) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Imóvel não encontrado</h1>
          <Link
            to="/imoveis"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Voltar aos Imóveis</span>
          </Link>
        </div>
      </div>
    );
  }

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
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6" data-aos="fade-right" data-aos-duration="600">
          <Link
            to="/imoveis"
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Voltar aos Imóveis</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Conteúdo Principal */}
          <div className="lg:col-span-2 space-y-8">
            {/* Informações Principais */}
            <div className="bg-white p-6 rounded-xl shadow-md" data-aos="fade-up" data-aos-duration="600">
              <div className="flex flex-wrap items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {imovel.titulo}
                  </h1>
                  <div className="flex items-center text-gray-500 mb-2">
                    <span className="text-sm font-medium">Código: #{imovel.id}</span>
                  </div>
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin size={18} className="mr-2" />
                    <span>{imovel.bairro}, {imovel.cidade} - {imovel.estado}</span>
                  </div>
                  <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                    {capitalizeType(imovel.tipo)}
                  </span>
                </div>
                <div className="text-right mt-4 lg:mt-0">
                  <div className="text-3xl font-bold text-green-600">
                    {formatPrice(imovel.valor)}
                  </div>
                </div>
              </div>

              {/* Características */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                {imovel.campos_visiveis?.metros_quadrados && (
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                      <Square className="text-blue-600" size={20} />
                    </div>
                    <div className="text-lg font-semibold text-gray-900">{imovel.metros_quadrados}m²</div>
                    <div className="text-sm text-gray-600">Área</div>
                  </div>
                )}
                {imovel.campos_visiveis?.quartos && (
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-2">
                      <Bed className="text-green-600" size={20} />
                    </div>
                    <div className="text-lg font-semibold text-gray-900">{imovel.quartos}</div>
                    <div className="text-sm text-gray-600">Quartos</div>
                  </div>
                )}
                {imovel.campos_visiveis?.banheiros && (
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-2">
                      <Bath className="text-yellow-600" size={20} />
                    </div>
                    <div className="text-lg font-semibold text-gray-900">{imovel.banheiros}</div>
                    <div className="text-sm text-gray-600">Banheiros</div>
                  </div>
                )}
                {imovel.campos_visiveis?.garagem && (
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mx-auto mb-2">
                      <Car className="text-purple-600" size={20} />
                    </div>
                    <div className="text-lg font-semibold text-gray-900">{imovel.garagem}</div>
                    <div className="text-sm text-gray-600">Vagas</div>
                  </div>
                )}
                {/* Campos Customizados */}
                {Object.entries(imovel.campos_customizados || {}).map(([key, value]) => (
                  <div key={key} className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-full mx-auto mb-2">
                      <span className="text-indigo-600 font-bold text-sm">{key.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="text-lg font-semibold text-gray-900">{value}</div>
                    <div className="text-sm text-gray-600">{key}</div>
                  </div>
                ))}
              </div>

              {/* Descrição */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Descrição</h2>
                <p className="text-gray-700 leading-relaxed text-lg">
                  {imovel.descricao}
                </p>
              </div>
            </div>

            {/* Galeria de Fotos */}
            <GaleriaFotos fotos={imovel.fotos} titulo={imovel.titulo} />

            {/* Vídeo */}
            <VideoEmbed linkVideo={imovel.link_video} titulo={imovel.titulo} />

            {/* Mapa */}
            <MapaIframe linkLocalizacao={imovel.link_localizacao} titulo={imovel.titulo} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Resumo do Imóvel */}
            <div className="bg-white p-6 rounded-xl shadow-md sticky top-24" data-aos="fade-left" data-aos-duration="600">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Resumo do Imóvel</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tipo:</span>
                  <span className="font-semibold">{capitalizeType(imovel.tipo)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Área:</span>
                  <span className="font-semibold">{imovel.campos_visiveis?.metros_quadrados ? `${imovel.metros_quadrados}m²` : 'N/A'}</span>
                </div>
                {imovel.campos_visiveis?.quartos && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Quartos:</span>
                  <span className="font-semibold">{imovel.quartos}</span>
                </div>
                )}
                {imovel.campos_visiveis?.banheiros && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Banheiros:</span>
                  <span className="font-semibold">{imovel.banheiros}</span>
                </div>
                )}
                {imovel.campos_visiveis?.garagem && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Garagem:</span>
                  <span className="font-semibold">{imovel.garagem} vagas</span>
                </div>
                )}
                {/* Campos Customizados no Resumo */}
                {Object.entries(imovel.campos_customizados || {}).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-600">{key}:</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t pt-3">
                  <span className="text-gray-600">Localização:</span>
                  <span className="font-semibold text-right">{imovel.bairro}, {imovel.cidade}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="text-center">
                  <span className="text-sm text-gray-600 block mb-1">Valor do Imóvel</span>
                  <span className="text-3xl font-bold text-green-600">
                    {formatPrice(imovel.valor)}
                  </span>
                </div>
              </div>
            </div>

            {/* Formulário de Contato */}
            <FormContato imovelId={imovel.id} imovelTitulo={imovel.titulo} />
          </div>
        </div>
      </div>
    </div>
  );
}