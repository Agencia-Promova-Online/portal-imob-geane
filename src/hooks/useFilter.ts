import { useState, useMemo } from 'react';
import { Imovel } from '../data/mockData';

export interface FilterOptions {
  tipo: string;
  cidade: string;
  bairro: string;
  codigo: string;
  valorMin: number;
  valorMax: number;
  ordenacao: string;
  searchTerm: string;
}

export function useFilter(imoveis: Imovel[]) {
  const [filters, setFilters] = useState<FilterOptions>({
    tipo: '',
    cidade: '',
    bairro: '',
    codigo: '',
    valorMin: 0,
    valorMax: 0,
    ordenacao: '',
    searchTerm: ''
  });

  const filteredImoveis = useMemo(() => {
    let filtered = imoveis.filter(imovel => {
      // Pesquisa unificada (mobile)
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        const matchesUnified = 
          imovel.titulo.toLowerCase().includes(searchLower) ||
          imovel.id.toLowerCase().includes(searchLower) ||
          imovel.tipo.toLowerCase().includes(searchLower) ||
          imovel.cidade.toLowerCase().includes(searchLower) ||
          imovel.bairro.toLowerCase().includes(searchLower) ||
          imovel.estado.toLowerCase().includes(searchLower) ||
          imovel.descricao.toLowerCase().includes(searchLower);
        
        if (!matchesUnified) return false;
      }
      
      // Filtros específicos (desktop)
      const matchesTipo = !filters.tipo || imovel.tipo === filters.tipo;
      const matchesCidade = !filters.cidade || imovel.cidade.toLowerCase().includes(filters.cidade.toLowerCase());
      const matchesBairro = !filters.bairro || imovel.bairro.toLowerCase().includes(filters.bairro.toLowerCase());
      const matchesCodigo = !filters.codigo || imovel.id.toLowerCase().includes(filters.codigo.toLowerCase());
      const matchesValorMin = !filters.valorMin || imovel.valor >= filters.valorMin;
      const matchesValorMax = !filters.valorMax || imovel.valor <= filters.valorMax;

      return matchesTipo && matchesCidade && matchesBairro && matchesCodigo && matchesValorMin && matchesValorMax;
    });

    // Aplicar ordenação
    if (filters.ordenacao) {
      filtered = [...filtered].sort((a, b) => {
        switch (filters.ordenacao) {
          case 'valor-asc':
            return a.valor - b.valor;
          case 'valor-desc':
            return b.valor - a.valor;
          case 'recente':
            return parseInt(b.id) - parseInt(a.id);
          case 'antigo':
            return parseInt(a.id) - parseInt(b.id);
          default:
            return 0;
        }
      });
    }

    return filtered;
  }, [imoveis, filters]);

  const updateFilter = (key: keyof FilterOptions, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      tipo: '',
      cidade: '',
      bairro: '',
      codigo: '',
      valorMin: 0,
      valorMax: 0,
      ordenacao: '',
      searchTerm: ''
    });
  };

  return {
    filters,
    filteredImoveis,
    updateFilter,
    clearFilters
  };
}