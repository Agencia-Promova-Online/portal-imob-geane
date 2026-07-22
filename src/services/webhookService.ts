export interface ContactFormData {
  nome: string;
  telefone: string;
  email: string;
  mensagem?: string;
  imovelId: string;
  imovelTitulo: string;
  paginaUrl?: string;
  camposCustomizados?: Record<string, string>;
}

export class WebhookService {
  static async sendContactForm(data: ContactFormData, webhookUrl?: string): Promise<boolean> {
    const url = webhookUrl || 'https://meu-n8n.com/webhook/imovel';
    
    try {
      // Garantir que temos a URL da página
      if (!data.paginaUrl) {
        data.paginaUrl = window.location.href;
      }
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          timestamp: new Date().toISOString(),
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Erro ao enviar formulário:', error);
      return false;
    }
  }
}
