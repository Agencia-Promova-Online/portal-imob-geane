/*
  # Create imoveis table

  1. New Tables
    - `imoveis`
      - `id` (uuid, primary key)
      - `titulo` (text, required)
      - `descricao` (text, required)
      - `metros_quadrados` (integer, default 0)
      - `valor` (numeric, default 0)
      - `quartos` (integer, default 1)
      - `banheiros` (integer, default 1)
      - `garagem` (integer, default 0)
      - `tipo` (text, enum-like)
      - `bairro` (text, required)
      - `cidade` (text, required)
      - `estado` (text, required)
      - `capa` (text, nullable)
      - `link_localizacao` (text, nullable)
      - `link_video` (text, nullable)
      - `campos_visiveis` (jsonb)
      - `campos_customizados` (jsonb)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `imoveis` table
    - Add policy for public read access
    - Add policy for authenticated users to manage data
*/

CREATE TABLE IF NOT EXISTS imoveis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  descricao text NOT NULL,
  metros_quadrados integer DEFAULT 0,
  valor numeric DEFAULT 0,
  quartos integer DEFAULT 1,
  banheiros integer DEFAULT 1,
  garagem integer DEFAULT 0,
  tipo text NOT NULL DEFAULT 'apartamento',
  bairro text NOT NULL,
  cidade text NOT NULL,
  estado text NOT NULL,
  capa text,
  link_localizacao text,
  link_video text,
  campos_visiveis jsonb DEFAULT '{"quartos": true, "banheiros": true, "garagem": true, "metros_quadrados": true}'::jsonb,
  campos_customizados jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE imoveis ENABLE ROW LEVEL SECURITY;

-- Policies for public read access
CREATE POLICY "Anyone can read imoveis"
  ON imoveis
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policies for authenticated users to manage
CREATE POLICY "Authenticated users can insert imoveis"
  ON imoveis
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update imoveis"
  ON imoveis
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete imoveis"
  ON imoveis
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_imoveis_tipo ON imoveis(tipo);
CREATE INDEX IF NOT EXISTS idx_imoveis_cidade ON imoveis(cidade);
CREATE INDEX IF NOT EXISTS idx_imoveis_bairro ON imoveis(bairro);
CREATE INDEX IF NOT EXISTS idx_imoveis_valor ON imoveis(valor);
CREATE INDEX IF NOT EXISTS idx_imoveis_created_at ON imoveis(created_at);

-- Insert sample data
INSERT INTO imoveis (
  titulo, descricao, metros_quadrados, valor, quartos, banheiros, garagem,
  tipo, bairro, cidade, estado, link_localizacao, link_video
) VALUES 
(
  'Apartamento Moderno no Centro',
  'Belíssimo apartamento com acabamento de primeira, localizado no coração da cidade. Possui vista panorâmica, varanda gourmet e proximidade a todos os serviços essenciais.',
  85, 450000.00, 2, 2, 1,
  'apartamento', 'Centro', 'São Paulo', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.1975!2d-46.633308!3d-23.550520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ'
),
(
  'Casa Térrea em Condomínio Fechado',
  'Casa espaçosa em condomínio de alto padrão, com área de lazer completa, piscina, churrasqueira e jardim. Perfeita para famílias que buscam tranquilidade e segurança.',
  180, 750000.00, 3, 3, 2,
  'casa', 'Alphaville', 'Barueri', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3660.1975!2d-46.876308!3d-23.510520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ'
),
(
  'Kitnet Completa para Estudantes',
  'Kitnet mobiliada em excelente localização, próxima às principais universidades. Ideal para estudantes, com mobília completa e internet incluída.',
  35, 180000.00, 1, 1, 0,
  'kitnet', 'Vila Madalena', 'São Paulo', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.8975!2d-46.692308!3d-23.530520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ'
),
(
  'Cobertura Duplex com Vista Mar',
  'Magnífica cobertura duplex com vista espetacular para o mar. Possui terraço privativo, piscina, sauna e acabamento de luxo. Uma verdadeira obra de arte arquitetônica.',
  250, 1200000.00, 4, 4, 3,
  'cobertura', 'Copacabana', 'Rio de Janeiro', 'RJ',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3675.1975!2d-43.178308!3d-22.970520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ'
),
(
  'Sobrado Familiar em Bairro Residencial',
  'Sobrado amplo e confortável em bairro residencial tranquilo. Possui quintal espaçoso, churrasqueira, área de serviço completa e excelente localização.',
  200, 650000.00, 4, 3, 2,
  'sobrado', 'Vila Mariana', 'São Paulo', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.1975!2d-46.642308!3d-23.580520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ'
),
(
  'Apartamento de Alto Padrão',
  'Apartamento sofisticado com design contemporâneo, localizado em edifício de alto padrão. Possui vista privilegiada, acabamentos de luxo e área de lazer completa.',
  120, 890000.00, 3, 2, 2,
  'apartamento', 'Jardins', 'São Paulo', 'SP',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.5975!2d-46.663308!3d-23.555520',
  'https://www.youtube.com/embed/dQw4w9WgXcQ'
);