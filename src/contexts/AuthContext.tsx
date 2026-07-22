import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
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

  const reportDebug = (_hypothesisId: string, _msg: string, _data: Record<string, unknown> = {}) => {};

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const initializeAuth = async () => {
      unsubscribe = await checkSession();
    };

    initializeAuth();

    return () => unsubscribe?.();
  }, []);

  const clearLocalAuth = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
  };

  const persistAdminUser = (admin: {
    email: string;
    name: string;
    role: string;
  }, authUserId: string) => {
    const userData: User = {
      id: authUserId,
      email: admin.email,
      name: admin.name || 'Administrador',
      role: admin.role === 'super_admin' ? 'super_admin' : 'admin'
    };

    setUser(userData);
    localStorage.setItem('auth_user', JSON.stringify(userData));
  };

  const getAuthorizedAdmin = async (authUserId?: string, email?: string) => {
    const { supabase } = await import('../lib/supabase');
    const normalizedEmail = email?.toLowerCase();
    reportDebug('A', 'getAuthorizedAdmin:start', {
      authUserId: authUserId || null,
      email: normalizedEmail || null
    });

    if (authUserId) {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id, email, name, role, status')
        .eq('auth_user_id', authUserId)
        .eq('status', 'active')
        .maybeSingle();

      if (error) {
        reportDebug('A', 'getAuthorizedAdmin:query_by_auth_user_id_error', {
          code: error.code || null,
          message: error.message
        });
        console.error('Erro ao validar admin por auth_user_id:', error);
      } else if (data) {
        reportDebug('B', 'getAuthorizedAdmin:found_by_auth_user_id', {
          adminId: data.id,
          adminEmail: data.email,
          role: data.role,
          status: data.status
        });
        return data;
      }
    }

    if (!normalizedEmail) {
      return null;
    }

    const { data, error } = await supabase
      .from('admin_users')
      .select('id, email, name, role, status')
      .eq('email', normalizedEmail)
      .eq('status', 'active')
      .maybeSingle();

    if (error) {
      reportDebug('A', 'getAuthorizedAdmin:query_by_email_error', {
        code: error.code || null,
        message: error.message,
        email: normalizedEmail || null
      });
      console.error('Erro ao validar admin por email:', error);
      return null;
    }

    reportDebug(data ? 'E' : 'C', 'getAuthorizedAdmin:query_by_email_result', {
      found: !!data,
      adminId: data?.id || null,
      adminEmail: data?.email || null,
      role: data?.role || null,
      status: data?.status || null
    });

    return data;
  };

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

        const syncSession = async (session: any) => {
          reportDebug('D', 'checkSession:syncSession', {
            hasSession: !!session,
            authUserId: session?.user?.id || null,
            email: session?.user?.email || null
          });

          if (!session?.user) {
            reportDebug('D', 'checkSession:no_session');
            clearLocalAuth();
            return;
          }

          const admin = await getAuthorizedAdmin(session.user.id, session.user.email);

          if (!admin) {
            reportDebug('A', 'checkSession:unauthorized_session', {
              authUserId: session.user.id,
              email: session.user.email || null
            });
            console.warn('AuthContext - Sessão sem permissão administrativa ativa');
            await supabase.auth.signOut();
            clearLocalAuth();
            return;
          }

          reportDebug('D', 'checkSession:authorized_session', {
            authUserId: session.user.id,
            adminId: admin.id,
            adminEmail: admin.email,
            role: admin.role
          });
          persistAdminUser(admin, session.user.id);

          if (session.user.email && admin.email !== session.user.email.toLowerCase()) {
            await supabase
              .from('admin_users')
              .update({
                email: session.user.email.toLowerCase(),
                updated_at: new Date().toISOString()
              })
              .eq('id', admin.id);
          }

          await supabase
            .from('admin_users')
            .update({
              auth_user_id: session.user.id,
              updated_at: new Date().toISOString()
            })
            .eq('id', admin.id)
            .is('auth_user_id', null);
        };

        const { data: { session } } = await supabase.auth.getSession();
        reportDebug('D', 'checkSession:getSession_result', {
          hasSession: !!session,
          authUserId: session?.user?.id || null,
          email: session?.user?.email || null
        });
        await syncSession(session);

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
          reportDebug('D', 'checkSession:onAuthStateChange', {
            event,
            hasSession: !!session,
            authUserId: session?.user?.id || null,
            email: session?.user?.email || null
          });
          console.log('AuthContext - Auth state changed:', event, session);
          await syncSession(session);
        });

        return () => subscription.unsubscribe();
      } catch (supabaseError) {
        console.error('Erro ao conectar com Supabase Auth:', supabaseError);
        clearLocalAuth();
      }
    } catch (error) {
      console.error('Erro ao verificar sessão:', error);
      clearLocalAuth();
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
          persistAdminUser({
            email: 'admin@imovelpro.com',
            name: 'Administrador',
            role: 'super_admin'
          }, '1');
          return true;
        }

        clearLocalAuth();
        return false;
      }

      const { supabase } = await import('../lib/supabase');
      
      console.log('AuthContext - Tentando login no Supabase Auth...');
      reportDebug('C', 'login:signInWithPassword:start', {
        email: email.toLowerCase()
      });
      
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (authError || !authData.user) {
        reportDebug('C', 'login:signInWithPassword:error', {
          code: authError?.code || null,
          message: authError?.message || null,
          email: email.toLowerCase()
        });
        console.error('AuthContext - Erro de autenticação:', authError);
        clearLocalAuth();
        return false;
      }

      reportDebug('C', 'login:signInWithPassword:success', {
        authUserId: authData.user.id,
        email: authData.user.email || null
      });

      const admin = await getAuthorizedAdmin(authData.user.id, authData.user.email);

      if (!admin) {
        reportDebug('A', 'login:authenticated_but_not_authorized', {
          authUserId: authData.user.id,
          email: authData.user.email || null
        });
        console.error('AuthContext - Usuário autenticado, mas não autorizado no painel');
        await supabase.auth.signOut();
        clearLocalAuth();
        return false;
      }

      reportDebug('D', 'login:authorized_admin', {
        authUserId: authData.user.id,
        adminId: admin.id,
        adminEmail: admin.email,
        role: admin.role
      });
      persistAdminUser(admin, authData.user.id);

      await supabase
        .from('admin_users')
        .update({
          auth_user_id: authData.user.id,
          last_login: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', admin.id);

      console.log('AuthContext - Login realizado com sucesso');
      return true;
    } catch (error) {
      console.error('Erro no login:', error);
      clearLocalAuth();
      return false;
    } finally {
      setIsLoading(false);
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
