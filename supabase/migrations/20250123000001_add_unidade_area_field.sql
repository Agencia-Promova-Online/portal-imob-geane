-- Adicionar campo unidade_area na tabela imoveis
ALTER TABLE imoveis 
ADD COLUMN unidade_area VARCHAR(10) DEFAULT 'm²' CHECK (unidade_area IN ('m²', 'ha'));

-- Atualizar registros existentes para ter o valor padrão
UPDATE imoveis 
SET unidade_area = 'm²' 
WHERE unidade_area IS NULL;

-- Comentário da migração
COMMENT ON COLUMN imoveis.unidade_area IS 'Unidade de medida da área do imóvel (m² ou ha)';