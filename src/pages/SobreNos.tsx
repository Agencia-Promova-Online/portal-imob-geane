import React, { useState } from 'react';
import { Send, Check, AlertCircle, Building2, Users, Award, Heart } from 'lucide-react';
import { WebhookService, ContactFormData } from '../services/webhookService';
import { useTheme } from '../contexts/ThemeContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { CustomContactFields } from '../components/CustomContactFields';

export function SobreNos() {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    email: ''
  });
  const [customFieldsData, setCustomFieldsData] = useState<Record<string, string>>({});
  
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Atualizar título da página
  React.useEffect(() => {
    document.title = `Sobre Nós - ${theme.siteName}`;
    
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus('idle');

    const camposCustomizados = Object.fromEntries(
      theme.contactFormFields
        .map((field) => [field.nome, customFieldsData[field.id]?.trim() || ''])
        .filter(([, value]) => value !== '')
    );

    const contactData: ContactFormData = {
      ...formData,
      imovelId: 'sobre-nos',
      imovelTitulo: 'Página Sobre Nós',
      paginaUrl: window.location.href,
      camposCustomizados
    };

    try {
      console.log('Enviando dados do formulário:', contactData);
      
      const success = await WebhookService.sendContactForm(contactData, theme.webhookUrl);
      
      if (success) {
        console.log('Formulário enviado com sucesso');
        setStatus('success');
        setFormData({
          nome: '',
          telefone: '',
          email: ''
        });
        setCustomFieldsData({});
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="bg-gradient-to-r text-white py-20" style={{paddingTop:"150px", backgroundColor:`${theme.secondaryColor}E9`}}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Sobre Nós</h1>
              <p className="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto">
                Conheça nossa história e compromisso em encontrar o imóvel perfeito para você
              </p>
            </div>
          </div>
        </section>

        {/* Nossa História */}
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Nossa História</h2>
                <p className="text-gray-600 mb-4 leading-relaxed">
                  A {theme.siteName} nasceu com o objetivo de revolucionar o mercado imobiliário, 
                  oferecendo transparência, agilidade e excelência no atendimento. Com anos de 
                  experiência no setor, nossa equipe especializada está comprometida em realizar 
                  o sonho da casa própria de nossos clientes.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Acreditamos que cada imóvel tem uma história única e cada cliente merece um 
                  atendimento personalizado. Por isso, trabalhamos incansavelmente para conectar 
                  pessoas aos seus lares ideais, sempre com ética e profissionalismo.
                </p>
              </div>
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80" 
                  alt="Equipe da empresa" 
                  className="rounded-lg shadow-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Nossos Valores */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Nossos Valores</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Os princípios que guiam nosso trabalho e definem nossa identidade
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Excelência</h3>
                <p className="text-gray-600">
                  Buscamos sempre a perfeição em cada detalhe do nosso atendimento
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Relacionamento</h3>
                <p className="text-gray-600">
                  Construímos relacionamentos duradouros baseados na confiança
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Transparência</h3>
                <p className="text-gray-600">
                  Todas as informações são claras e honestas em nossos negócios
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Dedicação</h3>
                <p className="text-gray-600">
                  Nos dedicamos integralmente ao sucesso de cada cliente
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Formulário de Contato */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Solicitar Contato</h2>
                <p className="text-gray-600">
                  Tem alguma dúvida ou gostaria de saber mais sobre nossos serviços?
                  Preencha seus dados e nossa equipe entrará em contato.
                </p>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        id="nome"
                        name="nome"
                        required
                        value={formData.nome}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="Seu nome completo"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="telefone" className="block text-sm font-medium text-gray-700 mb-2">
                        Telefone *
                      </label>
                      <input
                        type="tel"
                        id="telefone"
                        name="telefone"
                        required
                        value={formData.telefone}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="seu@email.com"
                    />
                  </div>

                  <CustomContactFields
                    fields={theme.contactFormFields}
                    values={customFieldsData}
                    onChange={(fieldId, value) => {
                      setCustomFieldsData(prev => ({
                        ...prev,
                        [fieldId]: value
                      }));
                    }}
                  />

                  {/* Status Messages */}
                  {status === 'success' && (
                    <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg">
                      <Check size={20} />
                      <span>Solicitação enviada com sucesso! Entraremos em contato em breve.</span>
                    </div>
                  )}

                  {status === 'error' && (
                    <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                      <AlertCircle size={20} />
                      <span>Erro ao enviar solicitação. Tente novamente ou entre em contato por telefone.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full flex items-center justify-center space-x-2 py-3 px-6 rounded-lg font-medium transition-colors ${
                      isLoading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <Send size={20} />
                    <span>{isLoading ? 'Enviando...' : 'Solicitar Contato'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>
      
    </div>
  );
}
