import { useCallback, useEffect, useState } from 'react';

export type SocialProofMediaType = 'image' | 'video';

export interface SocialProofItem {
  id: string;
  mediaType: SocialProofMediaType;
  url: string;
  filename: string;
  description?: string;
  orderIndex: number;
  createdAt: string;
}

export function useSocialProofs() {
  const [items, setItems] = useState<SocialProofItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const loadSocialProofs = useCallback(async () => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        setItems([]);
        setIsInitialized(true);
        return;
      }

      const { supabase } = await import('../lib/supabase');
      const { data, error } = await supabase
        .from('social_proofs')
        .select('*')
        .order('order_index', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        setItems([]);
        setIsInitialized(true);
        return;
      }

      const formatted = (data || []).map((row: any) => ({
        id: row.id,
        mediaType: row.media_type as SocialProofMediaType,
        url: row.url,
        filename: row.filename,
        description: row.description || undefined,
        orderIndex: row.order_index ?? 0,
        createdAt: row.created_at,
      }));

      setItems(formatted);
      setIsInitialized(true);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  useEffect(() => {
    if (!isInitialized) {
      loadSocialProofs();
    }
  }, [isInitialized, loadSocialProofs]);

  const addSocialProof = useCallback(async (payload: Omit<SocialProofItem, 'id' | 'createdAt'>) => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      const now = new Date().toISOString();
      const fake: SocialProofItem = {
        id: `${Date.now()}`,
        createdAt: now,
        ...payload,
      };
      setItems(prev => [fake, ...prev]);
      return fake;
    }

    const { supabase } = await import('../lib/supabase');
    const { data, error } = await supabase
      .from('social_proofs')
      .insert({
        media_type: payload.mediaType,
        url: payload.url,
        filename: payload.filename,
        description: payload.description || null,
        order_index: payload.orderIndex ?? 0,
      })
      .select('*')
      .single();

    if (error) throw error;

    const created: SocialProofItem = {
      id: data.id,
      mediaType: data.media_type,
      url: data.url,
      filename: data.filename,
      description: data.description || undefined,
      orderIndex: data.order_index ?? 0,
      createdAt: data.created_at,
    };

    setItems(prev => [created, ...prev]);
    return created;
  }, []);

  const deleteSocialProof = useCallback(async (id: string) => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      setItems(prev => prev.filter(i => i.id !== id));
      return;
    }

    const { supabase } = await import('../lib/supabase');
    const { error } = await supabase.from('social_proofs').delete().eq('id', id);
    if (error) throw error;
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateSocialProof = useCallback(async (id: string, patch: Partial<Pick<SocialProofItem, 'description' | 'orderIndex'>>) => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      setItems(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i));
      return;
    }

    const { supabase } = await import('../lib/supabase');
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.description !== undefined) updates.description = patch.description || null;
    if (patch.orderIndex !== undefined) updates.order_index = patch.orderIndex;
    const { error } = await supabase
      .from('social_proofs')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i));
  }, []);

  return {
    items,
    isLoading,
    reload: loadSocialProofs,
    addSocialProof,
    deleteSocialProof,
    updateSocialProof,
  };
}

