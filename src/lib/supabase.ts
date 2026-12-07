import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Fallback para desenvolvimento sem Supabase configurado
const isDevelopment = import.meta.env.DEV;

if (!supabaseUrl || !supabaseAnonKey) {
  if (!isDevelopment) {
    throw new Error('Missing Supabase environment variables');
  }
  console.warn('Supabase não configurado - usando dados mock para desenvolvimento');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder-key'
);

// Database types
export interface Database {
  public: {
    Tables: {
      imoveis: {
        Row: {
          id: string;
          titulo: string;
          descricao: string;
          metros_quadrados: number;
          area_privativa: number | null;
          area_total: number | null;
          unidade_area: string;
          valor: number;
          valor_venda_na: boolean;
          valor_aluguel: number | null;
          valor_aluguel_na: boolean;
          condominio: number | null;
          condominio_na: boolean;
          iptu: number | null;
          iptu_na: boolean;
          quartos: number;
          banheiros: number;
          garagem: number;
          tipo: string;
          bairro: string;
          cidade: string;
          estado: string;
          capa: string | null;
          link_localizacao: string | null;
          link_video: string | null;
          campos_visiveis: any;
          campos_customizados: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          titulo: string;
          descricao: string;
          metros_quadrados?: number;
          area_privativa?: number | null;
          area_total?: number | null;
          unidade_area?: string;
          valor: number;
          valor_venda_na?: boolean;
          valor_aluguel?: number | null;
          valor_aluguel_na?: boolean;
          condominio?: number | null;
          condominio_na?: boolean;
          iptu?: number | null;
          iptu_na?: boolean;
          quartos?: number;
          banheiros?: number;
          garagem?: number;
          tipo: string;
          bairro: string;
          cidade: string;
          estado: string;
          capa?: string | null;
          link_localizacao?: string | null;
          link_video?: string | null;
          campos_visiveis?: any;
          campos_customizados?: any;
        };
        Update: {
          titulo?: string;
          descricao?: string;
          metros_quadrados?: number;
          area_privativa?: number | null;
          area_total?: number | null;
          unidade_area?: string;
          valor?: number;
          valor_venda_na?: boolean;
          valor_aluguel?: number | null;
          valor_aluguel_na?: boolean;
          condominio?: number | null;
          condominio_na?: boolean;
          iptu?: number | null;
          iptu_na?: boolean;
          quartos?: number;
          banheiros?: number;
          garagem?: number;
          tipo?: string;
          bairro?: string;
          cidade?: string;
          estado?: string;
          capa?: string | null;
          link_localizacao?: string | null;
          link_video?: string | null;
          campos_visiveis?: any;
          campos_customizados?: any;
          updated_at?: string;
        };
      };
      blog_posts: {
        Row: {
          id: string;
          titulo: string;
          conteudo: string;
          resumo: string | null;
          autor: string;
          slug: string;
          status: string;
          tags: any;
          imagem_capa: string | null;
          meta_description: string | null;
          visualizacoes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          titulo: string;
          conteudo: string;
          resumo?: string | null;
          autor?: string;
          slug: string;
          status?: string;
          tags?: any;
          imagem_capa?: string | null;
          meta_description?: string | null;
          visualizacoes?: number;
        };
        Update: {
          titulo?: string;
          conteudo?: string;
          resumo?: string | null;
          autor?: string;
          slug?: string;
          status?: string;
          tags?: any;
          imagem_capa?: string | null;
          meta_description?: string | null;
          visualizacoes?: number;
          updated_at?: string;
        };
      };
      site_config: {
        Row: {
          id: string;
          config_key: string;
          config_value: string | null;
          config_type: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          config_key: string;
          config_value?: string | null;
          config_type?: string;
          description?: string | null;
        };
        Update: {
          config_value?: string | null;
          config_type?: string;
          description?: string | null;
          updated_at?: string;
        };
      };
      admin_users: {
        Row: {
          id: string;
          email: string;
          password_hash: string;
          name: string;
          role: string;
          status: string;
          last_login: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          password_hash: string;
          name: string;
          role?: string;
          status?: string;
          last_login?: string | null;
        };
        Update: {
          email?: string;
          password_hash?: string;
          name?: string;
          role?: string;
          status?: string;
          last_login?: string | null;
          updated_at?: string;
        };
      };
      social_proofs: {
        Row: {
          id: string;
          media_type: string;
          url: string;
          filename: string;
          description: string | null;
          order_index: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          media_type: string;
          url: string;
          filename: string;
          description?: string | null;
          order_index?: number;
        };
        Update: {
          media_type?: string;
          url?: string;
          filename?: string;
          description?: string | null;
          order_index?: number;
          updated_at?: string;
        };
      };
      imovel_images: {
        Row: {
          id: string;
          imovel_id: string;
          filename: string;
          original_name: string;
          url: string;
          size: number;
          type: string;
          is_cover: boolean;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          imovel_id: string;
          filename: string;
          original_name: string;
          url: string;
          size?: number;
          type: string;
          is_cover?: boolean;
          order_index?: number;
        };
        Update: {
          filename?: string;
          original_name?: string;
          url?: string;
          size?: number;
          type?: string;
          is_cover?: boolean;
          order_index?: number;
        };
      };
    };
  };
}
