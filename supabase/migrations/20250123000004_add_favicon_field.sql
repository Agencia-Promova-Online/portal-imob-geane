-- Adicionar campo de favicon na configuração do site

-- Inserir configuração do favicon
INSERT INTO site_config (config_key, config_value, config_type, description)
VALUES (
  'favicon_url',
  '',
  'string',
  'URL do favicon (ícone da aba do navegador)'
)
ON CONFLICT (config_key) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();

-- Comentário da migração
COMMENT ON TABLE site_config IS 'Tabela de configurações do site incluindo favicon';