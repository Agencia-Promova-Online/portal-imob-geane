import { useState, useEffect } from 'react';
import { Imovel } from '../data/mockData';
import { imoveis as mockImoveis } from '../data/mockData';

export function useImoveis() {
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Carregar imóveis apenas uma vez na inicialização
  useEffect(() => {
    if (!isInitialized) {
      loadImoveis();
    }
  }, []);

  // Carregar imóveis (fallback para mock data se Supabase não estiver configurado)
  const loadImoveis = async () => {
    if (isLoading) return; // Evitar múltiplas chamadas simultâneas
    
    setIsLoading(true);
    
    try {
      // Verificar se Supabase está configurado
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        console.log('useImoveis - Usando dados mock (Supabase não configurado)');
        setImoveis(mockImoveis);
        setIsInitialized(true);
        return;
      }

      // Tentar carregar do Supabase
      try {
        const { supabase } = await import('../lib/supabase');
        
        console.log('useImoveis - Carregando do Supabase...');
        
        const { data, error } = await supabase
          .from('imoveis')
          .select(`
            *,
            imovel_images (
              id,
              filename,
              original_name,
              url,
              size,
              type,
              is_cover,
              order_index
            )
          `)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('useImoveis - Erro do Supabase, usando dados mock:', error);
          setImoveis(mockImoveis);
          setIsInitialized(true);
          return;
        }

        if (data && data.length > 0) {
          // Converter dados do Supabase para formato React
          const imoveisFormatados = data.map((imovel: any) => {
            // Processar imagens
            const fotos = (imovel.imovel_images || [])
              .sort((a: any, b: any) => a.order_index - b.order_index)
              .map((img: any) => ({
                id: img.id,
                name: img.original_name,
                url: img.url,
                size: img.size,
                type: img.type
              }));

            // Encontrar imagem de capa
            const imagemCapa = imovel.imovel_images?.find((img: any) => img.is_cover);
            const coverImageId = imagemCapa?.id || fotos[0]?.id || '';
            const capa = imagemCapa?.url || fotos[0]?.url || '';

            return {
              id: imovel.id,
              titulo: imovel.titulo,
              descricao: imovel.descricao,
              metros_quadrados: imovel.metros_quadrados || 0,
              valor: parseFloat(imovel.valor) || 0,
              quartos: imovel.quartos || 1,
              banheiros: imovel.banheiros || 1,
              garagem: imovel.garagem || 0,
              tipo: imovel.tipo,
              bairro: imovel.bairro,
              cidade: imovel.cidade,
              estado: imovel.estado,
              fotos,
              capa,
              coverImageId,
              link_localizacao: imovel.link_localizacao || '',
              link_video: imovel.link_video || '',
              campos_visiveis: imovel.campos_visiveis || {
                quartos: true,
                banheiros: true,
                garagem: true,
                metros_quadrados: true
              },
              campos_customizados: imovel.campos_customizados || {}
            };
          });
          
          console.log('useImoveis - Imóveis do Supabase carregados:', imoveisFormatados.length);
          setImoveis(imoveisFormatados);
        } else {
          console.log('useImoveis - Nenhum dado no Supabase, usando dados mock');
          setImoveis(mockImoveis);
        }
      } catch (supabaseError) {
        console.error('useImoveis - Erro ao conectar com Supabase, usando dados mock:', supabaseError);
        setImoveis(mockImoveis);
      }
      
      setIsInitialized(true);
    } catch (error) {
      console.error('useImoveis - Erro geral, usando dados mock:', error);
      setImoveis(mockImoveis);
      setIsInitialized(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Adicionar novo imóvel
  const addImovel = async (imovelData: Omit<Imovel, 'id'>) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular adição para desenvolvimento
      const novoImovel = {
        id: Date.now().toString(),
        ...imovelData
      };
      setImoveis(prev => [novoImovel, ...prev]);
      return novoImovel;
    }

    setIsLoading(true);
    
    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useImoveis - Adicionando novo imóvel:', imovelData);
      
      // Inserir imóvel principal
      const { data: imovelInserido, error: imovelError } = await supabase
        .from('imoveis')
        .insert({
          titulo: imovelData.titulo,
          descricao: imovelData.descricao,
          metros_quadrados: imovelData.metros_quadrados,
          valor: imovelData.valor,
          quartos: imovelData.quartos,
          banheiros: imovelData.banheiros,
          garagem: imovelData.garagem,
          tipo: imovelData.tipo,
          bairro: imovelData.bairro,
          cidade: imovelData.cidade,
          estado: imovelData.estado,
          link_localizacao: imovelData.link_localizacao,
          link_video: imovelData.link_video,
          campos_visiveis: imovelData.campos_visiveis,
          campos_customizados: imovelData.campos_customizados
        })
        .select()
        .single();

      if (imovelError) {
        console.error('useImoveis - Erro ao inserir imóvel:', imovelError);
        throw imovelError;
      }

      console.log('useImoveis - Imóvel inserido:', imovelInserido);

      // Inserir imagens se existirem
      if (imovelData.fotos && imovelData.fotos.length > 0) {
        const imagensParaInserir = imovelData.fotos.map((foto, index) => ({
          imovel_id: imovelInserido.id,
          filename: foto.name,
          original_name: foto.name,
          url: foto.url,
          size: foto.size,
          type: foto.type,
          is_cover: foto.id === imovelData.coverImageId,
          order_index: index
        }));

        const { error: imagensError } = await supabase
          .from('imovel_images')
          .insert(imagensParaInserir);

        if (imagensError) {
          console.error('useImoveis - Erro ao inserir imagens:', imagensError);
          // Não falhar por causa das imagens, apenas logar o erro
        }
      }

      // Recarregar lista de imóveis após inserção
      await loadImoveis();
      return { id: imovelInserido.id, ...imovelData };
    } catch (error) {
      console.error('useImoveis - Erro ao adicionar imóvel:', error);
      // Fallback: adicionar localmente
      const novoImovel = {
        id: Date.now().toString(),
        ...imovelData
      };
      setImoveis(prev => [novoImovel, ...prev]);
      return novoImovel;
    } finally {
      setIsLoading(false);
    }
  };

  // Atualizar imóvel existente
  const updateImovel = async (id: string, updatedData: Partial<Imovel>) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular atualização para desenvolvimento
      setImoveis(prev => prev.map(imovel => 
        imovel.id === id ? { ...imovel, ...updatedData } : imovel
      ));
      return;
    }

    setIsLoading(true);
    
    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useImoveis - Atualizando imóvel:', id, updatedData);
      
      // Preparar dados para atualização (excluir campos que não existem na tabela)
      const { fotos, coverImageId, capa, ...dadosImovel } = updatedData;
      
      // Atualizar imóvel principal
      const { error: imovelError } = await supabase
        .from('imoveis')
        .update({
          ...dadosImovel,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (imovelError) {
        console.error('useImoveis - Erro ao atualizar imóvel:', imovelError);
        throw imovelError;
      }

      // Atualizar imagens se fornecidas
      if (fotos && fotos.length > 0) {
        // Remover imagens antigas
        await supabase
          .from('imovel_images')
          .delete()
          .eq('imovel_id', id);

        // Inserir novas imagens
        const imagensParaInserir = fotos.map((foto, index) => ({
          imovel_id: id,
          filename: foto.name,
          original_name: foto.name,
          url: foto.url,
          size: foto.size,
          type: foto.type,
          is_cover: foto.id === coverImageId,
          order_index: index
        }));

        const { error: imagensError } = await supabase
          .from('imovel_images')
          .insert(imagensParaInserir);

        if (imagensError) {
          console.error('useImoveis - Erro ao atualizar imagens:', imagensError);
        }
      }

      // Recarregar lista após edição
      await loadImoveis();
    } catch (error) {
      console.error('useImoveis - Erro ao atualizar imóvel:', error);
      // Fallback: atualizar localmente
      setImoveis(prev => prev.map(imovel => 
        imovel.id === id ? { ...imovel, ...updatedData } : imovel
      ));
    } finally {
      setIsLoading(false);
    }
  };

  // Deletar imóvel
  const deleteImovel = async (id: string) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular exclusão para desenvolvimento
      setImoveis(prev => prev.filter(imovel => imovel.id !== id));
      return;
    }

    setIsLoading(true);
    
    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useImoveis - Deletando imóvel:', id);
      
      // O CASCADE na foreign key vai deletar as imagens automaticamente
      const { error } = await supabase
        .from('imoveis')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('useImoveis - Erro ao deletar imóvel:', error);
        throw error;
      }

      // Recarregar lista após exclusão
      await loadImoveis();
    } catch (error) {
      console.error('useImoveis - Erro ao deletar imóvel:', error);
      // Fallback: deletar localmente
      setImoveis(prev => prev.filter(imovel => imovel.id !== id));
    } finally {
      setIsLoading(false);
    }
  };

  const getImovelById = (id: string) => {
    console.log('useImoveis - getImovelById chamado com ID:', id);
    console.log('useImoveis - IDs disponíveis:', imoveis.map(i => i.id));
    const found = imoveis.find(imovel => imovel.id === id);
    console.log('useImoveis - Imóvel encontrado:', found ? found.titulo : 'Não encontrado');
    return found;
  };

  return {
    imoveis,
    isLoading,
    isInitialized,
    addImovel,
    updateImovel,
    deleteImovel,
    getImovelById,
    reloadImoveis: loadImoveis
  };
}