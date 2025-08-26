import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginacaoProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function Paginacao({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  hasNextPage, 
  hasPrevPage 
}: PaginacaoProps) {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = 5;
    
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  return (
    <div className="flex justify-center items-center space-x-2 mt-8">
      {/* Botão Anterior */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!hasPrevPage}
        className={`flex items-center space-x-1 px-3 py-2 rounded-lg font-medium transition-colors ${
          hasPrevPage
            ? 'text-blue-600 hover:bg-blue-50 border border-blue-200'
            : 'text-gray-400 cursor-not-allowed border border-gray-200'
        }`}
      >
        <ChevronLeft size={18} />
        <span>Anterior</span>
      </button>

      {/* Números das páginas */}
      <div className="flex space-x-1">
        {currentPage > 3 && (
          <>
            <button
              onClick={() => onPageChange(1)}
              className="px-3 py-2 rounded-lg font-medium text-blue-600 hover:bg-blue-50 border border-blue-200 transition-colors"
            >
              1
            </button>
            {currentPage > 4 && (
              <span className="px-3 py-2 text-gray-400">...</span>
            )}
          </>
        )}

        {getVisiblePages().map(page => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-3 py-2 rounded-lg font-medium transition-colors ${
              page === currentPage
                ? 'bg-blue-600 text-white'
                : 'text-blue-600 hover:bg-blue-50 border border-blue-200'
            }`}
          >
            {page}
          </button>
        ))}

        {currentPage < totalPages - 2 && (
          <>
            {currentPage < totalPages - 3 && (
              <span className="px-3 py-2 text-gray-400">...</span>
            )}
            <button
              onClick={() => onPageChange(totalPages)}
              className="px-3 py-2 rounded-lg font-medium text-blue-600 hover:bg-blue-50 border border-blue-200 transition-colors"
            >
              {totalPages}
            </button>
          </>
        )}
      </div>

      {/* Botão Próximo */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasNextPage}
        className={`flex items-center space-x-1 px-3 py-2 rounded-lg font-medium transition-colors ${
          hasNextPage
            ? 'text-blue-600 hover:bg-blue-50 border border-blue-200'
            : 'text-gray-400 cursor-not-allowed border border-gray-200'
        }`}
      >
        <span>Próximo</span>
        <ChevronRight size={18} />
      </button>
    </div>
  );
}