import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      // Verificar se Supabase está configurado
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        // Verificar localStorage para desenvolvimento
        const savedUser = localStorage.getItem('auth_user');
        if (savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
          } catch (error) {
            console.error('Erro ao carregar usuário do localStorage:', error);
          }
        }
        setIsLoading(false);
        return;
      }

      // Tentar usar Supabase
      try {
        const { supabase } = await import('../lib/supabase');
        
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // Criar usuário baseado na sessão do Supabase Auth
          const userData = {
            id: session.user.id,
            email: session.user.email || '',
            name: session.user.user_metadata?.name || 'Administrador',
            role: 'admin' as const
          };
          
          setUser(userData);
          localStorage.setItem('auth_user', JSON.stringify(userData));
        }
        
        // Escutar mudanças na autenticação
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            console.log('AuthContext - Auth state changed:', event, session);
            
            if (session?.user) {
              const userData = {
                id: session.user.id,
                email: session.user.email || '',
                name: session.user.user_metadata?.name || 'Administrador',
                role: 'admin' as const
              };
              
              setUser(userData);
              localStorage.setItem('auth_user', JSON.stringify(userData));
            } else {
              setUser(null);
              localStorage.removeItem('auth_user');
            }
          }
        );

        // Cleanup subscription quando componente desmontar
        return () => subscription.unsubscribe();
      } catch (supabaseError) {
        console.error('Erro ao conectar com Supabase Auth:', supabaseError);
      }
    } catch (error) {
      console.error('Erro ao verificar sessão:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    console.log('AuthContext - Iniciando login para:', email);
    
    try {
      // Verificar se Supabase está configurado
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
        // Login de desenvolvimento
        if (email === 'admin@imovelpro.com' && password === 'admin123') {
          const userData = {
            id: '1',
            email: 'admin@imovelpro.com',
            name: 'Administrador',
            role: 'admin' as const
          };
          setUser(userData);
          localStorage.setItem('auth_user', JSON.stringify(userData));
          setIsLoading(false);
          return true;
        } else {
          setIsLoading(false);
          return false;
        }
      }

      const { supabase } = await import('../lib/supabase');
      
      // Tentar fazer login diretamente no Supabase Auth
      console.log('AuthContext - Tentando login no Supabase Auth...');
      
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (authError) {
        console.error('AuthContext - Erro de autenticação:', authError);
        
        // Se o usuário não existe no Auth, tentar criar
        if (authError.message.includes('Invalid login credentials')) {
          console.log('AuthContext - Usuário não existe no Auth, tentando criar...');
          
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
              data: {
                name: 'Administrador',
                role: 'admin'
              }
            }
          });

          if (signUpError) {
            console.error('AuthContext - Erro ao criar usuário:', signUpError);
            setIsLoading(false);
            return false;
          }

          console.log('AuthContext - Usuário criado no Auth:', signUpData);
          
          // Se criou com sucesso, tentar login novamente
          if (signUpData.user) {
            const { error: loginError } = await supabase.auth.signInWithPassword({
              email: email,
              password: password
            });
            
            if (loginError) {
              console.error('AuthContext - Erro no segundo login:', loginError);
              setIsLoading(false);
              return false;
            }
          }
        } else {
          setIsLoading(false);
          return false;
        }
      }

      console.log('AuthContext - Login realizado com sucesso');
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Erro no login:', error);
      setIsLoading(false);
      return false;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    if (!user) return false;

    // Verificar se Supabase está configurado
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    
    if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
      // Simular mudança de senha para desenvolvimento
      console.log('AuthContext - Simulando mudança de senha (desenvolvimento)');
      return true;
    }

    try {
      const { supabase } = await import('../lib/supabase');
      
      // Atualizar senha no Supabase Auth
      const { error: authError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (authError) {
        console.error('Erro ao atualizar senha no Auth:', authError);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      
      if (supabaseUrl && supabaseUrl !== 'your_supabase_url_here') {
        const { supabase } = await import('../lib/supabase');
        await supabase.auth.signOut();
      }
      
      setUser(null);
      localStorage.removeItem('auth_user');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      // Mesmo com erro, limpar estado local
      setUser(null);
      localStorage.removeItem('auth_user');
    }
  };

  const value = {
    user,
    login,
    changePassword,
    logout,
    isAuthenticated: !!user,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}