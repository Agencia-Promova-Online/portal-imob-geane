-- =====================================================
-- SCRIPT SQL - TABELA DE CONFIGURAÇÕES DO SITE
-- Sistema de Imóveis + Blog desenvolvido no Bolt.new
-- Compatível com MySQL 5.7+ / MariaDB 10.2+
-- =====================================================

-- =====================================================
-- TABELA: site_config
-- =====================================================

CREATE TABLE IF NOT EXISTS `site_config` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `config_key` varchar(100) NOT NULL COMMENT 'Chave da configuração',
  `config_value` longtext DEFAULT NULL COMMENT 'Valor da configuração (JSON ou texto)',
  `config_type` enum('string','json','boolean','number') NOT NULL DEFAULT 'string' COMMENT 'Tipo do valor',
  `description` varchar(255) DEFAULT NULL COMMENT 'Descrição da configuração',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Data de criação',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Data da última atualização',
  PRIMARY KEY (`id`),
  UNIQUE KEY `config_key` (`config_key`),
  KEY `idx_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela de configurações do site';

-- =====================================================
-- INSERIR CONFIGURAÇÕES PADRÃO
-- =====================================================

INSERT INTO `site_config` (`config_key`, `config_value`, `config_type`, `description`) VALUES 
(
  'site_name',
  'ImóvelPro',
  'string',
  'Nome do site exibido no cabeçalho e título'
),
(
  'primary_color',
  '#3B82F6',
  'string',
  'Cor primária do tema (hexadecimal)'
),
(
  'secondary_color',
  '#10B981',
  'string',
  'Cor secundária do tema (hexadecimal)'
),
(
  'logo_url',
  '',
  'string',
  'URL do logotipo do site'
),
(
  'webhook_url',
  'https://meu-n8n.com/webhook/imovel',
  'string',
  'URL do webhook para formulários de contato'
),
(
  'contact_info',
  '{"email":"contato@imovelpro.com","phone":"(11) 99999-9999","cnpj":"12.345.678/0001-90","address":"São Paulo, SP - Brasil"}',
  'json',
  'Informações de contato da empresa (JSON)'
),
(
  'theme_config',
  '{"primaryColor":"#3B82F6","secondaryColor":"#10B981","logo":"","siteName":"ImóvelPro"}',
  'json',
  'Configurações completas do tema (JSON)'
);

-- =====================================================
-- VERIFICAR ESTRUTURA DA TABELA
-- =====================================================

-- Para verificar se a tabela foi criada corretamente:
-- DESCRIBE site_config;

-- Para verificar os dados inseridos:
-- SELECT * FROM site_config;

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================

/*
1. ESTRUTURA DA TABELA:
   - id: Chave primária auto incremento
   - config_key: Chave única da configuração
   - config_value: Valor (pode ser JSON, string, etc.)
   - config_type: Tipo do valor para validação
   - description: Descrição da configuração
   - created_at/updated_at: Timestamps automáticos

2. TIPOS SUPORTADOS:
   - string: Textos simples
   - json: Objetos JSON complexos
   - boolean: true/false
   - number: Valores numéricos

3. CONFIGURAÇÕES PADRÃO:
   - site_name: Nome do site
   - primary_color: Cor primária
   - secondary_color: Cor secundária
   - logo_url: URL do logo
   - webhook_url: URL do webhook
   - contact_info: Informações de contato (JSON)
   - theme_config: Configuração completa do tema

4. ÍNDICES:
   - config_key único para evitar duplicatas
   - Índice para consultas rápidas por chave

5. CHARSET:
   - utf8mb4 para suporte completo a caracteres especiais
   - Collation unicode para ordenação correta
*/