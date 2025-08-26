/*
  # Create blog_posts table

  1. New Tables
    - `blog_posts`
      - `id` (uuid, primary key)
      - `titulo` (text, required)
      - `conteudo` (text, required)
      - `resumo` (text, nullable)
      - `autor` (text, default 'Equipe ImóvelPro')
      - `slug` (text, unique)
      - `status` (text, enum-like)
      - `tags` (jsonb array)
      - `imagem_capa` (text, nullable)
      - `meta_description` (text, nullable)
      - `visualizacoes` (integer, default 0)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `blog_posts` table
    - Add policy for public read access to published posts
    - Add policy for authenticated users to manage all posts
*/

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  conteudo text NOT NULL,
  resumo text,
  autor text DEFAULT 'Equipe ImóvelPro',
  slug text UNIQUE NOT NULL,
  status text DEFAULT 'rascunho' CHECK (status IN ('publicado', 'rascunho')),
  tags jsonb DEFAULT '[]'::jsonb,
  imagem_capa text,
  meta_description text,
  visualizacoes integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Policies for public read access to published posts
CREATE POLICY "Anyone can read published blog posts"
  ON blog_posts
  FOR SELECT
  TO anon, authenticated
  USING (status = 'publicado');

-- Policies for authenticated users to manage all posts
CREATE POLICY "Authenticated users can insert blog posts"
  ON blog_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update blog posts"
  ON blog_posts
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete blog posts"
  ON blog_posts
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts(status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_created_at ON blog_posts(created_at);
CREATE INDEX IF NOT EXISTS idx_blog_posts_autor ON blog_posts(autor);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);

-- Insert sample blog posts
INSERT INTO blog_posts (
  titulo, conteudo, resumo, autor, slug, status, tags, meta_description
) VALUES 
(
  'Como Escolher o Imóvel Ideal para Investimento',
  '<h2>Introdução</h2><p>Investir em imóveis é uma das formas mais tradicionais e seguras de fazer seu dinheiro render. Neste artigo, vamos abordar os principais pontos que você deve considerar na hora de escolher o imóvel ideal para investimento.</p><h3>1. Localização é Fundamental</h3><p>A <strong>localização</strong> é o fator mais importante na hora de investir em imóveis. Procure por:</p><ul><li>Proximidade a transporte público</li><li>Comércios e serviços na região</li><li>Potencial de valorização da área</li><li>Segurança do bairro</li></ul><h3>2. Analise o Potencial de Valorização</h3><p style="color: #2563eb;">Estude o histórico de valorização da região e projetos futuros que podem impactar positivamente o valor do imóvel.</p><h3>3. Considere o Público-Alvo</h3><p>Pense em quem será seu inquilino:</p><ul><li><strong>Estudantes:</strong> Kitinets próximas a universidades</li><li><strong>Famílias:</strong> Casas em bairros residenciais</li><li><strong>Executivos:</strong> Apartamentos em regiões comerciais</li></ul>',
  'Descubra os principais fatores para escolher o imóvel ideal para investimento e maximizar seus retornos.',
  'Equipe ImóvelPro',
  'como-escolher-imovel-ideal-investimento',
  'publicado',
  '["investimento", "dicas", "mercado imobiliário"]'::jsonb,
  'Guia completo para escolher o imóvel ideal para investimento. Dicas sobre localização, valorização e público-alvo.'
),
(
  'Tendências do Mercado Imobiliário em 2025',
  '<h2>O Mercado Imobiliário em Transformação</h2><p>O ano de 2025 trouxe mudanças significativas para o mercado imobiliário brasileiro. Vamos analisar as principais tendências que estão moldando o setor.</p><h3>1. Sustentabilidade em Foco</h3><p>Imóveis com <strong style="color: #059669;">certificações ambientais</strong> estão em alta demanda:</p><ul><li>Sistemas de energia solar</li><li>Reuso de água da chuva</li><li>Materiais sustentáveis na construção</li></ul><h3>2. Tecnologia Integrada</h3><p style="font-size: 18px;">A automação residencial deixou de ser luxo para se tornar necessidade.</p><h3>3. Espaços Flexíveis</h3><p>Com o <em>home office</em> consolidado, imóveis com espaços adaptáveis são mais valorizados.</p>',
  'Conheça as principais tendências que estão transformando o mercado imobiliário brasileiro em 2025.',
  'Equipe ImóvelPro',
  'tendencias-mercado-imobiliario-2025',
  'publicado',
  '["tendências", "2025", "mercado", "tecnologia"]'::jsonb,
  'Principais tendências do mercado imobiliário em 2025: sustentabilidade, tecnologia e espaços flexíveis.'
),
(
  'Documentação Necessária para Compra de Imóvel',
  '<h2>Documentos Essenciais</h2><p>A compra de um imóvel envolve uma série de documentos importantes. Preparamos uma lista completa para você não esquecer nada.</p><h3>Documentos do Comprador</h3><ul><li><strong>RG e CPF</strong></li><li><strong>Comprovante de renda</strong></li><li><strong>Comprovante de residência</strong></li><li>Certidão de casamento (se aplicável)</li></ul><h3>Documentos do Imóvel</h3><p style="color: #dc2626; font-weight: bold;">ATENÇÃO: Verifique todos estes documentos antes de fechar negócio!</p><ul><li>Escritura ou contrato de compra e venda</li><li>Certidão de ônus reais</li><li>IPTU quitado</li><li>Habite-se</li></ul>',
  'Lista completa de documentos necessários para a compra de imóvel sem complicações.',
  'Equipe ImóvelPro',
  'documentacao-necessaria-compra-imovel',
  'publicado',
  '["documentação", "compra", "legal"]'::jsonb,
  'Lista completa de documentos necessários para compra de imóvel. Guia prático e detalhado.'
),
(
  'Financiamento Imobiliário: Guia Completo',
  '<h2>Tudo sobre Financiamento Imobiliário</h2><p>O financiamento imobiliário é a modalidade de crédito mais utilizada para a compra da casa própria. Entenda como funciona e como conseguir as melhores condições.</p><h3>Tipos de Financiamento</h3><p><strong style="font-size: 20px;">Sistema de Amortização Constante (SAC)</strong></p><p>Parcelas decrescentes ao longo do tempo.</p><p><strong style="font-size: 20px;">Tabela Price</strong></p><p>Parcelas fixas durante todo o financiamento.</p><h3>Documentação Necessária</h3><p style="background-color: #fef3c7; padding: 10px; border-radius: 5px;"><strong>Dica:</strong> Organize todos os documentos antes de procurar o banco para agilizar o processo.</p>',
  'Guia completo sobre financiamento imobiliário com dicas para conseguir as melhores condições.',
  'Equipe ImóvelPro',
  'financiamento-imobiliario-guia-completo',
  'publicado',
  '["financiamento", "crédito", "casa própria"]'::jsonb,
  'Guia completo sobre financiamento imobiliário: tipos, documentação e dicas para melhores condições.'
);