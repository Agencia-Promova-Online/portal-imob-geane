import { useState, useEffect } from 'react';
import { BlogPost } from '../data/blogData';
import { blogPosts as mockPosts } from '../data/blogData';

export function useBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Carregar posts apenas uma vez na inicialização
  useEffect(() => {
    if (!isInitialized) {
      loadPosts();
    }
  }, []);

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

  // Carregar posts (fallback para mock data se Supabase não estiver configurado)
  const loadPosts = async () => {
    if (isLoading) return; // Evitar múltiplas chamadas simultâneas
    
    setIsLoading(true);

    try {
      // Verificar se Supabase está configurado
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        console.log('useBlog - Usando dados mock (Supabase não configurado)');
        setPosts(mockPosts);
        setIsInitialized(true);
        return;
      }

      // Tentar carregar do Supabase
      try {
        const { supabase } = await import('../lib/supabase');
        
        console.log('useBlog - Carregando do Supabase...');
        
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('useBlog - Erro do Supabase, usando dados mock:', error);
          setPosts(mockPosts);
          setIsInitialized(true);
          return;
        }

        if (data && data.length > 0) {
          // Converter dados do Supabase para formato React
          const postsFormatados = data.map((post: any) => ({
            id: post.id,
            titulo: post.titulo,
            conteudo: post.conteudo,
            resumo: post.resumo || '',
            autor: post.autor,
            dataPublicacao: post.created_at.split('T')[0], // Formato YYYY-MM-DD
            dataAtualizacao: post.updated_at.split('T')[0],
            status: post.status,
            visualizacoes: post.visualizacoes || 0,
            tags: Array.isArray(post.tags) ? post.tags : [],
            imagemCapa: post.imagem_capa || ''
          }));
          
          console.log('useBlog - Posts do Supabase carregados:', postsFormatados.length);
          setPosts(postsFormatados);
        } else {
          console.log('useBlog - Nenhum dado no Supabase, usando dados mock');
          setPosts(mockPosts);
        }
      } catch (supabaseError) {
        console.error('useBlog - Erro ao conectar com Supabase, usando dados mock:', supabaseError);
        setPosts(mockPosts);
      }
      
      setIsInitialized(true);
    } catch (error) {
      console.error('useBlog - Erro geral, usando dados mock:', error);
      setPosts(mockPosts);
      setIsInitialized(true);
    } finally {
      setIsLoading(false);
    }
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
      setPosts(prev => [novoPost, ...prev]);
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
      await loadPosts();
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
      setPosts(prev => [novoPost, ...prev]);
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
      setPosts(prev => prev.map(post => 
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
      await loadPosts();
    } catch (error) {
      console.error('useBlog - Erro ao atualizar post:', error);
      // Fallback: atualizar localmente
      setPosts(prev => prev.map(post => 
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
      setPosts(prev => prev.filter(post => post.id !== id));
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
      await loadPosts();
    } catch (error) {
      console.error('useBlog - Erro ao deletar post:', error);
      // Fallback: deletar localmente
      setPosts(prev => prev.filter(post => post.id !== id));
    } finally {
      setIsLoading(false);
    }
  };

  const getPostById = (id: string) => {
    console.log('useBlog - Buscando post com ID:', id);
    console.log('useBlog - Posts disponíveis:', posts.map(p => ({ id: p.id, titulo: p.titulo })));
    const foundPost = posts.find(post => post.id === id);
    console.log('useBlog - Post encontrado:', foundPost ? foundPost.titulo : 'Não encontrado');
    return foundPost;
  };

  const getPostBySlug = (slug: string) => {
    console.log('useBlog - Buscando post com slug:', slug);
    console.log('useBlog - Posts disponíveis:', posts.map(p => ({ 
      id: p.id, 
      titulo: p.titulo, 
      slug: p.slug || getSlugFromPost(p)
    })));
    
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
    
    console.log('useBlog - Post encontrado por slug:', foundPost ? foundPost.titulo : 'Não encontrado');
    return foundPost;
  };

  const getSlugFromPost = (post: BlogPost) => {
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
    reloadPosts: loadPosts
  };
}