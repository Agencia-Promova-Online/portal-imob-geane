/*
  # Create site_config table

  1. New Tables
    - `site_config`
      - `id` (uuid, primary key)
      - `config_key` (text, unique)
      - `config_value` (text)
      - `config_type` (text, enum-like)
      - `description` (text, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `site_config` table
    - Add policy for public read access
    - Add policy for authenticated users to manage data
*/

CREATE TABLE IF NOT EXISTS site_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key text UNIQUE NOT NULL,
  config_value text,
  config_type text DEFAULT 'string' CHECK (config_type IN ('string', 'json', 'boolean', 'number')),
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

-- Policies for public read access
CREATE POLICY "Anyone can read site config"
  ON site_config
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policies for authenticated users to manage
CREATE POLICY "Authenticated users can insert site config"
  ON site_config
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update site config"
  ON site_config
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete site config"
  ON site_config
  FOR DELETE
  TO authenticated
  USING (true);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_site_config_key ON site_config(config_key);

-- Insert default configuration
INSERT INTO site_config (config_key, config_value, config_type, description) VALUES 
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
  'favicon_url',
  '',
  'string',
  'URL do favicon (ícone da aba do navegador)'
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