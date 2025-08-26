import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  logo: string;
  favicon: string;
  siteName: string;
  webhookUrl: string;
  contactInfo: {
    email: string;
    phone: string;
    cnpj: string;
    address: string;
  };
}

interface ThemeContextType {
  theme: ThemeConfig;
  updateTheme: (newTheme: Partial<ThemeConfig>) => Promise<void>;
  resetTheme: () => void;
  isLoading: boolean;
}

const defaultTheme: ThemeConfig = {
  primaryColor: '#3B82F6', // blue-600
  secondaryColor: '#10B981', // green-600
  logo: '',
  favicon: '',
  siteName: 'ImóvelPro',
  webhookUrl: 'https://meu-n8n.com/webhook/imovel',
  contactInfo: {
    email: 'contato@imovelpro.com',
    phone: '(11) 99999-9999',
    cnpj: '12.345.678/0001-90',
    address: 'São Paulo, SP - Brasil'
  }
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<ThemeConfig>(defaultTheme);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadThemeFromSupabase();
  }, []);

  const loadThemeFromSupabase = async () => {
    try {
      // Verificar se Supabase está configurado
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        console.log('ThemeContext - Supabase não configurado, usando localStorage');
        loadThemeFromLocalStorage();
        return;
      }

      const { supabase } = await import('../lib/supabase');
      console.log('ThemeContext - Carregando configurações do Supabase...');
      
      const { data, error } = await supabase
        .from('site_config')
        .select('config_key, config_value, config_type');

      if (error) {
        console.error('ThemeContext - Erro ao carregar do Supabase, usando localStorage:', error);
        loadThemeFromLocalStorage();
        return;
      }

      if (data && data.length > 0) {
        console.log('ThemeContext - Configurações carregadas:', data);
        
        // Mapeamento de chaves do banco para React
        const mapeamento: { [key: string]: string } = {
          'site_name': 'siteName',
          'primary_color': 'primaryColor',
          'secondary_color': 'secondaryColor',
          'logo_url': 'logo',
          'favicon_url': 'favicon',
          'webhook_url': 'webhookUrl',
          'contact_info': 'contactInfo'
        };

        const configuracoes = { ...defaultTheme };

        // Processar configurações do banco
        data.forEach((row: any) => {
          const dbKey = row.config_key;
          const value = row.config_value;
          const type = row.config_type;

          // Pular configuração completa do tema (é backup)
          if (dbKey === 'theme_config') {
            return;
          }

          // Mapear chave do banco para React
          if (mapeamento[dbKey]) {
            const reactKey = mapeamento[dbKey] as keyof ThemeConfig;

            // Processar valor baseado no tipo
            if (type === 'json' && value) {
              try {
                configuracoes[reactKey] = JSON.parse(value);
              } catch (e) {
                console.error('Erro ao parsear JSON:', e);
                configuracoes[reactKey] = defaultTheme[reactKey];
              }
            } else if (type === 'boolean') {
              configuracoes[reactKey] = value === 'true' || value === '1';
            } else if (type === 'number') {
              configuracoes[reactKey] = parseFloat(value) || defaultTheme[reactKey];
            } else {
              configuracoes[reactKey] = value || defaultTheme[reactKey];
            }
          }
        });

        setTheme(configuracoes);
      } else {
        console.log('ThemeContext - Nenhuma configuração encontrada, usando padrão');
        loadThemeFromLocalStorage();
      }
    } catch (error) {
      console.error('ThemeContext - Erro ao carregar tema do Supabase:', error);
      // Fallback para localStorage se Supabase falhar
      loadThemeFromLocalStorage();
    } finally {
      setIsLoading(false);
    }
  };

  const loadThemeFromLocalStorage = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      try {
        const parsedTheme = JSON.parse(savedTheme);
        setTheme({ ...defaultTheme, ...parsedTheme });
      } catch (error) {
        console.error('Erro ao carregar tema do localStorage:', error);
        setTheme(defaultTheme);
      }
    } else {
      setTheme(defaultTheme);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    // Aplicar cores CSS customizadas
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primaryColor);
    root.style.setProperty('--secondary-color', theme.secondaryColor);
    
    // Aplicar favicon
    const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (favicon && theme.favicon) {
      favicon.href = theme.favicon;
    } else if (theme.favicon) {
      // Criar elemento favicon se não existir
      const newFavicon = document.createElement('link');
      newFavicon.rel = 'icon';
      newFavicon.type = 'image/x-icon';
      newFavicon.href = theme.favicon;
      document.head.appendChild(newFavicon);
    }
  }, [theme]);

  const updateTheme = async (newTheme: Partial<ThemeConfig>) => {
    const updatedTheme = { ...theme, ...newTheme };
    setTheme(updatedTheme);
    
    // Salvar no localStorage como backup
    localStorage.setItem('theme', JSON.stringify(updatedTheme));
    
    // Salvar no Supabase se estiver configurado
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        console.log('ThemeContext - Supabase não configurado, salvando apenas no localStorage');
        return;
      }

      const { supabase } = await import('../lib/supabase');
      console.log('ThemeContext - Salvando configurações no Supabase:', updatedTheme);
      
      // Mapeamento de chaves React para banco
      const configuracoes = [
        { key: 'site_name', value: updatedTheme.siteName, type: 'string' },
        { key: 'primary_color', value: updatedTheme.primaryColor, type: 'string' },
        { key: 'secondary_color', value: updatedTheme.secondaryColor, type: 'string' },
        { key: 'logo_url', value: updatedTheme.logo, type: 'string' },
        { key: 'favicon_url', value: updatedTheme.favicon, type: 'string' },
        { key: 'webhook_url', value: updatedTheme.webhookUrl, type: 'string' },
        { key: 'contact_info', value: JSON.stringify(updatedTheme.contactInfo), type: 'json' },
        { key: 'theme_config', value: JSON.stringify(updatedTheme), type: 'json' }
      ];

      // Usar upsert para inserir ou atualizar cada configuração
      for (const config of configuracoes) {
        const { error } = await supabase
          .from('site_config')
          .upsert({
            config_key: config.key,
            config_value: config.value,
            config_type: config.type,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'config_key'
          });

        if (error) {
          console.error(`Erro ao salvar configuração ${config.key}:`, error);
        }
      }
      
      console.log('ThemeContext - Configurações salvas no Supabase');
    } catch (error) {
      console.error('ThemeContext - Erro ao salvar tema no Supabase:', error);
    }
  };

  const resetTheme = async () => {
    setTheme(defaultTheme);
    localStorage.removeItem('theme');
    
    // Resetar no Supabase se estiver configurado
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (supabaseUrl && supabaseUrl !== 'your_supabase_url_here') {
        await updateTheme(defaultTheme);
      }
    } catch (error) {
      console.error('Erro ao resetar tema no Supabase:', error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, resetTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}