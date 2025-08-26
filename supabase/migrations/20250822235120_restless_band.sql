/*
  # Create imovel_images table

  1. New Tables
    - `imovel_images`
      - `id` (uuid, primary key)
      - `imovel_id` (uuid, foreign key)
      - `filename` (text, required)
      - `original_name` (text, required)
      - `url` (text, required)
      - `size` (integer, default 0)
      - `type` (text, required)
      - `is_cover` (boolean, default false)
      - `order_index` (integer, default 0)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `imovel_images` table
    - Add policy for public read access
    - Add policy for authenticated users to manage data
*/

CREATE TABLE IF NOT EXISTS imovel_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  imovel_id uuid NOT NULL REFERENCES imoveis(id) ON DELETE CASCADE,
  filename text NOT NULL,
  original_name text NOT NULL,
  url text NOT NULL,
  size integer DEFAULT 0,
  type text NOT NULL,
  is_cover boolean DEFAULT false,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE imovel_images ENABLE ROW LEVEL SECURITY;

-- Policies for public read access
CREATE POLICY "Anyone can read imovel images"
  ON imovel_images
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policies for authenticated users to manage
CREATE POLICY "Authenticated users can insert imovel images"
  ON imovel_images
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update imovel images"
  ON imovel_images
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete imovel images"
  ON imovel_images
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_imovel_images_imovel_id ON imovel_images(imovel_id);
CREATE INDEX IF NOT EXISTS idx_imovel_images_is_cover ON imovel_images(is_cover);
CREATE INDEX IF NOT EXISTS idx_imovel_images_order ON imovel_images(order_index);