import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useTheme } from './contexts/ThemeContext';

// Components
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './components/admin/AdminLayout';

// Pages
import { Home } from './pages/Home';
import { Imoveis } from './pages/Imoveis';
import { ImoveisInfiniteScroll } from './pages/ImoveisInfiniteScroll';
import { DetalhesImovel } from './pages/DetalhesImovel';
import { BlogList } from './pages/blog/BlogList';
import { BlogPost } from './pages/blog/BlogPost';
import { SobreNos } from './pages/SobreNos';
import { Contato } from './pages/Contato';
import { NotFound } from './pages/NotFound';

// Admin Pages
import { Login } from './pages/admin/Login';
import { Dashboard } from './pages/admin/Dashboard';
import { FormImovel } from './pages/admin/FormImovel';
import { BlogDashboard } from './pages/admin/BlogDashboard';
import { BlogForm } from './pages/admin/BlogForm';
import { Configuracoes } from './pages/admin/Configuracoes';
import { ProvasSociais } from './pages/admin/ProvasSociais';

// Contexts
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

function AppContent() {
  const { theme } = useTheme();

  useEffect(() => {
    // Atualizar título da página dinamicamente
    document.title = theme.siteName;
  }, [theme.siteName]);

  useEffect(() => {
    try {
      AOS.init({
        duration: 800,
        once: true,
        easing: 'ease-out-cubic',
      });
    } catch (error) {
      console.error('Erro ao inicializar AOS:', error);
    }
  }, []);


  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <React.Suspense fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        }>
          <Routes>
            {/* Admin Routes */}
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="imovel/novo" element={<FormImovel />} />
              <Route path="imovel/editar/:id" element={<FormImovel />} />
              <Route path="configuracoes" element={<Configuracoes />} />
              <Route path="provas-sociais" element={<ProvasSociais />} />
              <Route path="blog" element={<BlogDashboard />} />
              <Route path="blog/novo" element={<BlogForm />} />
              <Route path="blog/editar/:id" element={<BlogForm />} />
            </Route>
            
            {/* Public Routes */}
            <Route path="/" element={
              <>
                <Header />
                <main className="flex-grow">
                  <Home />
                </main>
                <Footer />
              </>
            } />
            <Route path="/imoveis" element={
              <>
                <Header />
                <main className="flex-grow">
                  <ImoveisInfiniteScroll />
                </main>
                <Footer />
              </>
            } />
            <Route path="/imovel/:id" element={
              <>
                <Header />
                <main className="flex-grow">
                  <DetalhesImovel />
                </main>
                <Footer />
              </>
            } />
            <Route path="/blog" element={
              <>
                <Header />
                <main className="flex-grow">
                  <BlogList />
                </main>
                <Footer />
              </>
            } />
            <Route path="/blog/:slug" element={
              <>
                <Header />
                <main className="flex-grow">
                  <BlogPost />
                </main>
                <Footer />
              </>
            } />
            <Route path="/sobre-nos" element={
              <>
                <Header />
                <main className="flex-grow">
                  <SobreNos />
                </main>
                <Footer />
              </>
            } />
            <Route path="/contato" element={
              <>
                <Header />
                <main className="flex-grow">
                  <Contato />
                </main>
                <Footer />
              </>
            } />
            <Route path="*" element={
              <>
                <Header />
                <main className="flex-grow">
                  <NotFound />
                </main>
                <Footer />
              </>
            } />
          </Routes>
        </React.Suspense>
      </div>
    </Router>
  );
}
function App() {
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    // Simular carregamento inicial
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando ImóvelPro...</p>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
