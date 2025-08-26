import React, { useState } from 'react';
import { Search, Filter, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { FilterOptions } from '../hooks/useFilter';

interface FiltrosProps {
  filters: FilterOptions;
  onFilterChange: (key: keyof FilterOptions, value: string | number) => void;
  onClearFilters: () => void;
  resultCount?: number;
}

export function Filtros({ filters, onFilterChange, onClearFilters, resultCount }: FiltrosProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const tiposImoveis = [
    { value: '', label: 'Todos os tipos' },
    { value: 'apartamento', label: 'Apartamento' },
    { value: 'casa', label: 'Casa' },
    { value: 'kitnet', label: 'Kitnet' },
    { value: 'cobertura', label: 'Cobertura' },
    { value: 'sobrado', label: 'Sobrado' },
    { value: 'chacara', label: 'Chácara' },
    { value: 'fazenda', label: 'Fazenda' },
    { value: 'terreno', label: 'Terreno' },
  ];

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== '' && value !== 0
  ) || searchTerm !== '';

  // Função para pesquisa unificada
  const handleUnifiedSearch = (value: string) => {
    setSearchTerm(value);
    
    // Limpar filtros específicos quando usar pesquisa unificada
    onFilterChange('codigo', '');
    onFilterChange('cidade', '');
    onFilterChange('bairro', '');
    onFilterChange('tipo', '');
    
    // Aplicar pesquisa em múltiplos campos
    // A lógica de filtro será atualizada no useFilter para suportar pesquisa unificada
    onFilterChange('searchTerm' as keyof FilterOptions, value);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    onClearFilters();
  };

  return (
    <div 
      className="bg-white p-4 md:p-6 rounded-xl shadow-md mb-8"
      data-aos="fade-down"
      data-aos-duration="600"
    >
      {/* Header dos Filtros */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Search className="text-blue-600" size={20} />
          <h2 className="text-lg font-semibold text-gray-900 hidden md:block">Filtros de Busca</h2>
          <h2 className="text-lg font-semibold text-gray-900 md:hidden">Buscar</h2>
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="flex items-center space-x-1 text-red-600 hover:text-red-700 transition-colors"
          >
            <X size={16} />
            <span className="text-sm font-medium">Limpar</span>
          </button>
        )}
      </div>

      {/* Mobile: Barra de Pesquisa Unificada + Botão Filtros */}
      <div className="md:hidden space-y-4">
        {/* Barra de Pesquisa Principal */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Pesquisar por código, título, cidade, bairro..."
            value={searchTerm}
            onChange={(e) => handleUnifiedSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-base"
          />
        </div>

        {/* Botão Filtros Avançados */}
        <div className="flex space-x-2">
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-colors ${
              showAdvancedFilters || (filters.valorMin > 0 || filters.valorMax > 0 || filters.ordenacao)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <SlidersHorizontal size={18} />
            <span>Filtros</span>
            <ChevronDown 
              size={16} 
              className={`transform transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`}
            />
          </button>
          
          {resultCount !== undefined && (
            <div className="flex items-center px-4 py-3 bg-blue-50 text-blue-800 rounded-lg">
              <span className="font-medium text-sm">{resultCount} encontrados</span>
            </div>
          )}
        </div>

        {/* Filtros Avançados (Expansível) */}
        {showAdvancedFilters && (
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg border">
            <h3 className="font-medium text-gray-900 text-sm">Filtros Avançados</h3>
            
            {/* Valor */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor Mínimo
                </label>
                <input
                  type="number"
                  placeholder="R$ 0"
                  value={filters.valorMin || ''}
                  onChange={(e) => onFilterChange('valorMin', Number(e.target.value))}
                  className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor Máximo
                </label>
                <input
                  type="number"
                  placeholder="R$ 999.999"
                  value={filters.valorMax || ''}
                  onChange={(e) => onFilterChange('valorMax', Number(e.target.value))}
                  className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Ordenação */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ordenar por
              </label>
              <select
                value={filters.ordenacao}
                onChange={(e) => onFilterChange('ordenacao', e.target.value)}
                className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Padrão</option>
                <option value="valor-asc">Menor Valor</option>
                <option value="valor-desc">Maior Valor</option>
                <option value="recente">Mais Recente</option>
                <option value="antigo">Mais Antigo</option>
              </select>
            </div>

            {/* Tipo (Mobile) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Imóvel
              </label>
              <select
                value={filters.tipo}
                onChange={(e) => onFilterChange('tipo', e.target.value)}
                className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {tiposImoveis.map(tipo => (
                  <option key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Desktop: Layout Original */}
      <div className="hidden md:block">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
          {/* Ordenação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ordenar por
            </label>
            <select
              value={filters.ordenacao}
              onChange={(e) => onFilterChange('ordenacao', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="">Padrão</option>
              <option value="valor-asc">Menor Valor</option>
              <option value="valor-desc">Maior Valor</option>
              <option value="recente">Mais Recente</option>
              <option value="antigo">Mais Antigo</option>
            </select>
          </div>

          {/* Código */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Código do Imóvel
            </label>
            <input
              type="text"
              placeholder="Digite o código"
              value={filters.codigo}
              onChange={(e) => onFilterChange('codigo', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Tipo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Imóvel
            </label>
            <select
              value={filters.tipo}
              onChange={(e) => onFilterChange('tipo', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              {tiposImoveis.map(tipo => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
          </div>

          {/* Cidade */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cidade
            </label>
            <input
              type="text"
              placeholder="Digite a cidade"
              value={filters.cidade}
              onChange={(e) => onFilterChange('cidade', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Bairro */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bairro
            </label>
            <input
              type="text"
              placeholder="Digite o bairro"
              value={filters.bairro}
              onChange={(e) => onFilterChange('bairro', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Valor Mínimo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor Mínimo
            </label>
            <input
              type="number"
              placeholder="R$ 0"
              value={filters.valorMin || ''}
              onChange={(e) => onFilterChange('valorMin', Number(e.target.value))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Valor Máximo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor Máximo
            </label>
            <input
              type="number"
              placeholder="R$ 999.999"
              value={filters.valorMax || ''}
              onChange={(e) => onFilterChange('valorMax', Number(e.target.value))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Contador de Resultados Desktop */}
        {resultCount !== undefined && (
          <div className="mt-4 text-sm text-gray-600">
            <span className="font-medium">{resultCount}</span> imóveis encontrados
          </div>
        )}
      </div>
    </div>
  );
}