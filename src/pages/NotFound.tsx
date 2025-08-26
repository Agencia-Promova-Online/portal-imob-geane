import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export function NotFound() {
  const { theme } = useTheme();

  // Atualizar título da página
  React.useEffect(() => {
    document.title = `Página Não Encontrada - ${theme.siteName}`;
    
    // Cleanup: restaurar título original quando sair da página
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  return (
    <div className="min-h-screen pt-20 flex items-center justify-center bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto" data-aos="fade-up" data-aos-duration="800">
          {/* 404 Illustration */}
          <div className="mb-8">
            <div className="text-9xl font-bold text-blue-100 mb-4">404</div>
            <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <Search className="text-blue-400" size={64} />
            </div>
          </div>

          {/* Error Message */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Página Não Encontrada
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Oops! Parece que você se perdeu. A página que você está procurando 
            não existe ou foi movida para outro local.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/"
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-8 py-4 rounded-lg font-medium hover:bg-blue-700 transition-colors transform hover:scale-105"
            >
              <Home size={20} />
              <span>Voltar ao Início</span>
            </Link>
            
            <Link
              to="/imoveis"
              className="inline-flex items-center space-x-2 bg-white text-blue-600 border-2 border-blue-600 px-8 py-4 rounded-lg font-medium hover:bg-blue-50 transition-colors transform hover:scale-105"
            >
              <Search size={20} />
              <span>Ver Imóveis</span>
            </Link>
          </div>

          {/* Help Text */}
          <div className="mt-12 p-6 bg-white rounded-xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Precisa de ajuda?
            </h3>
            <p className="text-gray-600 mb-4">
              Se você chegou aqui através de um link em nosso site, 
              por favor, entre em contato conosco para que possamos corrigir o problema.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 text-sm text-gray-600 justify-center">
              <span>📧 contato@imovelpro.com</span>
              <span className="hidden sm:inline">•</span>
              <span>📱 (11) 99999-9999</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}