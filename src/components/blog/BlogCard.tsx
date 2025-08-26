import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight, Eye } from 'lucide-react';
import { BlogPost } from '../../data/blogData';
import { useBlog } from '../../hooks/useBlog';

interface BlogCardProps {
  post: BlogPost;
  showExcerpt?: boolean;
}

export function BlogCard({ post, showExcerpt = true }: BlogCardProps) {
  const { getSlugFromPost } = useBlog();
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const stripHtml = (html: string) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const getExcerpt = (content: string, maxLength: number = 150) => {
    const text = stripHtml(content);
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const postSlug = getSlugFromPost(post);

  return (
    <article className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      {/* Imagem de Capa */}
      {post.imagemCapa && post.imagemCapa.trim() !== '' && (
        <div className="relative overflow-hidden">
          <img
            src={post.imagemCapa}
            alt={post.titulo}
            className="w-full h-48 object-cover transition-transform duration-300 hover:scale-110"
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
      
      <div className="p-6">
        {/* Meta informações */}
        <div className="flex items-center text-sm text-gray-500 mb-3">
          <div className="flex items-center space-x-1 mr-4">
            <Calendar size={14} />
            <span>{formatDate(post.dataPublicacao)}</span>
          </div>
          <div className="flex items-center space-x-1 mr-4">
            <User size={14} />
            <span>{post.autor}</span>
          </div>
        </div>

        {/* Título */}
        <Link to={`/blog/${postSlug}`}>
          <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-blue-600 transition-colors">
            {post.titulo}
          </h3>
        </Link>

        {/* Resumo ou excerpt */}
        {showExcerpt && (
          <p className="text-gray-600 mb-4 line-clamp-3">
            {post.resumo || getExcerpt(post.conteudo)}
          </p>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Link para ler mais */}
        <Link
          to={`/blog/${postSlug}`}
          className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          <span>Ler mais</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}