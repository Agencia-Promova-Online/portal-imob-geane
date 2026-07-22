import React, { useState, useEffect, useRef } from 'react';
import { Send, Check, AlertCircle } from 'lucide-react';
import { WebhookService, ContactFormData } from '../services/webhookService';
import { useTheme } from '../contexts/ThemeContext';
import { CustomContactFields } from './CustomContactFields';

interface FormContatoProps {
  imovelId: string;
  imovelTitulo: string;
  className?: string;
}

export function FormContato({ imovelId, imovelTitulo, className }: FormContatoProps) {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    email: ''
  });
  const [customFieldsData, setCustomFieldsData] = useState<Record<string, string>>({});
  
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const formRef = useRef<HTMLDivElement>(null);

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
      imovelId,
      imovelTitulo,
      paginaUrl: window.location.href,
      camposCustomizados
    };

    try {
      // Log para debug - mostra os dados que serão enviados
      console.log('Enviando dados do formulário:', contactData);
      
      const success = await WebhookService.sendContactForm(contactData, theme.webhookUrl);
      
      if (success) {
        console.log('Formulário enviado com sucesso, incluindo URL:', contactData.paginaUrl);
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
    <div 
      ref={formRef}
      className={`bg-white rounded-lg shadow-md p-6 mb-6 transition-all duration-300 ${className || ''}`}
      data-aos="fade-up" 
      data-aos-duration="600" 
      data-aos-delay="600"
    >
      <h2 className="font-bold text-gray-900 mb-6 text-2xl">Solicitar Contato</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
  );
}
