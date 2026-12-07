import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Loader2 } from 'lucide-react';
import AOS from 'aos';
import { useTheme } from '../../contexts/ThemeContext';
import { useBlog } from '../../hooks/useBlog';
import { BlogCard } from '../../components/blog/BlogCard';

export function BlogList() {
  const { theme } = useTheme();
  const { posts, isLoading = false } = useBlog();
  const [searchTerm, setSearchTerm] = React.useState('');

  // Atualizar título da página
  React.useEffect(() => {
    document.title = `Blog - ${theme.siteName}`;
    
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  // Recalcula as animações do AOS depois que os posts são renderizados
  // assincronamente, senão os cards permanecem invisíveis até recarregar.
  React.useEffect(() => {
    if (posts.length > 0) {
      AOS.refresh();
    }
  }, [posts.length]);

  const publishedPosts = posts.filter(post => post.status === 'publicado');
  const filteredPosts = publishedPosts
    .filter(post => 
      post.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.resumo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime());

  if (!isLoading && publishedPosts.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12" data-aos="fade-up" data-aos-duration="600">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Blog Imobiliário
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Dicas, tendências e insights do mercado imobiliário para você tomar as melhores decisões
          </p>
        </div>

        {/* Barra de Pesquisa */}
        <div className="max-w-md mx-auto mb-8" data-aos="fade-up" data-aos-duration="600" data-aos-delay="100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Pesquisar artigos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Lista de Posts */}
        {isLoading && posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-600">Carregando artigos...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-16" data-aos="fade-up" data-aos-duration="600">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Nenhum artigo encontrado
              </h3>
              <p className="text-gray-600 mb-4">
                Tente ajustar sua pesquisa ou explore todos os artigos disponíveis.
              </p>
              <button
                onClick={() => setSearchTerm('')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Ver Todos os Artigos
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post, index) => (
              <div
                key={post.id}
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay={index * 100}
              >
                <BlogCard post={post} />
              </div>
            ))}
          </div>
        )}

        {/* CTA para mais conteúdo */}
        <div className="text-center mt-16 py-12 bg-gray-50 rounded-xl" data-aos="fade-up" data-aos-duration="600">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Precisa de ajuda especializada?
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Nossa equipe está pronta para ajudá-lo com todas as suas necessidades imobiliárias. 
            Entre em contato e descubra como podemos realizar seus objetivos.
          </p>
          <Link
            to="/imoveis"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <span>Ver Imóveis Disponíveis</span>
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
}
