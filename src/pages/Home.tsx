import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Building2, Users, Award, ArrowRight, Plus } from 'lucide-react';
import { CardImovel } from '../components/CardImovel';
import { Filtros } from '../components/Filtros';
import { BlogCard } from '../components/blog/BlogCard';
import { useFilter } from '../hooks/useFilter';
import { useImoveis } from '../hooks/useImoveis';
import { useBlog } from '../hooks/useBlog';

export function Home() {
  const { imoveis } = useImoveis();
  const { getRecentPosts } = useBlog();
  const { filters, filteredImoveis, updateFilter, clearFilters } = useFilter(imoveis);
  
  // Pegar apenas os primeiros 6 imóveis para a homepage
  const featuredImoveis = filteredImoveis.slice(0, 6);
  
  // Pegar os 4 posts mais recentes do blog
  const recentBlogPosts = getRecentPosts(4);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div 
          className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32"
          data-aos="fade-up" 
          data-aos-duration="800"
        >
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Encontre o
              <span className="text-yellow-400"> imóvel dos seus sonhos</span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 leading-relaxed">
              Oferecemos as melhores opções do mercado com total transparência, 
              segurança e o melhor atendimento para você encontrar seu lar ideal.
            </p>
            <Link
              to="/imoveis"
              className="inline-flex items-center space-x-2 bg-yellow-400 text-blue-900 px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-300 transition-colors transform hover:scale-105"
            >
              <Search size={24} />
              <span>Ver Todos os Imóveis</span>
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Filtros Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <Filtros
          filters={filters}
          onFilterChange={updateFilter}
          onClearFilters={clearFilters}
          resultCount={filteredImoveis.length}
        />
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center" data-aos="fade-up" data-aos-duration="600" data-aos-delay="100">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Building2 className="text-blue-600" size={32} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">500+</h3>
              <p className="text-gray-600">Imóveis Disponíveis</p>
            </div>
            
            <div className="text-center" data-aos="fade-up" data-aos-duration="600" data-aos-delay="200">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <Users className="text-green-600" size={32} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">1.200+</h3>
              <p className="text-gray-600">Clientes Satisfeitos</p>
            </div>
            
            <div className="text-center" data-aos="fade-up" data-aos-duration="600" data-aos-delay="300">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-4">
                <Award className="text-yellow-600" size={32} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">15+</h3>
              <p className="text-gray-600">Anos de Experiência</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12" data-aos="fade-up" data-aos-duration="600">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Imóveis em Destaque
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Descubra nossa seleção especial de imóveis com as melhores localizações 
              e características excepcionais
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {featuredImoveis.map((imovel) => (
              <CardImovel key={imovel.id} imovel={imovel} />
            ))}
          </div>

          {filteredImoveis.length > 6 && (
            <div className="text-center" data-aos="fade-up" data-aos-duration="600">
              <Link
                to="/imoveis"
                className="inline-flex items-center space-x-2 bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                <span>Ver Todos os Imóveis</span>
                <ArrowRight size={20} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Blog Section */}
      {recentBlogPosts.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12" data-aos="fade-up" data-aos-duration="600">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Blog Imobiliário
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Fique por dentro das últimas tendências e dicas do mercado imobiliário
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {recentBlogPosts.map((post, index) => (
                <div
                  key={post.id}
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay={index * 100}
                >
                  <BlogCard post={post} showExcerpt={false} />
                </div>
              ))}
            </div>

            <div className="text-center" data-aos="fade-up" data-aos-duration="600">
              <Link
                to="/blog"
                className="inline-flex items-center space-x-2 bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                <span>Ver Todos os Artigos</span>
                <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div data-aos="fade-up" data-aos-duration="600">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Pronto para encontrar seu novo lar?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Nossa equipe especializada está pronta para ajudá-lo a encontrar 
              o imóvel perfeito para suas necessidades
            </p>
            <Link
              to="/imoveis"
              className="inline-flex items-center space-x-2 bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors transform hover:scale-105"
            >
              <Search size={24} />
              <span>Comece sua Busca</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}