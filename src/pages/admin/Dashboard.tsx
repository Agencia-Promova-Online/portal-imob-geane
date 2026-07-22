import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useImoveis } from '../../hooks/useImoveis';
import { useFilter } from '../../hooks/useFilter';
import { usePagination } from '../../hooks/usePagination';
import { createUniqueSlug } from '../../utils/slugUtils';
import { SitemapGenerator } from '../../components/SitemapGenerator';

export function Dashboard() {
  const { theme } = useTheme();
  const { imoveis, deleteImovel } = useImoveis();
  const { filters, filteredImoveis, updateFilter, clearFilters } = useFilter(imoveis);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  
  const {
    currentPage,
    totalPages,
    paginatedItems,
    goToPage,
    hasNextPage,
    hasPrevPage
  } = usePagination(filteredImoveis, 10);

  // Atualizar título da página
  React.useEffect(() => {
    document.title = `Dashboard - ${theme.siteName}`;
    
    // Cleanup: restaurar título original quando sair da página
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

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

  const handleDelete = (id: string) => {
    deleteImovel(id);
    setShowDeleteModal(null);
  };

  return (
   <div className="bg-gray-50">
     <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gerenciar Imóveis</h1>
            <p className="text-gray-600 mt-2">
              {imoveis.length} imóveis cadastrados
            </p>
          </div>
          <Link
            to="/admin/imovel/novo"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            <span>Novo Imóvel</span>
          </Link>
        </div>

        {/* Filtros */}
        <div className="bg-white p-6 rounded-xl shadow-md mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="text-blue-600" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </label>
              <select
                value={filters.ordenacao}
                onChange={(e) => updateFilter('ordenacao', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Padrão</option>
                <option value="valor-asc">Menor Valor</option>
                <option value="valor-desc">Maior Valor</option>
                <option value="recente">Mais Recente</option>
                <option value="antigo">Mais Antigo</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código
              </label>
              <input
                type="text"
                placeholder="Digite o código"
                value={filters.codigo}
                onChange={(e) => updateFilter('codigo', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo
              </label>
              <select
                value={filters.tipo}
                onChange={(e) => updateFilter('tipo', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todos os tipos</option>
                <option value="apartamento">Apartamento</option>
                <option value="casa">Casa</option>
                <option value="kitnet">Kitnet</option>
                <option value="cobertura">Cobertura</option>
                <option value="sobrado">Sobrado</option>
                <option value="chacara">Chácara</option>
                <option value="fazenda">Fazenda</option>
                <option value="terreno">Terreno</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cidade
              </label>
              <input
                type="text"
                placeholder="Digite a cidade"
                value={filters.cidade}
                onChange={(e) => updateFilter('cidade', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor Mínimo
              </label>
              <input
                type="number"
                placeholder="R$ 0"
                value={filters.valorMin || ''}
                onChange={(e) => updateFilter('valorMin', Number(e.target.value))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor Máximo
              </label>
              <input
                type="number"
                placeholder="R$ 999.999"
                value={filters.valorMax || ''}
                onChange={(e) => updateFilter('valorMax', Number(e.target.value))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          {Object.values(filters).some(value => value !== '' && value !== 0) && (
            <div className="mt-4">
              <button
                onClick={clearFilters}
                className="text-red-600 hover:text-red-700 font-medium"
              >
                Limpar Filtros
              </button>
            </div>
          )}
        </div>

        {/* Tabela de Imóveis */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Imóvel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Localização
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedItems.map((imovel) => (
                  <tr key={imovel.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          className="h-12 w-12 rounded-lg object-cover"
                          src={imovel.capa || imovel.fotos[0]?.url || 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800'}
                          alt={imovel.titulo}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800';
                          }}
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                            {imovel.titulo}
                          </div>
                          <div className="text-xs text-gray-500">
                            Código: #{imovel.id}
                          </div>
                          <div className="text-sm text-gray-500">
                            {imovel.metros_quadrados}{imovel.unidade_area || 'm²'} • {imovel.quartos}q • {imovel.banheiros}b
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {capitalizeType(imovel.tipo)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {imovel.bairro}, {imovel.cidade}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      {formatPrice(imovel.valor)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <Link
                          to={`/imovel/${createUniqueSlug(imovel.titulo, imovel.id)}`}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded"
                          title="Visualizar"
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          to={`/admin/imovel/editar/${imovel.id}`}
                          className="text-yellow-600 hover:text-yellow-900 p-1 rounded"
                          title="Editar"
                          onClick={() => console.log('Dashboard - Editando imóvel ID:', imovel.id)}
                        >
                          <Edit size={16} />
                        </Link>
                        <button
                          onClick={() => setShowDeleteModal(imovel.id)}
                          className="text-red-600 hover:text-red-900 p-1 rounded"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-700">
                  Mostrando {((currentPage - 1) * 10) + 1} a {Math.min(currentPage * 10, filteredImoveis.length)} de {filteredImoveis.length} resultados
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={!hasPrevPage}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={!hasNextPage}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Próximo
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Gerador de Sitemap */}
        <div className="mt-8">
          <SitemapGenerator />
        </div>

        {/* Modal de Confirmação de Exclusão */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Confirmar Exclusão
              </h3>
              <p className="text-gray-600 mb-6">
                Tem certeza que deseja excluir este imóvel? Esta ação não pode ser desfeita.
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleDelete(showDeleteModal)}
                  className="flex-1 px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}