-- =====================================================
-- SQL para Adicionar Configuração de Favicon
-- Sistema de Imóveis + Blog
-- =====================================================

-- Inserir configuração do favicon na tabela site_config
INSERT INTO `site_config` (`config_key`, `config_value`, `config_type`, `description`) 
VALUES (
  'favicon_url',
  '',
  'string',
  'URL do favicon (ícone da aba do navegador)'
) 
ON DUPLICATE KEY UPDATE 
  description = VALUES(description),
  updated_at = NOW();

-- Verificar se foi inserido corretamente
SELECT * FROM site_config WHERE config_key = 'favicon_url';