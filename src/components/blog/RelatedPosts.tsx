import React from 'react';
import { useBlog } from '../../hooks/useBlog';
import { BlogCard } from './BlogCard';

interface RelatedPostsProps {
  currentPostId: string;
}

export function RelatedPosts({ currentPostId }: RelatedPostsProps) {
  const { posts } = useBlog();

  // Filtrar posts relacionados (excluir o atual e pegar apenas publicados)
  const relatedPosts = posts
    .filter(post => post.id !== currentPostId && post.status === 'publicado')
    .sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime())
    .slice(0, 3);

  if (relatedPosts.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {relatedPosts.map((post, index) => (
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
  );
}