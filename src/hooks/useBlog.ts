import { useCallback, useEffect, useState } from 'react';
import { BlogPost } from '../data/blogData';
import { blogPosts as mockPosts } from '../data/blogData';

const SUPABASE_QUERY_TIMEOUT_MS = 15000;

// Cache compartilhado entre todas as instâncias do hook. Evita disparar várias
// requisições iguais ao mesmo tempo e permite exibir a lista instantaneamente
// em visitas seguintes.
let postsCache: BlogPost[] = [];
let postsInitialized = false;
let postsInFlight: Promise<BlogPost[]> | null = null;

const withTimeout = <T,>(promise: PromiseLike<T>, timeoutMs: number, message: string): Promise<T> => {
  let timer: number | undefined;
  const timeout = new Promise<T>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
  });

  return Promise.race([Promise.resolve(promise), timeout]).finally(() => {
    if (timer !== undefined) window.clearTimeout(timer);
  });
};

// Gerar slug a partir do título (função pura, sem depender do estado do hook)
export function getSlugFromPost(post: BlogPost): string {
  // Se o post tem slug do banco, usar ele
  if (post.slug) {
    return post.slug;
  }
  // Senão, gerar slug simples do título (sem timestamp para URLs mais limpas)
  return post.titulo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .replace(/^-+|-+$/g, '');
}

const formatSupabasePost = (post: any): BlogPost => ({
  id: post.id,
  titulo: post.titulo,
  conteudo: post.conteudo,
  resumo: post.resumo || '',
  autor: post.autor,
  dataPublicacao: post.created_at ? post.created_at.split('T')[0] : '',
  dataAtualizacao: post.updated_at ? post.updated_at.split('T')[0] : '',
  status: post.status,
  visualizacoes: post.visualizacoes || 0,
  tags: Array.isArray(post.tags) ? post.tags : [],
  imagemCapa: post.imagem_capa || '',
  slug: post.slug
});

// Busca os posts no Supabase (com fallback para os dados mock em qualquer erro)
async function fetchPosts(): Promise<BlogPost[]> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

  if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
    console.log('useBlog - Usando dados mock (Supabase não configurado)');
    return mockPosts;
  }

  try {
    const { supabase } = await import('../lib/supabase');

    const { data, error } = await withTimeout(
      supabase
        .from('blog_posts')
        .select('*')
        .order('created_at', { ascending: false }),
      SUPABASE_QUERY_TIMEOUT_MS,
      'Tempo limite ao carregar artigos'
    );

    if (error) {
      console.error('useBlog - Erro do Supabase, usando dados mock:', error);
      return mockPosts;
    }

    if (data && data.length > 0) {
      return data.map(formatSupabasePost);
    }

    console.log('useBlog - Nenhum dado no Supabase, usando dados mock');
    return mockPosts;
  } catch (error) {
    console.error('useBlog - Erro ao conectar com Supabase, usando dados mock:', error);
    return mockPosts;
  }
}

// Carrega uma única vez (ou força nova busca). Todas as instâncias compartilham
// o mesmo cache e a mesma requisição em andamento.
function ensurePosts(force = false): Promise<BlogPost[]> {
  if (!force && postsInitialized) {
    return Promise.resolve(postsCache);
  }

  if (postsInFlight) {
    return postsInFlight;
  }

  postsInFlight = fetchPosts()
    .then((posts) => {
      postsCache = posts;
      postsInitialized = true;
      return posts;
    })
    .finally(() => {
      postsInFlight = null;
    });

  return postsInFlight;
}

export function useBlog() {
  const [posts, setPosts] = useState<BlogPost[]>(() => postsCache);
  const [isLoading, setIsLoading] = useState(!postsInitialized);
  const [isInitialized, setIsInitialized] = useState(postsInitialized);

  const loadPosts = useCallback(async (force = false) => {
    setIsLoading(true);

    try {
      const loadedPosts = await ensurePosts(force);
      setPosts(loadedPosts);
      setIsInitialized(true);
    } catch (error) {
      console.error('useBlog - Erro geral, usando dados mock:', error);
      setPosts(mockPosts);
      setIsInitialized(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const applyLocal = useCallback((updater: (prev: BlogPost[]) => BlogPost[]) => {
    postsCache = updater(postsCache);
    postsInitialized = true;
    setPosts(postsCache);
  }, []);

  // Carregar posts apenas uma vez na inicialização (usa o cache quando disponível)
  useEffect(() => {
    if (!postsInitialized) {
      loadPosts();
    } else {
      setPosts(postsCache);
      setIsInitialized(true);
      setIsLoading(false);
    }
  }, [loadPosts]);

  // Gerar slug único
  const generateSlug = (titulo: string): string => {
    return titulo
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
      .replace(/\s+/g, '-') // Substitui espaços por hífens
      .replace(/-+/g, '-') // Remove hífens duplicados
      .trim()
      .replace(/^-+|-+$/g, '') // Remove hífens do início e fim
      + '-' + Date.now(); // Adiciona timestamp para garantir unicidade
  };

  // Adicionar novo post
  const addPost = async (postData: Omit<BlogPost, 'id'>) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular adição para desenvolvimento
      const novoPost = {
        id: Date.now().toString(),
        ...postData,
        dataPublicacao: new Date().toISOString().split('T')[0],
        dataAtualizacao: new Date().toISOString().split('T')[0],
        visualizacoes: 0
      };
      applyLocal(prev => [novoPost, ...prev]);
      return novoPost;
    }

    setIsLoading(true);

    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useBlog - Adicionando novo post:', postData);

      const slug = generateSlug(postData.titulo);

      const { data, error } = await supabase
        .from('blog_posts')
        .insert({
          titulo: postData.titulo,
          conteudo: postData.conteudo,
          resumo: postData.resumo,
          autor: postData.autor,
          slug: slug,
          status: postData.status,
          tags: postData.tags,
          imagem_capa: postData.imagemCapa || null,
          meta_description: postData.resumo
        })
        .select()
        .single();

      if (error) {
        console.error('useBlog - Erro ao inserir post:', error);
        throw error;
      }

      console.log('useBlog - Post inserido:', data);

      // Recarregar lista de posts após inserção
      await loadPosts(true);
      return { id: data.id, ...postData };
    } catch (error) {
      console.error('useBlog - Erro ao adicionar post:', error);
      // Fallback: adicionar localmente
      const novoPost = {
        id: Date.now().toString(),
        ...postData,
        dataPublicacao: new Date().toISOString().split('T')[0],
        dataAtualizacao: new Date().toISOString().split('T')[0],
        visualizacoes: 0
      };
      applyLocal(prev => [novoPost, ...prev]);
      return novoPost;
    } finally {
      setIsLoading(false);
    }
  };

  // Atualizar post existente
  const updatePost = async (id: string, updatedData: Partial<BlogPost>) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular atualização para desenvolvimento
      applyLocal(prev => prev.map(post =>
        post.id === id ? { ...post, ...updatedData } : post
      ));
      return;
    }

    setIsLoading(true);

    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useBlog - Atualizando post:', id, updatedData);

      // Preparar dados para atualização
      const updatePayload: any = {
        updated_at: new Date().toISOString()
      };

      if (updatedData.titulo) updatePayload.titulo = updatedData.titulo;
      if (updatedData.conteudo) updatePayload.conteudo = updatedData.conteudo;
      if (updatedData.resumo !== undefined) updatePayload.resumo = updatedData.resumo;
      if (updatedData.autor) updatePayload.autor = updatedData.autor;
      if (updatedData.status) updatePayload.status = updatedData.status;
      if (updatedData.tags) updatePayload.tags = updatedData.tags;
      if (updatedData.imagemCapa !== undefined) updatePayload.imagem_capa = updatedData.imagemCapa || null;

      // Gerar novo slug se título foi alterado
      if (updatedData.titulo) {
        updatePayload.slug = generateSlug(updatedData.titulo);
      }

      const { error } = await supabase
        .from('blog_posts')
        .update(updatePayload)
        .eq('id', id);

      if (error) {
        console.error('useBlog - Erro ao atualizar post:', error);
        throw error;
      }

      // Recarregar lista após edição
      await loadPosts(true);
    } catch (error) {
      console.error('useBlog - Erro ao atualizar post:', error);
      // Fallback: atualizar localmente
      applyLocal(prev => prev.map(post =>
        post.id === id ? { ...post, ...updatedData } : post
      ));
    } finally {
      setIsLoading(false);
    }
  };

  // Deletar post
  const deletePost = async (id: string) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular exclusão para desenvolvimento
      applyLocal(prev => prev.filter(post => post.id !== id));
      return;
    }

    setIsLoading(true);

    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useBlog - Deletando post:', id);

      const { error } = await supabase
        .from('blog_posts')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('useBlog - Erro ao deletar post:', error);
        throw error;
      }

      // Recarregar lista após exclusão
      await loadPosts(true);
    } catch (error) {
      console.error('useBlog - Erro ao deletar post:', error);
      // Fallback: deletar localmente
      applyLocal(prev => prev.filter(post => post.id !== id));
    } finally {
      setIsLoading(false);
    }
  };

  const getPostById = (id: string) => {
    return posts.find(post => post.id === id);
  };

  const getPostBySlug = (slug: string) => {
    // Para posts do Supabase, usar o slug do banco
    let foundPost = posts.find(post => {
      // Se o post tem slug do banco, usar ele
      if (post.slug) {
        return post.slug === slug;
      }
      // Senão, gerar slug do título para comparar
      const generatedSlug = getSlugFromPost(post);
      return generatedSlug === slug;
    });

    // Se não encontrou, tentar buscar por slug gerado do título (fallback para dados mock)
    if (!foundPost) {
      foundPost = posts.find(post => {
        // Tentar diferentes variações do slug
        const generatedSlug = getSlugFromPost(post);
        const simpleSlug = post.titulo
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim()
          .replace(/^-+|-+$/g, '');

        return generatedSlug === slug || simpleSlug === slug;
      });
    }

    return foundPost;
  };

  const getRecentPosts = (limit: number = 4) => {
    return posts
      .filter(post => post.status === 'publicado')
      .sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime())
      .slice(0, limit);
  };

  return {
    posts,
    isLoading,
    isInitialized,
    addPost,
    updatePost,
    deletePost,
    getPostById,
    getPostBySlug,
    getSlugFromPost,
    getRecentPosts,
    reloadPosts: () => loadPosts(true)
  };
}
