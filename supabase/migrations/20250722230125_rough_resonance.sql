-- =====================================================
-- SCRIPT SQL - TABELA DE IMÓVEIS
-- Sistema de Imóveis desenvolvido no Bolt.new
-- Compatível com MySQL 5.7+ / MariaDB 10.2+
-- =====================================================

-- Criar banco de dados (opcional - descomente se necessário)
-- CREATE DATABASE IF NOT EXISTS sistema_imoveis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE sistema_imoveis;

-- =====================================================
-- TABELA PRINCIPAL: imoveis
-- =====================================================

CREATE TABLE IF NOT EXISTS `imoveis` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL COMMENT 'Título do imóvel',
  `descricao` text NOT NULL COMMENT 'Descrição detalhada do imóvel',
  `metros_quadrados` int(11) NOT NULL DEFAULT 0 COMMENT 'Área em metros quadrados',
  `valor` decimal(15,2) NOT NULL DEFAULT 0.00 COMMENT 'Valor do imóvel em reais',
  `quartos` int(11) NOT NULL DEFAULT 1 COMMENT 'Número de quartos',
  `banheiros` int(11) NOT NULL DEFAULT 1 COMMENT 'Número de banheiros',
  `garagem` int(11) NOT NULL DEFAULT 0 COMMENT 'Número de vagas na garagem',
  `tipo` enum('apartamento','casa','kitnet','cobertura','sobrado','chacara','fazenda','terreno') NOT NULL DEFAULT 'apartamento' COMMENT 'Tipo do imóvel',
  `bairro` varchar(100) NOT NULL COMMENT 'Bairro onde está localizado',
  `cidade` varchar(100) NOT NULL COMMENT 'Cidade onde está localizado',
  `estado` varchar(2) NOT NULL COMMENT 'Estado (sigla - ex: SP, RJ)',
  `capa` varchar(255) DEFAULT NULL COMMENT 'Nome do arquivo da imagem de capa',
  `link_localizacao` text DEFAULT NULL COMMENT 'Link do Google Maps (embed)',
  `link_video` text DEFAULT NULL COMMENT 'Link do YouTube (embed)',
  `campos_visiveis` json DEFAULT NULL COMMENT 'Configuração de campos visíveis (JSON)',
  `campos_customizados` json DEFAULT NULL COMMENT 'Campos personalizados (JSON)',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Data de criação',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Data da última atualização',
  PRIMARY KEY (`id`),
  KEY `idx_tipo` (`tipo`),
  KEY `idx_cidade` (`cidade`),
  KEY `idx_bairro` (`bairro`),
  KEY `idx_valor` (`valor`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela principal de imóveis do sistema';

-- =====================================================
-- INSERIR DADOS DE EXEMPLO (OPCIONAL)
-- =====================================================

INSERT INTO `imoveis` (
  `titulo`, `descricao`, `metros_quadrados`, `valor`, `quartos`, `banheiros`, `garagem`,
  `tipo`, `bairro`, `cidade`, `estado`, `link_localizacao`, `link_video`,
  `campos_visiveis`, `campos_customizados`
) VALUES 
(
  'Apartamento Moderno no Centro',
  'Belíssimo apartamento com acabamento de primeira, localizado no coração da cidade. Possui vista panorâmica, varanda gourmet e proximidade a todos os serviços essenciais.',
  85, 450000.00, 2, 2, 1,
  'apartamento', 'Centro', 'São Paulo', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.1975!2d-46.633308!3d-23.550520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  '{"quartos": true, "banheiros": true, "garagem": true, "metros_quadrados": true}',
  '{}'
),
(
  'Casa Térrea em Condomínio Fechado',
  'Casa espaçosa em condomínio de alto padrão, com área de lazer completa, piscina, churrasqueira e jardim. Perfeita para famílias que buscam tranquilidade e segurança.',
  180, 750000.00, 3, 3, 2,
  'casa', 'Alphaville', 'Barueri', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3660.1975!2d-46.876308!3d-23.510520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  '{"quartos": true, "banheiros": true, "garagem": true, "metros_quadrados": true}',
  '{}'
),
(
  'Kitnet Completa para Estudantes',
  'Kitnet mobiliada em excelente localização, próxima às principais universidades. Ideal para estudantes, com mobília completa e internet incluída.',
  35, 180000.00, 1, 1, 0,
  'kitnet', 'Vila Madalena', 'São Paulo', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.8975!2d-46.692308!3d-23.530520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  '{"quartos": true, "banheiros": true, "garagem": false, "metros_quadrados": true}',
  '{}'
);

-- =====================================================
-- VERIFICAR ESTRUTURA DA TABELA
-- =====================================================

-- Para verificar se a tabela foi criada corretamente:
-- DESCRIBE imoveis;

-- Para verificar os dados inseridos:
-- SELECT * FROM imoveis;

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================

/*
1. CONFIGURAÇÃO DO BANCO:
   - Charset: utf8mb4 (suporte completo a emojis e caracteres especiais)
   - Collation: utf8mb4_unicode_ci (ordenação correta para português)

2. CAMPOS JSON:
   - campos_visiveis: controla quais campos aparecem na interface
   - campos_customizados: permite campos personalizados por imóvel

3. ÍNDICES:
   - Criados nos campos mais consultados para melhor performance
   - Índice composto pode ser adicionado conforme necessidade

4. TIPOS DE IMÓVEL:
   - ENUM com todos os tipos suportados pelo sistema
   - Facilita validação e consultas

5. TIMESTAMPS:
   - created_at: data de criação (automático)
   - updated_at: atualizado automaticamente a cada modificação

6. CAMPO CAPA:
   - Armazena apenas o nome do arquivo
   - Caminho completo é montado no PHP (/uploads/nome_arquivo.jpg)
*/