import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Building2, Menu, X, BookOpen, Users } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

export function Header() {
  const location = useLocation();
  const { theme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isActive = (path: string) => {
    return location.pathname === path ? 'text-white font-semibold' : 'text-white/80 hover:text-white';
  };

  return (
    <header className="fixed top-0 w-full z-50 transition-all duration-300">
      <div className="shadow-2xl backdrop-blur-md" style={{ backgroundColor: `${theme.secondaryColor}` }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            {theme.logoHorizontal ? (
              <img src={theme.logoHorizontal} alt={theme.siteName} className="h-8 object-contain" />
            ) : (
              <Building2 className="h-8 w-8" style={{ color: theme.primaryColor }} />
            )}
            {/* <span className="text-xl font-bold text-gray-900">{theme.siteName}</span> */}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link 
              to="/" 
              className={`flex items-center space-x-1 font-medium transition-colors ${isActive('/')}`}
            >
              <Home size={18} />
              <span>Início</span>
            </Link>
            <Link 
              to="/imoveis" 
              className={`flex items-center space-x-1 font-medium transition-colors ${isActive('/imoveis')}`}
            >
              <Building2 size={18} />
              <span>Imóveis</span>
            </Link>
            <Link 
              to="/blog" 
              className={`flex items-center space-x-1 font-medium transition-colors ${isActive('/blog')}`}
            >
              <BookOpen size={18} />
              <span>Blog</span>
            </Link>
            <Link 
              to="/sobre-nos" 
              className={`flex items-center space-x-1 font-medium transition-colors ${isActive('/sobre-nos')}`}
            >
              <Users size={18} />
              <span>Sobre Nós</span>
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-white"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-white/20">
              <nav className="flex flex-col space-y-4">
              <Link 
                to="/" 
                className={`flex items-center space-x-2 font-medium transition-colors ${isActive('/')}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <Home size={18} />
                <span>Início</span>
              </Link>
              <Link 
                to="/imoveis" 
                className={`flex items-center space-x-2 font-medium transition-colors ${isActive('/imoveis')}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <Building2 size={18} />
                <span>Imóveis</span>
              </Link>
              <Link 
                to="/blog" 
                className={`flex items-center space-x-2 font-medium transition-colors ${isActive('/blog')}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <BookOpen size={18} />
                <span>Blog</span>
              </Link>
              <Link 
                to="/sobre-nos" 
                className={`flex items-center space-x-2 font-medium transition-colors ${isActive('/sobre-nos')}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <Users size={18} />
                <span>Sobre Nós</span>
              </Link>
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}