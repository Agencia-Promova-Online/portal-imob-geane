import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Imovel } from '../data/mockData';
import { imoveis as mockImoveis } from '../data/mockData';
import { R2StorageService } from '../lib/r2Storage';

// Cache local para imóveis individuais
const imovelCache = new Map<string, Imovel>();
let imoveisListCache: Imovel[] = [];
let imoveisListInitialized = false;
let imoveisHasMoreCache = true;
let imoveisPageCache = 1;
let imoveisTotalCountCache = 0;
const SUPABASE_MUTATION_TIMEOUT_MS = 45000;

// Função para limpar o cache
const clearCache = () => {
  imovelCache.clear();
  console.log('useImoveis - Cache limpo');
};

export function useImoveis() {
  const [imoveis, setImoveis] = useState<Imovel[]>(() => imoveisListCache);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(imoveisListInitialized);
  const [hasMore, setHasMore] = useState(imoveisHasMoreCache);
  const [page, setPage] = useState(imoveisPageCache);
  const [totalCount, setTotalCount] = useState(imoveisTotalCountCache);
  const PAGE_SIZE = 10; // Número de imóveis por página
  const isLoadingRef = useRef(false);

  const reportDebug = (_hypothesisId: string, _msg: string, _data: Record<string, unknown> = {}) => {};

  const isSupabaseTimeoutError = (error: unknown) =>
    error instanceof Error && error.message.includes('Tempo limite');

  const syncListState = useCallback((nextImoveis: Imovel[], nextPage: number, nextHasMore: boolean, nextTotalCount: number) => {
    imoveisListCache = nextImoveis;
    imoveisPageCache = nextPage;
    imoveisHasMoreCache = nextHasMore;
    imoveisTotalCountCache = nextTotalCount;
    imoveisListInitialized = true;

    setImoveis(nextImoveis);
    setPage(nextPage);
    setHasMore(nextHasMore);
    setTotalCount(nextTotalCount);
    setIsInitialized(true);
  }, []);

  const withTimeout = async <T,>(promise: Promise<T>, timeoutMs: number, timeoutMessage: string): Promise<T> => {
    let timeoutId: number | undefined;
    const timeoutPromise = new Promise<T>((_, reject) => {
      timeoutId = window.setTimeout(() => {
        reject(new Error(timeoutMessage));
      }, timeoutMs);
    });

    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    }
  };

  // Carregar primeira página de imóveis na inicialização
  useEffect(() => {
    if (imoveisListCache.length > 0) {
      setImoveis(imoveisListCache);
      setPage(imoveisPageCache);
      setHasMore(imoveisHasMoreCache);
      setTotalCount(imoveisTotalCountCache);
      setIsInitialized(true);
      return;
    }

    if (!imoveisListInitialized) {
      loadImoveis(1);
    }
  }, []);

  // Carregar imóveis com paginação (fallback para mock data se Supabase não estiver configurado)
  const loadImoveis = useCallback(async (pageNumber = 1, append = false) => {
    if (isLoadingRef.current) return; // Evitar múltiplas chamadas simultâneas
    
    isLoadingRef.current = true;
    setIsLoading(true);
    setPage(pageNumber);
    reportDebug('D', 'use-imoveis:load:start', {
      pageNumber,
      append
    });
    
    try {
      // Verificar se Supabase está configurado
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        console.log('useImoveis - Usando dados mock (Supabase não configurado)');
        // Simular paginação com dados mock
        const start = (pageNumber - 1) * PAGE_SIZE;
        const end = start + PAGE_SIZE;
        const paginatedMockData = mockImoveis.slice(start, end);
        const nextHasMore = end < mockImoveis.length;
        
        const nextImoveis = append
          ? [...imoveisListCache, ...paginatedMockData]
          : paginatedMockData;

        syncListState(nextImoveis, pageNumber, nextHasMore, mockImoveis.length);
        return;
      }

      // Tentar carregar do Supabase com paginação
      try {
        const { supabase } = await import('../lib/supabase');
        
        console.log(`useImoveis - Tentando carregar página ${pageNumber} do Supabase...`);
        reportDebug('D', 'use-imoveis:load:supabase:start', {
          pageNumber,
          append
        });
        
        // Verificar se o Supabase está configurado corretamente
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder')) {
          throw new Error('Supabase não configurado corretamente');
        }
        
        // Primeiro, obter contagem total para paginação
        if (pageNumber === 1 && !append) {
          const countStartTs = Date.now();
          const countPendingTimer = window.setTimeout(() => {
            reportDebug('D', 'use-imoveis:load:count:still_pending', {
              elapsedMs: Date.now() - countStartTs
            });
          }, 8000);
          const { count, error: countError } = await supabase
            .from('imoveis')
            .select('*', { count: 'exact', head: true });
          window.clearTimeout(countPendingTimer);
            
          if (countError) {
            reportDebug('E', 'use-imoveis:load:count:error', {
              code: (countError as any)?.code || null,
              message: (countError as any)?.message || null,
              details: (countError as any)?.details || null
            });
            console.warn('useImoveis - Erro ao obter contagem:', countError.message);
            throw countError;
          }
          
          if (count !== null) {
            imoveisTotalCountCache = count;
            setTotalCount(count);
            const nextHasMore = count > PAGE_SIZE;
            imoveisHasMoreCache = nextHasMore;
            setHasMore(nextHasMore);
          }
        }
        
        // Buscar dados paginados
        const from = (pageNumber - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;
        const listStartTs = Date.now();
        const listPendingTimer = window.setTimeout(() => {
          reportDebug('D', 'use-imoveis:load:list:still_pending', {
            pageNumber,
            from,
            to,
            elapsedMs: Date.now() - listStartTs
          });
        }, 8000);
        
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
          .order('created_at', { ascending: false })
          .range(from, to);
        window.clearTimeout(listPendingTimer);
          
        if (error) {
          reportDebug('E', 'use-imoveis:load:list:error', {
            code: (error as any)?.code || null,
            message: (error as any)?.message || null,
            details: (error as any)?.details || null
          });
          console.warn('useImoveis - Erro ao buscar dados:', error.message);
          throw error;
        }

        if (data && data.length > 0) {
          reportDebug('D', 'use-imoveis:load:list:success', {
            pageNumber,
            count: data.length
          });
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
              area_privativa: imovel.area_privativa ?? undefined,
              area_total: imovel.area_total ?? imovel.metros_quadrados ?? undefined,
              unidade_area: imovel.unidade_area || 'm²',
              valor: parseFloat(imovel.valor) || 0,
              valor_venda_na: imovel.valor_venda_na ?? false,
              valor_aluguel: imovel.valor_aluguel == null ? null : Number(imovel.valor_aluguel),
              valor_aluguel_na: imovel.valor_aluguel_na ?? false,
              condominio: imovel.condominio == null ? null : Number(imovel.condominio),
              condominio_na: imovel.condominio_na ?? false,
              iptu: imovel.iptu == null ? null : Number(imovel.iptu),
              iptu_na: imovel.iptu_na ?? false,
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
          
          const nextImoveis = append
            ? [...imoveisListCache, ...imoveisFormatados]
            : imoveisFormatados;
          const nextHasMore = data.length === PAGE_SIZE;
          syncListState(nextImoveis, pageNumber, nextHasMore, imoveisTotalCountCache);
        } else {
          console.log('useImoveis - Nenhum dado no Supabase nesta página');
          reportDebug('D', 'use-imoveis:load:list:empty', {
            pageNumber
          });
          if (!append) {
            // Se não estiver anexando e não houver dados, usar mock apenas na primeira página
            if (pageNumber === 1) {
              syncListState(
                mockImoveis.slice(0, PAGE_SIZE),
                1,
                mockImoveis.length > PAGE_SIZE,
                mockImoveis.length
              );
            } else {
              // Se for uma página subsequente sem dados, não há mais para carregar
              syncListState(imoveisListCache, page, false, imoveisTotalCountCache);
            }
          } else {
            // Se estiver tentando anexar mas não há mais dados
            syncListState(imoveisListCache, page, false, imoveisTotalCountCache);
          }
        }
      } catch (supabaseError) {
        console.error('useImoveis - Erro ao conectar com Supabase, usando dados mock:', supabaseError);
        reportDebug('D', 'use-imoveis:load:supabase:catch', {
          error: supabaseError instanceof Error ? supabaseError.message : 'unknown'
        });
        // Simular paginação com dados mock em caso de erro
        const start = (pageNumber - 1) * PAGE_SIZE;
        const end = start + PAGE_SIZE;
        const paginatedMockData = mockImoveis.slice(start, end);
        const nextHasMore = end < mockImoveis.length;
        
        const nextImoveis = append
          ? [...imoveisListCache, ...paginatedMockData]
          : paginatedMockData;

        syncListState(nextImoveis, pageNumber, nextHasMore, mockImoveis.length);
      }
    } catch (error) {
      console.error('useImoveis - Erro geral, usando dados mock:', error);
      reportDebug('D', 'use-imoveis:load:catch', {
        error: error instanceof Error ? error.message : 'unknown'
      });
      // Simular paginação com dados mock em caso de erro
      const start = (pageNumber - 1) * PAGE_SIZE;
      const end = start + PAGE_SIZE;
      const paginatedMockData = mockImoveis.slice(start, end);
      const nextHasMore = end < mockImoveis.length;
      
      const nextImoveis = append
        ? [...imoveisListCache, ...paginatedMockData]
        : paginatedMockData;

      syncListState(nextImoveis, pageNumber, nextHasMore, mockImoveis.length);
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
      reportDebug('D', 'use-imoveis:load:finally', {
        pageNumber,
        append
      });
    }
  }, [PAGE_SIZE, page, reportDebug, syncListState]);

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
      syncListState([novoImovel, ...imoveisListCache], 1, hasMore, totalCount + 1);
      return novoImovel;
    }

    setIsLoading(true);
    reportDebug('D', 'use-imoveis:add:start', {
      fotosCount: imovelData.fotos?.length || 0
    });
    
    let insertPendingTimer: number | undefined;
    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useImoveis - Adicionando novo imóvel:', imovelData);
      reportDebug('D', 'use-imoveis:add:insert_imovel:start');
      const insertStartTs = Date.now();
      insertPendingTimer = window.setTimeout(() => {
        reportDebug('D', 'use-imoveis:add:insert_imovel:still_pending', {
          elapsedMs: Date.now() - insertStartTs
        });
      }, 8000);
      
      // Inserir imóvel principal
      const insertPromise = supabase
        .from('imoveis')
        .insert({
          titulo: imovelData.titulo,
          descricao: imovelData.descricao,
          metros_quadrados: imovelData.metros_quadrados,
          area_privativa: imovelData.area_privativa ?? null,
          area_total: imovelData.area_total ?? imovelData.metros_quadrados,
          unidade_area: imovelData.unidade_area,
          valor: imovelData.valor_venda_na ? 0 : imovelData.valor,
          valor_venda_na: imovelData.valor_venda_na ?? false,
          valor_aluguel: imovelData.valor_aluguel_na ? null : imovelData.valor_aluguel ?? null,
          valor_aluguel_na: imovelData.valor_aluguel_na ?? false,
          condominio: imovelData.condominio_na ? null : imovelData.condominio ?? null,
          condominio_na: imovelData.condominio_na ?? false,
          iptu: imovelData.iptu_na ? null : imovelData.iptu ?? null,
          iptu_na: imovelData.iptu_na ?? false,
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
        .select('id')
        .single();

      const { data: imovelInserido, error: imovelError } = await withTimeout(
        insertPromise,
        SUPABASE_MUTATION_TIMEOUT_MS,
        'Tempo limite ao cadastrar imóvel (Supabase). Tente novamente.'
      );
      if (insertPendingTimer !== undefined) window.clearTimeout(insertPendingTimer);

      if (imovelError) {
        reportDebug('E', 'use-imoveis:add:insert_imovel:error', {
          code: (imovelError as any)?.code || null,
          message: (imovelError as any)?.message || null,
          details: (imovelError as any)?.details || null
        });
        console.error('useImoveis - Erro ao inserir imóvel:', imovelError);
        throw imovelError;
      }

      console.log('useImoveis - Imóvel inserido:', imovelInserido);
      reportDebug('D', 'use-imoveis:add:insert_imovel:success', {
        imovelId: imovelInserido.id
      });

      // Inserir imagens se existirem
      if (imovelData.fotos && imovelData.fotos.length > 0) {
        reportDebug('D', 'use-imoveis:add:insert_images:start', {
          imovelId: imovelInserido.id,
          count: imovelData.fotos.length
        });
        const imagensParaInserir = imovelData.fotos.map((foto, index) => ({
          imovel_id: imovelInserido.id,
          filename: foto.r2Filename || foto.name,
          original_name: foto.name,
          url: foto.url, // URL pública do R2
          size: foto.size,
          type: foto.type,
          is_cover: foto.id === imovelData.coverImageId,
          order_index: index
        }));

        // A inserção das imagens também precisa de timeout: sem ele, uma resposta
        // que nunca chega deixa o botão "Salvar" travado indefinidamente.
        const insertImagesPromise = supabase
          .from('imovel_images')
          .insert(imagensParaInserir);

        const { error: imagensError } = await withTimeout(
          insertImagesPromise,
          SUPABASE_MUTATION_TIMEOUT_MS,
          'Tempo limite ao cadastrar as imagens do imóvel (Supabase). Tente novamente.'
        );

        if (imagensError) {
          reportDebug('E', 'use-imoveis:add:insert_images:error', {
            code: (imagensError as any)?.code || null,
            message: (imagensError as any)?.message || null,
            details: (imagensError as any)?.details || null
          });
          console.error('useImoveis - Erro ao inserir imagens:', imagensError);
          // As fotos são obrigatórias. Se falharem, removemos o imóvel recém-criado
          // para não deixar um registro sem imagens e propagamos o erro ao usuário.
          try {
            await withTimeout(
              supabase.from('imoveis').delete().eq('id', imovelInserido.id),
              SUPABASE_MUTATION_TIMEOUT_MS,
              'Tempo limite ao desfazer o cadastro do imóvel (Supabase).'
            );
          } catch (rollbackError) {
            console.error('useImoveis - Falha ao desfazer cadastro do imóvel:', rollbackError);
          }
          throw new Error(
            `Não foi possível cadastrar as imagens do imóvel: ${
              (imagensError as any)?.message || 'erro desconhecido'
            }`
          );
        }

        reportDebug('D', 'use-imoveis:add:insert_images:success', {
          count: imovelData.fotos.length
        });
      }

      // Recarregar primeira página após inserção
      reportDebug('D', 'use-imoveis:add:reload:start');
      await loadImoveis(1, false);
      reportDebug('D', 'use-imoveis:add:reload:done');
      return { id: imovelInserido.id, ...imovelData };
    } catch (error) {
      reportDebug('D', 'use-imoveis:add:catch', {
        error: error instanceof Error ? error.message : 'unknown'
      });
      console.error('useImoveis - Erro ao adicionar imóvel:', error);
      if (insertPendingTimer !== undefined) window.clearTimeout(insertPendingTimer);
      if (imovelData.fotos?.length && !isSupabaseTimeoutError(error)) {
        await Promise.allSettled(
          imovelData.fotos
            .map(f => f.r2Filename || R2StorageService.extractFilenameFromUrl(f.url || ''))
            .filter((f): f is string => Boolean(f))
            .map(f => R2StorageService.deleteFile(f))
        );
      }
      throw error;
    } finally {
      setIsLoading(false);
      reportDebug('D', 'use-imoveis:add:finally');
    }
  };

  // Atualizar imóvel existente
  const updateImovel = async (id: string, updatedData: Partial<Imovel>) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular atualização para desenvolvimento
      syncListState(
        imoveisListCache.map(imovel => imovel.id === id ? { ...imovel, ...updatedData } : imovel),
        page,
        hasMore,
        totalCount
      );
      return;
    }

    setIsLoading(true);
    reportDebug('D', 'use-imoveis:update:start', {
      id,
      fotosCount: (updatedData as any)?.fotos?.length || 0,
      hasLinkLocalizacao: typeof (updatedData as any)?.link_localizacao === 'string' && (updatedData as any).link_localizacao.length > 0,
      hasLinkVideo: typeof (updatedData as any)?.link_video === 'string' && (updatedData as any).link_video.length > 0
    });
    
    let updatePendingTimer: number | undefined;
    try {
      const { supabase } = await import('../lib/supabase');
      console.log('useImoveis - Atualizando imóvel:', id, updatedData);
      
      // Preparar dados para atualização (excluir campos que não existem na tabela)
      const { fotos, coverImageId, capa, ...dadosImovel } = updatedData;
      
      // Atualizar imóvel principal
      console.log('useImoveis - Dados que serão enviados para o banco:', {
        ...dadosImovel,
        updated_at: new Date().toISOString()
      });
      reportDebug('D', 'use-imoveis:update:imoveis_update:start', {
        id
      });
      const updateStartTs = Date.now();
      updatePendingTimer = window.setTimeout(() => {
        reportDebug('D', 'use-imoveis:update:imoveis_update:still_pending', {
          id,
          elapsedMs: Date.now() - updateStartTs
        });
      }, 8000);
      
      const updatePromise = supabase
        .from('imoveis')
        .update({
          ...dadosImovel,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select('id');

      const { data: updateResult, error: imovelError } = await withTimeout(
        updatePromise,
        SUPABASE_MUTATION_TIMEOUT_MS,
        'Tempo limite ao salvar alterações (Supabase). Tente novamente.'
      );
      if (updatePendingTimer !== undefined) window.clearTimeout(updatePendingTimer);

      console.log('useImoveis - Resultado da atualização:', { updateResult, imovelError });

      if (imovelError) {
        reportDebug('E', 'use-imoveis:update:imoveis_update:error', {
          id,
          code: (imovelError as any)?.code || null,
          message: (imovelError as any)?.message || null,
          details: (imovelError as any)?.details || null
        });
        console.error('useImoveis - Erro ao atualizar imóvel:', imovelError);
        throw imovelError;
      }
      
      if (!updateResult || updateResult.length === 0) {
        reportDebug('E', 'use-imoveis:update:imoveis_update:not_found', {
          id
        });
        console.error('useImoveis - Nenhum registro foi atualizado. ID não encontrado:', id);
        throw new Error(`Imóvel com ID ${id} não foi encontrado no banco de dados`);
      }
      
      console.log('useImoveis - Imóvel atualizado com sucesso:', updateResult[0]);
      reportDebug('D', 'use-imoveis:update:imoveis_update:success', {
        id
      });

      // Atualizar imagens se fornecidas
      if (fotos && fotos.length > 0) {
        // Remover imagens antigas
        reportDebug('D', 'use-imoveis:update:images_delete:start', {
          id,
          count: fotos.length
        });
        await withTimeout(
          supabase
            .from('imovel_images')
            .delete()
            .eq('imovel_id', id),
          SUPABASE_MUTATION_TIMEOUT_MS,
          'Tempo limite ao remover as imagens antigas do imóvel (Supabase). Tente novamente.'
        );

        // Inserir novas imagens
        const imagensParaInserir = fotos.map((foto, index) => ({
          imovel_id: id,
          filename: foto.r2Filename || foto.name,
          original_name: foto.name,
          url: foto.url, // URL pública do R2
          size: foto.size,
          type: foto.type,
          is_cover: foto.id === coverImageId,
          order_index: index
        }));

        const updateImagesPromise = supabase
          .from('imovel_images')
          .insert(imagensParaInserir);

        const { error: imagensError } = await withTimeout(
          updateImagesPromise,
          SUPABASE_MUTATION_TIMEOUT_MS,
          'Tempo limite ao atualizar as imagens do imóvel (Supabase). Tente novamente.'
        );

        if (imagensError) {
          reportDebug('E', 'use-imoveis:update:images_insert:error', {
            id,
            code: (imagensError as any)?.code || null,
            message: (imagensError as any)?.message || null,
            details: (imagensError as any)?.details || null
          });
          console.error('useImoveis - Erro ao atualizar imagens:', imagensError);
          throw new Error(
            `Não foi possível atualizar as imagens do imóvel: ${
              (imagensError as any)?.message || 'erro desconhecido'
            }`
          );
        }

        reportDebug('D', 'use-imoveis:update:images_insert:success', {
          id,
          count: fotos.length
        });
      }

      // Limpar cache e recarregar primeira página após edição
      clearCache();
      reportDebug('D', 'use-imoveis:update:reload:start', {
        id
      });
      await loadImoveis(1, false);
      reportDebug('D', 'use-imoveis:update:reload:done', {
        id
      });
    } catch (error) {
      reportDebug('D', 'use-imoveis:update:catch', {
        id,
        error: error instanceof Error ? error.message : 'unknown'
      });
      console.error('useImoveis - Erro ao atualizar imóvel:', error);
      if (updatePendingTimer !== undefined) window.clearTimeout(updatePendingTimer);
      throw error;
    } finally {
      setIsLoading(false);
      reportDebug('D', 'use-imoveis:update:finally', {
        id
      });
    }
  };

  // Deletar imóvel
  const deleteImovel = async (id: string) => {
    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular exclusão para desenvolvimento
      syncListState(
        imoveisListCache.filter(imovel => imovel.id !== id),
        page,
        hasMore,
        Math.max(0, totalCount - 1)
      );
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

      // Recarregar primeira página após exclusão
      await loadImoveis(1, false);
    } catch (error) {
      console.error('useImoveis - Erro ao deletar imóvel:', error);
      // Fallback: deletar localmente
      syncListState(
        imoveisListCache.filter(imovel => imovel.id !== id),
        page,
        hasMore,
        Math.max(0, totalCount - 1)
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Carregar mais imóveis (para scroll infinito)
  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      loadImoveis(page + 1, true);
    }
  }, [hasMore, isLoading, loadImoveis, page]);

  const reloadImoveis = useCallback((pageNum = 1) => {
    return loadImoveis(pageNum, false);
  }, [loadImoveis]);

  // Buscar um imóvel específico por ID
  const getImovelById = useCallback(async (id: string) => {
    console.log('useImoveis - getImovelById chamado com ID:', id);
    
    // Verificar cache primeiro
    if (imovelCache.has(id)) {
      console.log('useImoveis - Imóvel encontrado no cache:', id);
      return imovelCache.get(id)!;
    }
    
    // Verificar se já está carregado na memória
    const found = imoveis.find(imovel => imovel.id === id);
    if (found) {
      console.log('useImoveis - Imóvel encontrado na memória:', found.titulo);
      imovelCache.set(id, found); // Adicionar ao cache
      return found;
    }
    
    // Verificar configuração do Supabase primeiro
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Em desenvolvimento, buscar dos dados mock (sem delay)
      console.log('useImoveis - Usando dados mock (Supabase não configurado)');
      const mockFound = mockImoveis.find(imovel => imovel.id === id);
      if (mockFound) {
        imovelCache.set(id, mockFound); // Adicionar ao cache
      }
      return mockFound || null;
    }
    
    // Se não estiver na memória, buscar diretamente do Supabase
    console.log('useImoveis - Imóvel não encontrado na memória, buscando do Supabase...');
    
    try {
      
      const { supabase } = await import('../lib/supabase');
      
      const { data, error } = await withTimeout(
        supabase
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
        .eq('id', id)
        .single(),
        SUPABASE_MUTATION_TIMEOUT_MS,
        'Tempo limite ao carregar o imóvel (Supabase). Tente novamente.'
      );
      
      if (error) {
        console.error('useImoveis - Erro ao buscar imóvel por ID:', error);
        return null;
      }
      
      if (data) {
        // Processar imagens
        const fotos = (data.imovel_images || [])
          .sort((a: any, b: any) => a.order_index - b.order_index)
          .map((img: any) => ({
            id: img.id,
            name: img.original_name,
            url: img.url,
            size: img.size,
            type: img.type
          }));

        // Encontrar imagem de capa
        const imagemCapa = data.imovel_images?.find((img: any) => img.is_cover);
        const coverImageId = imagemCapa?.id || fotos[0]?.id || '';
        const capa = imagemCapa?.url || fotos[0]?.url || '';
        
        const imovelFormatado = {
          id: data.id,
          titulo: data.titulo,
          descricao: data.descricao,
          metros_quadrados: data.metros_quadrados || 0,
          area_privativa: data.area_privativa ?? undefined,
          area_total: data.area_total ?? data.metros_quadrados ?? undefined,
          unidade_area: data.unidade_area || 'm²',
          valor: parseFloat(data.valor) || 0,
          valor_venda_na: data.valor_venda_na ?? false,
          valor_aluguel: data.valor_aluguel == null ? null : Number(data.valor_aluguel),
          valor_aluguel_na: data.valor_aluguel_na ?? false,
          condominio: data.condominio == null ? null : Number(data.condominio),
          condominio_na: data.condominio_na ?? false,
          iptu: data.iptu == null ? null : Number(data.iptu),
          iptu_na: data.iptu_na ?? false,
          quartos: data.quartos || 1,
          banheiros: data.banheiros || 1,
          garagem: data.garagem || 0,
          tipo: data.tipo,
          bairro: data.bairro,
          cidade: data.cidade,
          estado: data.estado,
          fotos,
          capa,
          coverImageId,
          link_localizacao: data.link_localizacao || '',
          link_video: data.link_video || '',
          campos_visiveis: data.campos_visiveis || {
            quartos: true,
            banheiros: true,
            garagem: true,
            metros_quadrados: true
          },
          campos_customizados: data.campos_customizados || {}
        };
        
        console.log('useImoveis - Imóvel encontrado no Supabase:', imovelFormatado.titulo);
        imovelCache.set(id, imovelFormatado); // Adicionar ao cache
        return imovelFormatado;
      }
      
      return null;
    } catch (error) {
      console.error('useImoveis - Erro ao buscar imóvel por ID:', error);
      return null;
    }
  }, [imoveis]);

  return {
    imoveis,
    isLoading,
    isInitialized,
    hasMore,
    totalCount,
    page,
    pageSize: PAGE_SIZE,
    addImovel,
    updateImovel,
    deleteImovel,
    getImovelById,
    loadMore,
    reloadImoveis
  };
}
