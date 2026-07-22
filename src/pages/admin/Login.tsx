import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Building2, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, isAuthenticated, isLoading } = useAuth();
  const { theme } = useTheme();

  const reportDebug = (_hypothesisId: string, _msg: string, _data: Record<string, unknown> = {}) => {};

  // Atualizar título da página
  React.useEffect(() => {
    document.title = `Login - ${theme.siteName}`;
    
    // Cleanup: restaurar título original quando sair da página
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  if (isAuthenticated) {
    // #region debug-point D:login-redirect
    reportDebug('D', 'login-page:isAuthenticated_redirect', {
      pathname: window.location.pathname
    });
    // #endregion
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // #region debug-point C:login-submit
    reportDebug('C', 'login-page:submit', {
      email: email.toLowerCase()
    });
    // #endregion

    console.log('Tentando fazer login com:', { email, password: '***' });

    try {
      const success = await login(email, password);
      if (!success) {
        // #region debug-point C:login-failed
        reportDebug('C', 'login-page:login_returned_false', {
          email: email.toLowerCase()
        });
        // #endregion
        setError('Email ou senha incorretos. Verifique suas credenciais.');
      } else {
        // #region debug-point D:login-success
        reportDebug('D', 'login-page:login_returned_true', {
          email: email.toLowerCase()
        });
        // #endregion
        console.log('Login realizado com sucesso!');
      }
    } catch (error) {
      // #region debug-point C:login-exception
      reportDebug('C', 'login-page:exception', {
        email: email.toLowerCase(),
        error: error instanceof Error ? error.message : 'unknown'
      });
      // #endregion
      console.error('Erro durante o login:', error);
      setError('Erro interno. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Imagem lateral - apenas desktop */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <div 
          className="w-full h-screen bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url("https://images.pexels.com/photos/33659656/pexels-photo-33659656.jpeg")'
          }}
        >
          <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
            <div className="text-center text-white px-8">
              <div className="flex justify-center mb-6">
                {theme.logo ? (
                  <img src={theme.logo} alt={theme.siteName} className="h-16 object-contain" />
                ) : (
                  <Building2 className="h-16 w-16" style={{ color: theme.primaryColor }} />
                )}
              </div>
              {/* <h1 className="text-4xl font-bold mb-4">{theme.siteName}</h1>
              <p className="text-xl opacity-90">Sistema de Gestão Imobiliária</p> */}
            </div>
          </div>
        </div>
      </div>

      {/* Formulário de login */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 relative">
        {/* Botão de voltar - canto superior esquerdo */}
        <div className="absolute top-6 left-6">
          <Link 
            to="/" 
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200 bg-white rounded-lg shadow-sm hover:shadow-md"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Home
          </Link>
        </div>

        <div className="max-w-md w-full space-y-8">
          {/* Logo e título - apenas mobile */}
          <div className="text-center lg:hidden">
            <div className="flex justify-center">
              {theme.logo ? (
                <img src={theme.logo} alt={theme.siteName} className="h-12 w-12 object-contain" />
              ) : (
                <Building2 className="h-12 w-12" style={{ color: theme.primaryColor }} />
              )}
            </div>
            <h2 className="mt-6 text-3xl font-bold text-gray-900">
              Painel Administrativo
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Faça login para acessar o sistema
            </p>
          </div>

          {/* Título para desktop */}
          <div className="hidden lg:block text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Painel Administrativo
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Faça login para acessar o sistema
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="admin@imovelpro.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Senha
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="admin123"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}
{/* 
          <div className="bg-blue-50 p-4 rounded-md mb-4">
            <p className="text-sm text-blue-800">
              <strong>Credenciais de teste:</strong><br />
              Email: admin@imovelpro.com<br />
              Senha: admin123
            </p>
          </div> */}

          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-md">
            <p className="text-sm text-yellow-800">
              <strong>Esqueceu sua senha?</strong><br />

            </p>
            <div className="mt-2 text-xs text-yellow-700">
              📧 agencia.promovaonline@gmail.com<br />
              📱 (61) 99000-3695
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
          </form>
        </div>
      </div>
    </div>
  );
}
