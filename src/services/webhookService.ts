export interface ContactFormData {
  nome: string;
  telefone: string;
  email: string;
  mensagem: string;
  imovelId: string;
  imovelTitulo: string;
}

export class WebhookService {
  static async sendContactForm(data: ContactFormData, webhookUrl?: string): Promise<boolean> {
    const url = webhookUrl || 'https://meu-n8n.com/webhook/imovel';
    
    try {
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