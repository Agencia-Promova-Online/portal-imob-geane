import React, { useState } from 'react';
import { Download, Globe, BarChart3, MapPin, Home } from 'lucide-react';
import { useImoveis } from '../hooks/useImoveis';
import { generateSitemap, downloadSitemap, getSitemapStats, generateSitemapByType, generateSitemapByCity } from '../utils/sitemapGenerator';

export function SitemapGenerator() {
  const { imoveis } = useImoveis();
  const [baseUrl, setBaseUrl] = useState('https://seusite.com');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const stats = getSitemapStats(imoveis);
  const cities = [...new Set(imoveis.map(imovel => imovel.cidade))].sort();
  const types = [...new Set(imoveis.map(imovel => imovel.tipo))].sort();

  const handleGenerateSitemap = async (type: 'all' | 'by-type' | 'by-city' = 'all') => {
    setIsGenerating(true);
    
    try {
      switch (type) {
        case 'by-type':
          if (selectedType) {
            downloadSitemap(imoveis.filter(i => i.tipo === selectedType), baseUrl);
          }
          break;
        case 'by-city':
          if (selectedCity) {
            downloadSitemap(imoveis.filter(i => i.cidade === selectedCity), baseUrl);
          }
          break;
        default:
          downloadSitemap(imoveis, baseUrl);
      }
    } catch (error) {
      console.error('Erro ao gerar sitemap:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreviewSitemap = () => {
    const sitemapContent = generateSitemap(imoveis, baseUrl);
    const newWindow = window.open();
    if (newWindow) {
      newWindow.document.write(`
        <html>
          <head>
            <title>Preview do Sitemap</title>
            <style>
              body { font-family: monospace; padding: 20px; background: #f5f5f5; }
              pre { background: white; padding: 20px; border-radius: 8px; overflow-x: auto; }
            </style>
          </head>
          <body>
            <h1>Preview do Sitemap.xml</h1>
            <pre>${sitemapContent.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
          </body>
        </html>
      `);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <div className="flex items-center space-x-3 mb-6">
        <Globe className="text-blue-600" size={24} />
        <h2 className="text-xl font-bold text-gray-900">Gerador de Sitemap</h2>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2">
            <BarChart3 className="text-blue-600" size={20} />
            <span className="text-sm font-medium text-blue-600">Total de URLs</span>
          </div>
          <p className="text-2xl font-bold text-blue-900">{stats.totalUrls}</p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2">
            <Home className="text-green-600" size={20} />
            <span className="text-sm font-medium text-green-600">Imóveis</span>
          </div>
          <p className="text-2xl font-bold text-green-900">{stats.propertyUrls}</p>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2">
            <MapPin className="text-purple-600" size={20} />
            <span className="text-sm font-medium text-purple-600">Cidades</span>
          </div>
          <p className="text-2xl font-bold text-purple-900">{stats.citiesCount}</p>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2">
            <Home className="text-orange-600" size={20} />
            <span className="text-sm font-medium text-orange-600">Tipos</span>
          </div>
          <p className="text-2xl font-bold text-orange-900">{stats.typesCount}</p>
        </div>
      </div>

      {/* Configurações */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            URL Base do Site
          </label>
          <input
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://seusite.com"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrar por Tipo
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos os tipos</option>
              {types.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrar por Cidade
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todas as cidades</option>
              {cities.map(city => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => handleGenerateSitemap('all')}
          disabled={isGenerating}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Download size={20} />
          <span>{isGenerating ? 'Gerando...' : 'Baixar Sitemap Completo'}</span>
        </button>

        {selectedType && (
          <button
            onClick={() => handleGenerateSitemap('by-type')}
            disabled={isGenerating}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <Download size={20} />
            <span>Baixar por Tipo ({selectedType})</span>
          </button>
        )}

        {selectedCity && (
          <button
            onClick={() => handleGenerateSitemap('by-city')}
            disabled={isGenerating}
            className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            <Download size={20} />
            <span>Baixar por Cidade ({selectedCity})</span>
          </button>
        )}

        <button
          onClick={handlePreviewSitemap}
          className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Globe size={20} />
          <span>Visualizar Preview</span>
        </button>
      </div>

      {/* Informações adicionais */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium text-gray-900 mb-2">Informações sobre o Sitemap</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• O sitemap inclui todas as páginas de imóveis com URLs otimizadas</li>
          <li>• URLs são geradas automaticamente com base nos títulos dos imóveis</li>
          <li>• Frequência de atualização: imóveis (semanal), listagens (diária)</li>
          <li>• Prioridades: página inicial (1.0), listagens (0.9), imóveis (0.8)</li>
          <li>• Após gerar, envie o sitemap.xml para o Google Search Console</li>
        </ul>
      </div>
    </div>
  );
}