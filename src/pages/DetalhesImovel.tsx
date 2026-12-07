import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bed, Bath, Car, Square, MapPin, Calendar, Share2, MessageCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { GaleriaFotos } from '../components/GaleriaFotos';
import { MapaIframe } from '../components/MapaIframe';
import { VideoEmbed } from '../components/VideoEmbed';
import { FormContato } from '../components/FormContato';

import { SEOHead, generatePropertySchema } from '../components/SEOHead';
import { useImoveis } from '../hooks/useImoveis';
import { Imovel } from '../data/mockData';
import { extractIdFromSlug } from '../utils/slugUtils';
import { extractGoogleMapsUrl, extractYouTubeUrl } from '../utils/embedUtils';
import { formatCurrency, formatSalePrice } from '../utils/propertyDisplay';

export function DetalhesImovel() {
  const { theme } = useTheme();
  const { id: slugParam } = useParams<{ id: string }>();
  const { getImovelById } = useImoveis();
  const [imovel, setImovel] = useState<Imovel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Função otimizada para carregar imóvel
  const loadImovel = useCallback(async () => {
    if (!slugParam) {
      setError('Parâmetro do imóvel não fornecido');
      setIsLoading(false);
      return;
    }
    
    // Extrair ID do slug
    const id = extractIdFromSlug(slugParam);
    if (!id) {
      setError('ID do imóvel não encontrado na URL');
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const imovelData = await getImovelById(id);
      if (imovelData) {
        setImovel(imovelData);
      } else {
        setError('Imóvel não encontrado');
      }
    } catch (err) {
      console.error('Erro ao carregar imóvel:', err);
      setError('Erro ao carregar dados do imóvel');
    } finally {
      setIsLoading(false);
    }
  }, [slugParam]); // Removida dependência getImovelById para evitar re-renderizações
  
  // Carregar imóvel quando o componente montar ou o ID mudar
  useEffect(() => {
    loadImovel();
  }, [loadImovel]);

  // Atualizar título da página com nome do imóvel
  useEffect(() => {
    if (imovel) {
      document.title = `${imovel.titulo} - ${theme.siteName}`;
    }
    
    // Cleanup: restaurar título original quando sair da página
    return () => {
      document.title = theme.siteName;
    };
  }, [imovel, theme.siteName]);

  // Exibir estado de carregamento com animação skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 animate-in fade-in duration-500">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Skeleton do cabeçalho */}
          <div className="mb-8">
            <div className="h-4 bg-gray-200 rounded w-32 mb-4 animate-pulse"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2 animate-pulse"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Skeleton da galeria */}
            <div className="lg:col-span-2">
              <div className="h-96 bg-gray-200 rounded-lg mb-4 animate-pulse"></div>
              <div className="grid grid-cols-4 gap-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-20 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </div>
            
            {/* Skeleton do formulário */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4 animate-pulse"></div>
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
                  ))}
                </div>
                <div className="h-12 bg-blue-200 rounded mt-4 animate-pulse"></div>
              </div>
            </div>
          </div>
          
          {/* Skeleton das informações */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-6 bg-gray-200 rounded w-1/3 animate-pulse"></div>
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Exibir mensagem de erro com transição suave
  if (error || !imovel) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center animate-in fade-in duration-300">
        <div className="text-center bg-white p-8 rounded-lg shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Imóvel não encontrado'}</h1>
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

  // Gerar URL atual para SEO
  const currentUrl = window.location.href;
  const propertySchema = generatePropertySchema(imovel, currentUrl);
  const areaTotal = imovel.area_total ?? imovel.metros_quadrados;
  const normalizedVideoUrl = extractYouTubeUrl(imovel.link_video || '');
  const normalizedMapUrl = extractGoogleMapsUrl(imovel.link_localizacao || '');
  const rawWhatsappPhone = (theme.contactInfo.phone || '').replace(/\D/g, '');
  const whatsappPhone = rawWhatsappPhone.startsWith('55') ? rawWhatsappPhone : `55${rawWhatsappPhone}`;
  const whatsappMessage = encodeURIComponent(
    [
      'Olá! Tenho interesse neste imóvel.',
      '',
      `Imóvel: ${imovel.titulo}`,
      `Valor: ${formatSalePrice(imovel)}`,
      `Localização: ${imovel.bairro}, ${imovel.cidade} - ${imovel.estado}`,
      `Link: ${currentUrl}`
    ].join('\n')
  );
  const whatsappHref = rawWhatsappPhone ? `https://wa.me/${whatsappPhone}?text=${whatsappMessage}` : '#';

  // Função para compartilhar
  const handleShare = async () => {
    const shareData = {
      title: imovel.titulo,
      text: `Confira este imóvel: ${imovel.titulo} - ${formatSalePrice(imovel)}`,
      url: currentUrl
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback: copiar URL para clipboard
        await navigator.clipboard.writeText(currentUrl);
        alert('Link copiado para a área de transferência!');
      }
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
      // Fallback: copiar URL para clipboard
      try {
        await navigator.clipboard.writeText(currentUrl);
        alert('Link copiado para a área de transferência!');
      } catch (clipboardError) {
        console.error('Erro ao copiar para clipboard:', clipboardError);
      }
    }
  };

  return (
    <>
      {/* SEO Meta Tags */}
      <SEOHead imovel={imovel} url={currentUrl} />
      
      {/* Schema Markup JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(propertySchema) }}
      />
      
      <div className="min-h-screen animate-in fade-in duration-300">
        {/* Galeria de Fotos - Posicionada logo abaixo do header, com altura reduzida para mostrar parte do conteúdo */}
      
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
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
            <div className="pt-6 w-full">
        <GaleriaFotos fotos={imovel.fotos} titulo={imovel.titulo} imovel={imovel} />
      </div>
            {/* Informações Principais */}
            <div className="bg-white p-6 rounded-xl shadow-md" data-aos="fade-up" data-aos-duration="600">
              <button
                      onClick={handleShare}
                      className="mb-4 flex items-center space-x-2 text-white rounded-lg transition-colors"
                      title="Compartilhar imóvel"
                      style={{color:`${theme.secondaryColor}`}}
                    >
                      <Share2 size={24} />
                      <span className="hidden sm:inline">Compartilhar</span>

                    </button>
              <div className="mb-4">
                {/* Layout Mobile - Elementos em coluna */}
                <div className="block lg:hidden space-y-3">
                  <h1 className="text-3xl font-bold text-gray-900">
                    {imovel.titulo}
                  </h1>
                  <div className="flex items-center text-gray-500">
                    <span className="text-sm font-medium">Código: #{imovel.id}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin size={18} className="mr-2" />
                    <span>{imovel.bairro}, {imovel.cidade} - {imovel.estado}</span>
                  </div>
                  <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                    {capitalizeType(imovel.tipo)}
                  </span>
                  <div className="text-3xl font-bold text-green-600">
                    {formatSalePrice(imovel)}
                  </div>
                </div>

                {/* Layout Desktop - Valor ao lado do título */}
                <div className="hidden lg:flex lg:flex-wrap lg:items-start lg:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h1 className="text-3xl font-bold text-gray-900">
                        {imovel.titulo}
                      </h1>
                    </div>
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
                      {formatSalePrice(imovel)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Características */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                {imovel.campos_visiveis?.metros_quadrados && (imovel.area_privativa || areaTotal) && (
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                      <Square className="text-blue-600" size={20} />
                    </div>
                    <div className="text-lg font-semibold text-gray-900">
                      {imovel.area_privativa ? `${imovel.area_privativa} priv. · ` : ''}
                      {areaTotal}{imovel.unidade_area || 'm²'} total
                    </div>
                    <div className="text-sm text-gray-600">Área</div>
                  </div>
                )}
                {imovel.campos_visiveis?.quartos && imovel.quartos > 0 && (
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-2">
                      <Bed className="text-green-600" size={20} />
                    </div>
                    <div className="text-lg font-semibold text-gray-900">{imovel.quartos}</div>
                    <div className="text-sm text-gray-600">Quartos</div>
                  </div>
                )}
                {imovel.campos_visiveis?.banheiros && imovel.banheiros > 0 && (
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-2">
                      <Bath className="text-yellow-600" size={20} />
                    </div>
                    <div className="text-lg font-semibold text-gray-900">{imovel.banheiros}</div>
                    <div className="text-sm text-gray-600">Banheiros</div>
                  </div>
                )}
                {imovel.campos_visiveis?.garagem && imovel.garagem > 0 && (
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
                <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                  {imovel.descricao}
                </p>
              </div>
            </div>

            {/* Vídeo */}
            {normalizedVideoUrl && (
              <VideoEmbed linkVideo={normalizedVideoUrl} titulo={imovel.titulo} />
            )}

            {/* Mapa */}
            {normalizedMapUrl && (
              <MapaIframe linkLocalizacao={normalizedMapUrl} titulo={imovel.titulo} />
            )}

            
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Resumo do Imóvel */}
            <div className="bg-white mt-10 mb-20 p-6 rounded-xl shadow-md " data-aos="fade-left" data-aos-duration="600" style={{borderWidth:"1px",borderColor:`${theme.primaryColor}`, backgroundColor:`${theme.primaryColor}00`,}}>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Resumo do Imóvel</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tipo:</span>
                  <span className="font-semibold">{capitalizeType(imovel.tipo)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Área:</span>
                  <span className="font-semibold">
                    {imovel.campos_visiveis?.metros_quadrados
                      ? `${imovel.area_privativa ? `${imovel.area_privativa} priv. · ` : ''}${areaTotal}${imovel.unidade_area || 'm²'} total`
                      : 'N/A'}
                  </span>
                </div>
                {(imovel.valor_aluguel_na || imovel.valor_aluguel != null) && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Aluguel:</span>
                    <span className="font-semibold">
                      {imovel.valor_aluguel_na ? 'N/A' : formatCurrency(imovel.valor_aluguel || 0)}
                    </span>
                  </div>
                )}
                {(imovel.condominio_na || imovel.condominio != null) && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Condomínio:</span>
                    <span className="font-semibold">
                      {imovel.condominio_na ? 'N/A' : formatCurrency(imovel.condominio || 0)}
                    </span>
                  </div>
                )}
                {(imovel.iptu_na || imovel.iptu != null) && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">IPTU:</span>
                    <span className="font-semibold">
                      {imovel.iptu_na ? 'N/A' : formatCurrency(imovel.iptu || 0)}
                    </span>
                  </div>
                )}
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
                  <span className="text-sm text-gray-600 block mb-1">Valor de venda</span>
                  <span className="text-3xl font-bold text-green-600">
                    {formatSalePrice(imovel)}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="overflow-hidden rounded-[28px] border border-green-100 bg-[linear-gradient(135deg,#ffffff,#f0fdf4)] shadow-[0_18px_50px_rgba(34,197,94,0.12)]"
              data-aos="fade-left"
              data-aos-duration="600"
            >
              <div className="p-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-green-700">
                  <MessageCircle size={14} />
                  Atendimento rápido
                </div>
                <h3 className="mt-5 text-2xl font-black leading-tight text-gray-950">
                  Fale com a imobiliária pelo WhatsApp
                </h3>
                <div className="mt-5 rounded-[22px] border border-green-100 bg-white/90 p-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Mensagem automática</div>
                  <div className="mt-3 space-y-2 text-sm text-gray-700">
                    <p><strong>Imóvel:</strong> {imovel.titulo}</p>
                    <p><strong>Valor:</strong> {formatSalePrice(imovel)}</p>
                    <p><strong>Localização:</strong> {imovel.bairro}, {imovel.cidade} - {imovel.estado}</p>
                  </div>
                </div>

                <a
                  href={rawWhatsappPhone ? whatsappHref : undefined}
                  target={rawWhatsappPhone ? '_blank' : undefined}
                  rel={rawWhatsappPhone ? 'noreferrer' : undefined}
                  aria-disabled={!rawWhatsappPhone}
                  className={`mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-center text-sm font-bold text-white shadow-[0_20px_40px_rgba(34,197,94,0.22)] transition-transform hover:scale-[1.01] ${rawWhatsappPhone ? 'bg-[#25D366] hover:bg-[#1fb95a]' : 'pointer-events-none bg-gray-400 opacity-60'}`}
                >
                  <MessageCircle size={20} />
                  <span>{rawWhatsappPhone ? 'Conversar via WhatsApp' : 'Telefone da empresa não configurado'}</span>
                </a>
              </div>
            </div>

            {/* Formulário de Contato */}
            <FormContato  imovelId={imovel.id} imovelTitulo={imovel.titulo} />

          </div>
        </div>
      </div>
    </div>
    </>
  );
}
