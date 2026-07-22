import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { CardImovel } from '../components/CardImovel';
import { Filtros } from '../components/Filtros';
import { useFilter } from '../hooks/useFilter';
import { useImoveis } from '../hooks/useImoveis';
import { Loader } from 'lucide-react';

export function ImoveisInfiniteScroll() {
  const { theme } = useTheme();
  const { imoveis, loadMore, hasMore, reloadImoveis } = useImoveis();
  const { filters, filteredImoveis, updateFilter, clearFilters } = useFilter(imoveis);
  const [isLoading, setIsLoading] = useState(false);
  
  // Referência para o elemento observado pelo IntersectionObserver
  const observerRef = useRef<HTMLDivElement>(null);
  
  // Função para carregar mais imóveis quando o usuário rolar até o final da página
  const handleLoadMore = useCallback(async () => {
    if (hasMore && !isLoading) {
      setIsLoading(true);
      await loadMore();
      setIsLoading(false);
    }
  }, [hasMore, isLoading, loadMore]);

  // Configurar o IntersectionObserver para detectar quando o usuário rola até o final da lista
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          handleLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentObserver = observerRef.current;
    if (currentObserver) {
      observer.observe(currentObserver);
    }

    return () => {
      if (currentObserver) {
        observer.unobserve(currentObserver);
      }
    };
  }, [handleLoadMore]);

  // Recarregar imóveis quando os filtros mudarem
  useEffect(() => {
    reloadImoveis();
  }, [filters, reloadImoveis]);

  // Atualizar título da página
  useEffect(() => {
    document.title = `Imóveis - ${theme.siteName}`;
    
    // Cleanup: restaurar título original quando sair da página
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8" data-aos="fade-up" data-aos-duration="600">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Todos os Imóveis
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Explore nossa coleção completa de imóveis disponíveis
          </p>
        </div>

        {/* Filtros */}
        <Filtros
          filters={filters}
          onFilterChange={updateFilter}
          onClearFilters={clearFilters}
          resultCount={filteredImoveis.length}
        />

        {/* Resultados */}
        {filteredImoveis.length === 0 ? (
          <div className="text-center py-16" data-aos="fade-up" data-aos-duration="600">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Nenhum imóvel encontrado
              </h3>
              <p className="text-gray-600 mb-4">
                Tente ajustar os filtros ou limpe a busca para ver todos os imóveis disponíveis.
              </p>
              <button
                onClick={clearFilters}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Limpar Filtros
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Grid de Imóveis */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredImoveis.map((imovel) => (
                <CardImovel key={imovel.id} imovel={imovel} />
              ))}
            </div>

            {/* Elemento observado para carregar mais itens */}
            <div ref={observerRef} className="py-8 flex justify-center">
              {isLoading && (
                <div className="flex items-center space-x-2">
                  <Loader size={24} className="animate-spin text-blue-600" />
                  <span className="text-gray-600">Carregando mais imóveis...</span>
                </div>
              )}
              {!hasMore && filteredImoveis.length > 0 && (
                <p className="text-gray-500">Não há mais imóveis para carregar</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}