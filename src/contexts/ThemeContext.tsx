import React, { createContext, useContext, useState, useEffect, useLayoutEffect, ReactNode } from 'react';

export interface ContactCustomFieldConfig {
  id: string;
  nome: string;
  tipo: 'text' | 'number' | 'date' | 'textarea' | 'currency_brl';
  obrigatorio: boolean;
}

export interface HeroBannerConfig {
  id: string;
  desktopUrl: string;
  mobileUrl: string;
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  logo: string; // Mantido para compatibilidade
  logoHorizontal: string;
  logoQuadrada: string;
  favicon: string;
  siteName: string;
  webhookUrl: string;
  googleTagManagerId: string;
  contactInfo: {
    email: string;
    phone: string;
    cnpj: string;
    address: string;
    razaoSocial: string;
    creci: string;
    facebook: string;
    instagram: string;
    mapsEmbedUrl: string;
    googleReviewUrl: string;
  };
  contactFormFields: ContactCustomFieldConfig[];
  heroBanners: HeroBannerConfig[];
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
  logo: '', // Mantido para compatibilidade
  logoHorizontal: '',
  logoQuadrada: '',
  favicon: '',
  siteName: 'ImóvelPro',
  webhookUrl: 'https://meu-n8n.com/webhook/imovel',
  googleTagManagerId: '',
  contactInfo: {
    email: 'contato@imovelpro.com',
    phone: '(11) 99999-9999',
    cnpj: '12.345.678/0001-90',
    address: 'São Paulo, SP - Brasil',
    razaoSocial: 'ImóvelPro Ltda',
    creci: '',
    facebook: '',
    instagram: '',
    mapsEmbedUrl: '',
    googleReviewUrl: ''
  },
  contactFormFields: [],
  heroBanners: []
};

const GTM_SCRIPT_ID = 'gtm-script';
const GTM_NOSCRIPT_ID = 'gtm-noscript';
const GTM_IFRAME_ID = 'gtm-noscript-iframe';
const THEME_LOAD_TIMEOUT_MS = 10000;

const withTimeout = <T,>(promise: PromiseLike<T>, timeoutMs: number): Promise<T> => {
  let timer: number | undefined;
  const timeout = new Promise<T>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error('Tempo limite ao carregar o tema do site.')), timeoutMs);
  });

  return Promise.race([Promise.resolve(promise), timeout]).finally(() => {
    if (timer !== undefined) window.clearTimeout(timer);
  });
};

const extractGtmContainerId = (value: string) => {
  const match = value.match(/GTM-[A-Z0-9]+/i);
  return match ? match[0].toUpperCase() : '';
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
      
      const { data, error } = await withTimeout(
        supabase
          .from('site_config')
          .select('config_key, config_value, config_type'),
        THEME_LOAD_TIMEOUT_MS
      );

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
          'logo_horizontal_url': 'logoHorizontal',
          'logo_quadrada_url': 'logoQuadrada',
          'favicon_url': 'favicon',
          'webhook_url': 'webhookUrl',
          'google_tag_manager_id': 'googleTagManagerId',
          'contact_info': 'contactInfo',
          'contact_form_fields': 'contactFormFields',
          'hero_banners': 'heroBanners'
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
                const parsedValue = JSON.parse(value);
                if (reactKey === 'contactInfo') {
                  configuracoes.contactInfo = {
                    ...defaultTheme.contactInfo,
                    ...parsedValue
                  };
                } else {
                  configuracoes[reactKey] = parsedValue;
                }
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
        setTheme({
          ...defaultTheme,
          ...parsedTheme,
          contactInfo: {
            ...defaultTheme.contactInfo,
            ...(parsedTheme.contactInfo || {})
          }
        });
      } catch (error) {
        console.error('Erro ao carregar tema do localStorage:', error);
        setTheme(defaultTheme);
      }
    } else {
      setTheme(defaultTheme);
    }
    setIsLoading(false);
  };

  useLayoutEffect(() => {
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

  useEffect(() => {
    const containerId = extractGtmContainerId(theme.googleTagManagerId || '');
    const existingScript = document.getElementById(GTM_SCRIPT_ID);
    const existingNoScript = document.getElementById(GTM_NOSCRIPT_ID);

    existingScript?.remove();
    existingNoScript?.remove();

    if (!containerId) {
      return;
    }

    const windowWithDataLayer = window as Window & { dataLayer?: Array<Record<string, unknown>> };
    windowWithDataLayer.dataLayer = windowWithDataLayer.dataLayer || [];
    windowWithDataLayer.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js'
    });

    const script = document.createElement('script');
    script.id = GTM_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
    document.head.appendChild(script);

    const noScript = document.createElement('noscript');
    noScript.id = GTM_NOSCRIPT_ID;

    const iframe = document.createElement('iframe');
    iframe.id = GTM_IFRAME_ID;
    iframe.src = `https://www.googletagmanager.com/ns.html?id=${containerId}`;
    iframe.height = '0';
    iframe.width = '0';
    iframe.style.display = 'none';
    iframe.style.visibility = 'hidden';

    noScript.appendChild(iframe);
    document.body.insertBefore(noScript, document.body.firstChild);
  }, [theme.googleTagManagerId]);

  const updateTheme = async (newTheme: Partial<ThemeConfig>) => {
    const updatedTheme = {
      ...theme,
      ...newTheme,
      contactInfo: {
        ...theme.contactInfo,
        ...(newTheme.contactInfo || {})
      }
    };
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
        { key: 'site_name', value: updatedTheme.siteName, type: 'string', description: 'Nome do site' },
        { key: 'primary_color', value: updatedTheme.primaryColor, type: 'string', description: 'Cor primária' },
        { key: 'secondary_color', value: updatedTheme.secondaryColor, type: 'string', description: 'Cor secundária' },
        { key: 'logo_url', value: updatedTheme.logo, type: 'string', description: 'Logo principal' },
        { key: 'logo_horizontal_url', value: updatedTheme.logoHorizontal, type: 'string', description: 'Logo horizontal' },
        { key: 'logo_quadrada_url', value: updatedTheme.logoQuadrada, type: 'string', description: 'Logo quadrada' },
        { key: 'favicon_url', value: updatedTheme.favicon, type: 'string', description: 'Favicon' },
        { key: 'webhook_url', value: updatedTheme.webhookUrl, type: 'string', description: 'Webhook principal' },
        { key: 'google_tag_manager_id', value: extractGtmContainerId(updatedTheme.googleTagManagerId), type: 'string', description: 'ID do Google Tag Manager' },
        { key: 'contact_info', value: JSON.stringify(updatedTheme.contactInfo), type: 'json', description: 'Informações de contato' },
        { key: 'contact_form_fields', value: JSON.stringify(updatedTheme.contactFormFields), type: 'json', description: 'Campos extras do formulário' },
        { key: 'hero_banners', value: JSON.stringify(updatedTheme.heroBanners), type: 'json', description: 'Lista de banners da Hero com imagens para desktop e mobile' },
        { key: 'theme_config', value: JSON.stringify(updatedTheme), type: 'json', description: 'Backup completo do tema' }
      ];

      const saveErrors: string[] = [];

      // Usar upsert para inserir ou atualizar cada configuração
      for (const config of configuracoes) {
        const { error } = await supabase
          .from('site_config')
          .upsert({
            config_key: config.key,
            config_value: config.value,
            config_type: config.type,
            description: config.description,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'config_key'
          });

        if (error) {
          console.error(`Erro ao salvar configuração ${config.key}:`, error);
          saveErrors.push(`${config.key}: ${error.message}`);
        }
      }

      if (saveErrors.length > 0) {
        throw new Error(`Falha ao salvar no Supabase: ${saveErrors.join(' | ')}`);
      }
      
      console.log('ThemeContext - Configurações salvas no Supabase');
    } catch (error) {
      console.error('ThemeContext - Erro ao salvar tema no Supabase:', error);
      throw error;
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
      {isLoading ? (
        <div
          className="min-h-screen flex items-center justify-center bg-gray-50"
          role="status"
          aria-live="polite"
        >
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-500" />
            <p className="text-gray-600">Carregando o site...</p>
          </div>
        </div>
      ) : children}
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
