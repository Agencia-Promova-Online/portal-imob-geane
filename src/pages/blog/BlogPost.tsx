import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Share2, Clock } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useBlog } from '../../hooks/useBlog';
import { BlogCTA } from '../../components/blog/BlogCTA';
import { RelatedPosts } from '../../components/blog/RelatedPosts';

export function BlogPost() {
  const { theme } = useTheme();
  const { slug } = useParams<{ slug: string }>();
  const { getPostBySlug, posts, isLoading: blogLoading } = useBlog();
  
  console.log('BlogPost - Parâmetros:', { slug });
  console.log('BlogPost - Posts disponíveis:', posts.length);
  console.log('BlogPost - Blog loading:', blogLoading);
  
  // Buscar post diretamente quando dados estão disponíveis
  const post = React.useMemo(() => {
    if (!slug || blogLoading || posts.length === 0) {
      return null;
    }
    
    console.log('BlogPost - Buscando post por slug:', slug);
    const foundPost = getPostBySlug(slug);
    console.log('BlogPost - Post encontrado:', foundPost ? foundPost.titulo : 'Não encontrado');
    return foundPost;
  }, [slug, posts, blogLoading, getPostBySlug]);
  
  // Atualizar título da página
  React.useEffect(() => {
    if (post) {
      document.title = `${post.titulo} - ${theme.siteName}`;
    } else {
      document.title = `Blog - ${theme.siteName}`;
    }
    
    return () => {
      document.title = theme.siteName;
    };
  }, [post, theme.siteName]);

  // Mostrar loading enquanto os posts estão sendo carregados
  if (blogLoading) {
    return (
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Carregando artigo...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Se não encontrou o post após carregar, mostrar erro
  if (!post && !blogLoading && posts.length > 0) {
    console.log('BlogPost - Post não encontrado, mostrando página de erro');
    return (
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center py-16">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Artigo não encontrado</h1>
              <p className="text-gray-600 mb-6">O artigo que você está procurando não existe ou foi removido.</p>
              <Link
                to="/blog"
                className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ArrowLeft size={20} />
                <span>Voltar ao Blog</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Se ainda não tem posts carregados, mostrar loading
  if (posts.length === 0 && !blogLoading) {
    return (
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <p className="text-gray-600">Nenhum artigo disponível.</p>
                <Link
                  to="/blog"
                  className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 mt-4"
                >
                  <ArrowLeft size={20} />
                  <span>Voltar ao Blog</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Se ainda não encontrou o post, mostrar loading
  if (!post) {
    return (
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Carregando artigo...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const estimateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const text = content.replace(/<[^>]*>/g, '');
    const wordCount = text.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return minutes;
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.titulo,
          text: post.resumo,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Erro ao compartilhar:', error);
      }
    } else {
      // Fallback para copiar URL
      navigator.clipboard.writeText(window.location.href);
      alert('Link copiado para a área de transferência!');
    }
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6" data-aos="fade-right" data-aos-duration="600">
          <Link
            to="/blog"
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Voltar ao Blog</span>
          </Link>
        </div>

        <article className="max-w-4xl mx-auto">
          {/* Header do Post */}
          <header className="mb-8" data-aos="fade-up" data-aos-duration="600">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              {post.titulo}
            </h1>

            {/* Meta informações */}
            <div className="flex flex-wrap items-center gap-6 text-gray-600 mb-6">
              <div className="flex items-center space-x-2">
                <Calendar size={18} />
                <span>{formatDate(post.dataPublicacao)}</span>
              </div>
              <div className="flex items-center space-x-2">
                <User size={18} />
                <span>{post.autor}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock size={18} />
                <span>{estimateReadingTime(post.conteudo)} min de leitura</span>
              </div>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Botão de Compartilhar */}
            <button
              onClick={handleShare}
              className="inline-flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Share2 size={18} />
              <span>Compartilhar</span>
            </button>
          </header>

          {/* Imagem de Capa */}
          {post.imagemCapa && post.imagemCapa.trim() !== '' && (
            <div className="mb-8" data-aos="fade-up" data-aos-duration="600" data-aos-delay="100">
              <img
                src={post.imagemCapa}
                alt={post.titulo}
                className="w-full h-64 md:h-80 object-cover rounded-xl shadow-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const parent = target.parentElement;
                  if (parent) {
                    parent.style.display = 'none';
                  }
                }}
              />
            </div>
          )}

          {/* Conteúdo do Post */}
          <div className="bg-white rounded-xl shadow-md p-8 mb-8" data-aos="fade-up" data-aos-duration="600" data-aos-delay="200">
            <div 
              className="text-gray-800 leading-relaxed text-lg"
              style={{
                whiteSpace: 'pre-wrap',
                lineHeight: '1.8',
                fontSize: '18px'
              }}
            >
              {post.conteudo}
            </div>
          </div>

          {/* CTA do Blog */}
          <BlogCTA postTitle={post.titulo} postId={post.id} />

          {/* Artigos Relacionados */}
          <div className="mt-12 pt-8 border-t border-gray-200" data-aos="fade-up" data-aos-duration="600" data-aos-delay="300">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Artigos que podem te interessar
            </h3>
            <RelatedPosts currentPostId={post.id} />
          </div>

          {/* Navegação entre posts */}
          <div className="mt-12 pt-8 border-t border-gray-200" data-aos="fade-up" data-aos-duration="600" data-aos-delay="400">
            <div className="text-center">
              <Link
                to="/blog"
                className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                <span>Ver Mais Artigos</span>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}