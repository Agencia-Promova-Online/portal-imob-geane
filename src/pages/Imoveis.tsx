import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { CardImovel } from '../components/CardImovel';
import { Filtros } from '../components/Filtros';
import { Paginacao } from '../components/Paginacao';
import { useFilter } from '../hooks/useFilter';
import { usePagination } from '../hooks/usePagination';
import { useImoveis } from '../hooks/useImoveis';

export function Imoveis() {
  const { theme } = useTheme();
  const { imoveis, isLoading } = useImoveis();
  const { filters, filteredImoveis, updateFilter, clearFilters } = useFilter(imoveis);
  
  const {
    currentPage,
    totalPages,
    paginatedItems,
    goToPage,
    hasNextPage,
    hasPrevPage
  } = usePagination(filteredImoveis, 6);

  // Atualizar título da página
  React.useEffect(() => {
    document.title = `Imóveis - ${theme.siteName}`;
    
    // Cleanup: restaurar título original quando sair da página
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-20 xl:px-32 py-8">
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
        {isLoading ? (
          <div className="animate-in fade-in duration-500">
            {/* Grid de Skeleton Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-md overflow-hidden">
                  {/* Skeleton da imagem */}
                  <div className="h-64 bg-gray-200 animate-pulse"></div>
                  
                  {/* Skeleton do conteúdo */}
                  <div className="p-6 space-y-4">
                    {/* Skeleton do título */}
                    <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                    
                    {/* Skeleton da localização */}
                    <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                    
                    {/* Skeleton das características */}
                    <div className="flex space-x-4">
                      <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                    </div>
                    
                    {/* Skeleton do preço */}
                    <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                    
                    {/* Skeleton do botão */}
                    <div className="h-10 bg-blue-200 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : filteredImoveis.length === 0 ? (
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
              {paginatedItems.map((imovel) => (
                <CardImovel key={imovel.id} imovel={imovel} />
              ))}
            </div>

            {/* Paginação */}
            <Paginacao
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={goToPage}
              hasNextPage={hasNextPage}
              hasPrevPage={hasPrevPage}
            />
          </>
        )}
      </div>
    </div>
  );
}