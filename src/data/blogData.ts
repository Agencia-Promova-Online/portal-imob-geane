export interface BlogPost {
  id: string;
  titulo: string;
  conteudo: string;
  resumo: string;
  autor: string;
  dataPublicacao: string;
  dataAtualizacao: string;
  status: 'publicado' | 'rascunho';
  visualizacoes: number;
  tags: string[];
  imagemCapa?: string;
  slug?: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: '1',
    titulo: 'Como Escolher o Imóvel Ideal para Investimento',
    slug: 'como-escolher-imovel-ideal-investimento',
    conteudo: `<h2>Introdução</h2>
    <p>Investir em imóveis é uma das formas mais tradicionais e seguras de fazer seu dinheiro render. Neste artigo, vamos abordar os principais pontos que você deve considerar na hora de escolher o imóvel ideal para investimento.</p>
    
    <h3>1. Localização é Fundamental</h3>
    <p>A <strong>localização</strong> é o fator mais importante na hora de investir em imóveis. Procure por:</p>
    <ul>
      <li>Proximidade a transporte público</li>
      <li>Comércios e serviços na região</li>
      <li>Potencial de valorização da área</li>
      <li>Segurança do bairro</li>
    </ul>
    
    <h3>2. Analise o Potencial de Valorização</h3>
    <p style="color: #2563eb;">Estude o histórico de valorização da região e projetos futuros que podem impactar positivamente o valor do imóvel.</p>
    
    <h3>3. Considere o Público-Alvo</h3>
    <p>Pense em quem será seu inquilino:</p>
    <ul>
      <li><strong>Estudantes:</strong> Kitinets próximas a universidades</li>
      <li><strong>Famílias:</strong> Casas em bairros residenciais</li>
      <li><strong>Executivos:</strong> Apartamentos em regiões comerciais</li>
    </ul>`,
    resumo: 'Descubra os principais fatores para escolher o imóvel ideal para investimento e maximizar seus retornos.',
    autor: 'Equipe ImóvelPro',
    dataPublicacao: '2024-01-15',
    dataAtualizacao: '2024-01-15',
    status: 'publicado',
    visualizacoes: 1250,
    tags: ['investimento', 'dicas', 'mercado imobiliário']
  },
  {
    id: '2',
    titulo: 'Tendências do Mercado Imobiliário em 2024',
    slug: 'tendencias-mercado-imobiliario-2024',
    conteudo: `<h2>O Mercado Imobiliário em Transformação</h2>
    <p>O ano de 2024 trouxe mudanças significativas para o mercado imobiliário brasileiro. Vamos analisar as principais tendências que estão moldando o setor.</p>
    
    <h3>1. Sustentabilidade em Foco</h3>
    <p>Imóveis com <strong style="color: #059669;">certificações ambientais</strong> estão em alta demanda:</p>
    <ul>
      <li>Sistemas de energia solar</li>
      <li>Reuso de água da chuva</li>
      <li>Materiais sustentáveis na construção</li>
    </ul>
    
    <h3>2. Tecnologia Integrada</h3>
    <p style="font-size: 18px;">A automação residencial deixou de ser luxo para se tornar necessidade.</p>
    
    <h3>3. Espaços Flexíveis</h3>
    <p>Com o <em>home office</em> consolidado, imóveis com espaços adaptáveis são mais valorizados.</p>`,
    resumo: 'Conheça as principais tendências que estão transformando o mercado imobiliário brasileiro em 2024.',
    autor: 'Equipe ImóvelPro',
    dataPublicacao: '2024-01-10',
    dataAtualizacao: '2024-01-10',
    status: 'publicado',
    visualizacoes: 890,
    tags: ['tendências', '2024', 'mercado', 'tecnologia']
  },
  {
    id: '3',
    titulo: 'Documentação Necessária para Compra de Imóvel',
    slug: 'documentacao-necessaria-compra-imovel',
    conteudo: `<h2>Documentos Essenciais</h2>
    <p>A compra de um imóvel envolve uma série de documentos importantes. Preparamos uma lista completa para você não esquecer nada.</p>
    
    <h3>Documentos do Comprador</h3>
    <ul>
      <li><strong>RG e CPF</strong></li>
      <li><strong>Comprovante de renda</strong></li>
      <li><strong>Comprovante de residência</strong></li>
      <li>Certidão de casamento (se aplicável)</li>
    </ul>
    
    <h3>Documentos do Imóvel</h3>
    <p style="color: #dc2626; font-weight: bold;">ATENÇÃO: Verifique todos estes documentos antes de fechar negócio!</p>
    <ul>
      <li>Escritura ou contrato de compra e venda</li>
      <li>Certidão de ônus reais</li>
      <li>IPTU quitado</li>
      <li>Habite-se</li>
    </ul>`,
    resumo: 'Lista completa de documentos necessários para a compra de imóvel sem complicações.',
    autor: 'Equipe ImóvelPro',
    dataPublicacao: '2024-01-05',
    dataAtualizacao: '2024-01-05',
    status: 'publicado',
    visualizacoes: 2100,
    tags: ['documentação', 'compra', 'legal']
  },
  {
    id: '4',
    titulo: 'Financiamento Imobiliário: Guia Completo',
    slug: 'financiamento-imobiliario-guia-completo',
    conteudo: `<h2>Tudo sobre Financiamento Imobiliário</h2>
    <p>O financiamento imobiliário é a modalidade de crédito mais utilizada para a compra da casa própria. Entenda como funciona e como conseguir as melhores condições.</p>
    
    <h3>Tipos de Financiamento</h3>
    <p><strong style="font-size: 20px;">Sistema de Amortização Constante (SAC)</strong></p>
    <p>Parcelas decrescentes ao longo do tempo.</p>
    
    <p><strong style="font-size: 20px;">Tabela Price</strong></p>
    <p>Parcelas fixas durante todo o financiamento.</p>
    
    <h3>Documentação Necessária</h3>
    <p style="background-color: #fef3c7; padding: 10px; border-radius: 5px;">
    <strong>Dica:</strong> Organize todos os documentos antes de procurar o banco para agilizar o processo.
    </p>`,
    resumo: 'Guia completo sobre financiamento imobiliário com dicas para conseguir as melhores condições.',
    autor: 'Equipe ImóvelPro',
    dataPublicacao: '2024-01-01',
    dataAtualizacao: '2024-01-01',
    status: 'publicado',
    visualizacoes: 1680,
    tags: ['financiamento', 'crédito', 'casa própria']
  }
];