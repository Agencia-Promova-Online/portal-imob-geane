-- =====================================================
-- SCRIPT SQL - TABELA DE ARTIGOS DO BLOG
-- Sistema de Imóveis + Blog desenvolvido no Bolt.new
-- Compatível com MySQL 5.7+ / MariaDB 10.2+
-- =====================================================

-- =====================================================
-- TABELA: blog_posts
-- =====================================================

CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL COMMENT 'Título do artigo',
  `conteudo` longtext NOT NULL COMMENT 'Conteúdo HTML do artigo',
  `resumo` text DEFAULT NULL COMMENT 'Resumo/descrição do artigo',
  `autor` varchar(100) NOT NULL DEFAULT 'Equipe ImóvelPro' COMMENT 'Nome do autor',
  `slug` varchar(255) NOT NULL COMMENT 'URL amigável do artigo',
  `status` enum('publicado','rascunho') NOT NULL DEFAULT 'rascunho' COMMENT 'Status de publicação',
  `tags` json DEFAULT NULL COMMENT 'Tags do artigo (JSON array)',
  `imagem_capa` varchar(255) DEFAULT NULL COMMENT 'Nome do arquivo da imagem de capa',
  `meta_description` text DEFAULT NULL COMMENT 'Meta description para SEO',
  `visualizacoes` int(11) NOT NULL DEFAULT 0 COMMENT 'Contador de visualizações',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Data de criação',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Data da última atualização',
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_autor` (`autor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela de artigos do blog';

-- =====================================================
-- INSERIR DADOS DE EXEMPLO
-- =====================================================

INSERT INTO `blog_posts` (
  `titulo`, `conteudo`, `resumo`, `autor`, `slug`, `status`, `tags`, `meta_description`
) VALUES 
(
  'Como Escolher o Imóvel Ideal para Investimento',
  '<h2>Introdução</h2><p>Investir em imóveis é uma das formas mais tradicionais e seguras de fazer seu dinheiro render. Neste artigo, vamos abordar os principais pontos que você deve considerar na hora de escolher o imóvel ideal para investimento.</p><h3>1. Localização é Fundamental</h3><p>A <strong>localização</strong> é o fator mais importante na hora de investir em imóveis. Procure por:</p><ul><li>Proximidade a transporte público</li><li>Comércios e serviços na região</li><li>Potencial de valorização da área</li><li>Segurança do bairro</li></ul><h3>2. Analise o Potencial de Valorização</h3><p style="color: #2563eb;">Estude o histórico de valorização da região e projetos futuros que podem impactar positivamente o valor do imóvel.</p><h3>3. Considere o Público-Alvo</h3><p>Pense em quem será seu inquilino:</p><ul><li><strong>Estudantes:</strong> Kitinets próximas a universidades</li><li><strong>Famílias:</strong> Casas em bairros residenciais</li><li><strong>Executivos:</strong> Apartamentos em regiões comerciais</li></ul>',
  'Descubra os principais fatores para escolher o imóvel ideal para investimento e maximizar seus retornos.',
  'Equipe ImóvelPro',
  'como-escolher-imovel-ideal-investimento',
  'publicado',
  '["investimento", "dicas", "mercado imobiliário"]',
  'Guia completo para escolher o imóvel ideal para investimento. Dicas sobre localização, valorização e público-alvo.'
),
(
  'Tendências do Mercado Imobiliário em 2024',
  '<h2>O Mercado Imobiliário em Transformação</h2><p>O ano de 2024 trouxe mudanças significativas para o mercado imobiliário brasileiro. Vamos analisar as principais tendências que estão moldando o setor.</p><h3>1. Sustentabilidade em Foco</h3><p>Imóveis com <strong style="color: #059669;">certificações ambientais</strong> estão em alta demanda:</p><ul><li>Sistemas de energia solar</li><li>Reuso de água da chuva</li><li>Materiais sustentáveis na construção</li></ul><h3>2. Tecnologia Integrada</h3><p style="font-size: 18px;">A automação residencial deixou de ser luxo para se tornar necessidade.</p><h3>3. Espaços Flexíveis</h3><p>Com o <em>home office</em> consolidado, imóveis com espaços adaptáveis são mais valorizados.</p>',
  'Conheça as principais tendências que estão transformando o mercado imobiliário brasileiro em 2024.',
  'Equipe ImóvelPro',
  'tendencias-mercado-imobiliario-2024',
  'publicado',
  '["tendências", "2024", "mercado", "tecnologia"]',
  'Principais tendências do mercado imobiliário em 2024: sustentabilidade, tecnologia e espaços flexíveis.'
),
(
  'Documentação Necessária para Compra de Imóvel',
  '<h2>Documentos Essenciais</h2><p>A compra de um imóvel envolve uma série de documentos importantes. Preparamos uma lista completa para você não esquecer nada.</p><h3>Documentos do Comprador</h3><ul><li><strong>RG e CPF</strong></li><li><strong>Comprovante de renda</strong></li><li><strong>Comprovante de residência</strong></li><li>Certidão de casamento (se aplicável)</li></ul><h3>Documentos do Imóvel</h3><p style="color: #dc2626; font-weight: bold;">ATENÇÃO: Verifique todos estes documentos antes de fechar negócio!</p><ul><li>Escritura ou contrato de compra e venda</li><li>Certidão de ônus reais</li><li>IPTU quitado</li><li>Habite-se</li></ul>',
  'Lista completa de documentos necessários para a compra de imóvel sem complicações.',
  'Equipe ImóvelPro',
  'documentacao-necessaria-compra-imovel',
  'publicado',
  '["documentação", "compra", "legal"]',
  'Lista completa de documentos necessários para compra de imóvel. Guia prático e detalhado.'
);

-- =====================================================
-- VERIFICAR ESTRUTURA DA TABELA
-- =====================================================

-- Para verificar se a tabela foi criada corretamente:
-- DESCRIBE blog_posts;

-- Para verificar os dados inseridos:
-- SELECT * FROM blog_posts;

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================

/*
1. ESTRUTURA DA TABELA:
   - id: Chave primária auto incremento
   - titulo: Título do artigo (obrigatório)
   - conteudo: Conteúdo HTML completo do artigo
   - resumo: Descrição breve para cards e SEO
   - autor: Nome do autor do artigo
   - slug: URL amigável única para SEO
   - status: publicado ou rascunho
   - tags: Array JSON com tags do artigo
   - imagem_capa: Nome do arquivo de imagem (opcional)
   - meta_description: Para SEO (opcional)
   - visualizacoes: Contador de acessos
   - created_at/updated_at: Timestamps automáticos

2. ÍNDICES:
   - Slug único para URLs amigáveis
   - Status para filtrar publicados/rascunhos
   - Data de criação para ordenação
   - Autor para filtros

3. CHARSET:
   - utf8mb4 para suporte completo a emojis
   - Collation unicode para ordenação correta

4. COMPATIBILIDADE:
   - MySQL 5.7+
   - MariaDB 10.2+
   - Suporte a JSON nativo
*/