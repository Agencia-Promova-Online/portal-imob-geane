import React, { useState } from 'react';
import { Send, Check, AlertCircle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface BlogCTAProps {
  postTitle: string;
  postId: string;
}

export function BlogCTA({ postTitle, postId }: BlogCTAProps) {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    mensagem: `Olá! Li o artigo "${postTitle}" e gostaria de saber mais sobre os serviços da ${theme.siteName}.`
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

    try {
      const webhookData = {
        ...formData,
        origem: 'Blog',
        artigo: postTitle,
        artigoId: postId,
        paginaUrl: window.location.href,
        timestamp: new Date().toISOString()
      };
      
      // Log para debug - mostra os dados que serão enviados
      console.log('Enviando dados do formulário do blog:', webhookData);

      const response = await fetch(theme.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookData),
      });

      if (response.ok) {
        setStatus('success');
        setFormData({
          nome: '',
          email: '',
          telefone: '',
          mensagem: `Olá! Li o artigo "${postTitle}" e gostaria de saber mais sobre os serviços da ${theme.siteName}.`
        });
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
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-8 mt-8">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Gostou do conteúdo?
        </h3>
        <p className="text-gray-600">
          Entre em contato conosco e saiba como podemos ajudá-lo com seus objetivos imobiliários.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-4">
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

        <div>
          <label htmlFor="mensagem" className="block text-sm font-medium text-gray-700 mb-2">
            Mensagem *
          </label>
          <textarea
            id="mensagem"
            name="mensagem"
            required
            rows={4}
            value={formData.mensagem}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="Sua mensagem..."
          />
        </div>

        {/* Status Messages */}
        {status === 'success' && (
          <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg">
            <Check size={20} />
            <span>Mensagem enviada com sucesso! Entraremos em contato em breve.</span>
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            <AlertCircle size={20} />
            <span>Erro ao enviar mensagem. Tente novamente ou entre em contato por telefone.</span>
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
          <span>{isLoading ? 'Enviando...' : 'Enviar Mensagem'}</span>
        </button>
      </form>
    </div>
  );
}