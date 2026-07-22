import React, { useState } from 'react';
import { Send, Check, AlertCircle, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { WebhookService, ContactFormData } from '../services/webhookService';
import { useTheme } from '../contexts/ThemeContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { CustomContactFields } from '../components/CustomContactFields';

export function Contato() {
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
    document.title = `Contato - ${theme.siteName}`;
    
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
      imovelId: 'contato',
      imovelTitulo: 'Página de Contato',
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
      
      <main className="">
        {/* Hero Section */}
        <section className="bg-gradient-to-r text-white py-20" style={{paddingTop:"150px", backgroundColor:`${theme.secondaryColor}E9`}}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Solicitar Contato</h1>
              <p className="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto">
                Estamos aqui para ajudá-lo a encontrar o imóvel perfeito
              </p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Informações de Contato */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Fale Conosco</h2>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Phone className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Telefone</h3>
                    <p className="text-gray-600">{theme.contactInfo.phone}</p>
                    <p className="text-sm text-gray-500 mt-1">Atendimento de segunda a sexta, das 8h às 18h</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-green-100 p-3 rounded-lg">
                    <Mail className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">E-mail</h3>
                    <p className="text-gray-600">{theme.contactInfo.email}</p>
                    <p className="text-sm text-gray-500 mt-1">Respondemos em até 24 horas</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-red-100 p-3 rounded-lg">
                    <MapPin className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Endereço</h3>
                    <p className="text-gray-600">{theme.contactInfo.address}</p>
                    <p className="text-sm text-gray-500 mt-1">Venha nos visitar!</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-yellow-100 p-3 rounded-lg">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Horário de Funcionamento</h3>
                    <div className="text-gray-600 space-y-1">
                      <p>Segunda a Sexta: 8h às 18h</p>
                      <p>Sábado: 8h às 14h</p>
                      <p>Domingo: Fechado</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Mapa
              <div className="mt-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Nossa Localização</h3>
                <div className="bg-gray-200 rounded-lg h-64 flex items-center justify-center">
                  <p className="text-gray-500">Mapa da localização</p>
                </div>
              </div> */}
            </div>
            
            {/* Formulário de Contato */}
            <div>
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Solicitar Contato</h2>
                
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
                    <div className="flex items-center space-x-2 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
                      <Check size={20} />
                      <span>Solicitação enviada com sucesso! Entraremos em contato em breve.</span>
                    </div>
                  )}

                  {status === 'error' && (
                    <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                      <AlertCircle size={20} />
                      <span>Erro ao enviar solicitação. Tente novamente ou entre em contato por telefone.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full flex items-center justify-center space-x-2 py-4 px-6 rounded-lg font-medium transition-colors ${
                      isLoading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <Send size={20} />
                    <span>{isLoading ? 'Enviando...' : 'Solicitar Contato'}</span>
                  </button>
                </form>
                
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-500 text-center">
                    Ou entre em contato diretamente pelo telefone: 
                    <span className="font-medium text-blue-600">{theme.contactInfo.phone}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
    </div>
  );
}
