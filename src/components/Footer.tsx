import React from 'react';
import { Building2, Phone, Mail, MapPin, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

export function Footer() {
  const { theme } = useTheme();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo e Descrição */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              {theme.logo ? (
                <img src={theme.logo} alt={theme.siteName} className="h-8 w-8 object-contain" />
              ) : (
                <Building2 className="h-8 w-8" style={{ color: theme.primaryColor }} />
              )}
              <span className="text-xl font-bold">{theme.siteName}</span>
            </div>
            <p className="text-gray-400 leading-relaxed">
              Encontre o imóvel dos seus sonhos com a {theme.siteName}. 
              Oferecemos as melhores opções do mercado com total transparência e segurança.
            </p>
          </div>

          {/* Links Rápidos */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Links Rápidos</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="/" className="hover:text-white transition-colors">Início</a></li>
              <li><a href="/imoveis" className="hover:text-white transition-colors">Imóveis</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Sobre Nós</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contato</a></li>
            </ul>
          </div>

          {/* Informações de Contato */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contato</h3>
            <div className="space-y-3 text-gray-400">
              <div className="flex items-center space-x-2">
                <Phone size={18} className="text-blue-400" />
                <span>{theme.contactInfo.phone}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail size={18} className="text-blue-400" />
                <span>{theme.contactInfo.email}</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin size={18} className="text-blue-400" />
                <span>{theme.contactInfo.address}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-blue-400 font-mono">CNPJ:</span>
                <span>{theme.contactInfo.cnpj}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <p>&copy; 2025 CNPJ:{theme.contactInfo.cnpj}, {theme.siteName}. Todos os direitos reservados.</p>
            <Link
              to="/admin/login"
              className="flex items-center space-x-1 text-gray-500 hover:text-gray-300 transition-colors text-sm"
              title="Painel Administrativo"
            >
              <Settings size={16} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}