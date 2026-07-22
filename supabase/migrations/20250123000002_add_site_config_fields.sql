-- Adicionar novos campos de configuração do site
-- Razão Social Completa e CRECI

-- Inserir configuração da Razão Social Completa
INSERT INTO site_config (config_key, config_value, config_type, description)
VALUES (
  'razao_social_completa',
  '',
  'string',
  'Razão social completa da empresa'
)
ON CONFLICT (config_key) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();

-- Inserir configuração do CRECI
INSERT INTO site_config (config_key, config_value, config_type, description)
VALUES (
  'creci',
  '',
  'string',
  'Número do CRECI da empresa'
)
ON CONFLICT (config_key) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();

-- Comentário da migração
COMMENT ON TABLE site_config IS 'Tabela de configurações do site incluindo razão social e CRECI';