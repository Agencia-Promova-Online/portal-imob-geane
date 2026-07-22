-- Adicionar campos de logo horizontal e quadrado na configuração do site

-- Inserir configuração do logo horizontal
INSERT INTO site_config (config_key, config_value, config_type, description)
VALUES (
  'logo_horizontal_url',
  '',
  'string',
  'URL do logo horizontal da empresa'
)
ON CONFLICT (config_key) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();

-- Inserir configuração do logo quadrado
INSERT INTO site_config (config_key, config_value, config_type, description)
VALUES (
  'logo_quadrado_url',
  '',
  'string',
  'URL do logo quadrado da empresa'
)
ON CONFLICT (config_key) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();

-- Comentário da migração
COMMENT ON TABLE site_config IS 'Tabela de configurações do site incluindo logos horizontal e quadrado';