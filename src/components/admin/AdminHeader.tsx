import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Building2, LogOut, Settings, Plus, List, Home, BookOpen, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export function AdminHeader() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => {
    return location.pathname === path ? 'text-white bg-white/20' : 'text-white/80 hover:text-white hover:bg-white/10';
  };

  const navigationItems = [
    { path: '/', icon: Home, label: 'Site' },
    { path: '/admin', icon: List, label: 'Imóveis' },
    { path: '/admin/imovel/novo', icon: Plus, label: 'Novo' },
    { path: '/admin/blog', icon: BookOpen, label: 'Blog' },
    { path: '/admin/configuracoes', icon: Settings, label: 'Config' },
  ];

  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Desktop Header */}
      <header className="bg-gray-900 text-white shadow-lg">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              <Link to="/admin" className="flex items-center space-x-2">
                {theme.logo ? (
                  <img src={theme.logo} alt={theme.siteName} className="h-8 w-8 object-contain" />
                ) : (
                  <Building2 className="h-8 w-8" style={{ color: theme.primaryColor }} />
                )}
                <span className="text-xl font-bold hidden sm:block">{theme.siteName} - Admin</span>
                <span className="text-lg font-bold sm:hidden">Admin</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-4">
              {navigationItems.map(({ path, icon: Icon, label }) => (
                <Link 
                  key={path}
                  to={path} 
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md font-medium transition-colors ${isActive(path)}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>

            {/* Desktop User Menu */}
            <div className="hidden md:flex items-center space-x-4">
              <span className="text-sm text-white/80">Olá, {user?.name}</span>
              <button
                onClick={logout}
                className="flex items-center space-x-1 text-white/80 hover:text-white transition-colors"
              >
                <LogOut size={18} />
                <span>Sair</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center space-x-2">
              <span className="text-sm text-white/80 hidden xs:block">{user?.name}</span>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Dropdown Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-700">
              <nav className="flex flex-col space-y-2">
                {navigationItems.map(({ path, icon: Icon, label }) => (
                  <Link 
                    key={path}
                    to={path} 
                    className={`flex items-center space-x-3 px-3 py-3 rounded-md font-medium transition-colors ${isActive(path)}`}
                    onClick={handleNavClick}
                  >
                    <Icon size={20} />
                    <span>{label}</span>
                  </Link>
                ))}
                
                {/* Mobile User Actions */}
                <div className="border-t border-gray-700 pt-4 mt-4">
                  <div className="px-3 py-2 text-sm text-white/60">
                    Logado como: {user?.name}
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center space-x-3 px-3 py-3 rounded-md font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors w-full"
                  >
                    <LogOut size={20} />
                    <span>Sair</span>
                  </button>
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation (Alternative - commented out) */}
      {/* 
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-gray-900 text-white border-t border-gray-700 z-40">
        <div className="grid grid-cols-5 h-16">
          {navigationItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
                location.pathname === path 
                  ? 'text-white bg-white/20' 
                  : 'text-white/60 hover:text-white'
              }`}
              onClick={handleNavClick}
            >
              <Icon size={18} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </div>
      */}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}