# Debug Session: imovel-image-upload
- **Status**: [OPEN]
- **Issue**: Erro ao fazer upload de imagens de imóvel no painel admin.
- **Debug Server**: pending
- **Log File**: .dbg/trae-debug-log-imovel-image-upload.ndjson

## Reproduction Steps
1. Acessar `/admin`.
2. Criar/editar um imóvel.
3. Usar o componente de upload de imagens e selecionar uma ou mais imagens.
4. Observar erro (UI / console / network).

## Hypotheses & Verification
| ID | Hypothesis | Likelihood | Effort | Evidence |
|----|------------|------------|--------|----------|
| A | Credenciais/variáveis do Cloudflare R2 ausentes ou inválidas (`VITE_R2_*`). | High | Low | Pending |
| B | CORS/permite-origem bloqueando PUT/POST no endpoint do R2. | High | Med | Pending |
| C | Falha ao gerar nome/URL do arquivo (path incorreto, extensão vazia) no `r2Storage`. | Med | Low | Pending |
| D | Erro de tamanho/timeout ao enviar arquivo (limite do R2/rede). | Med | Med | Pending |
| E | A gravação no banco (`imovel_images`) falha por RLS/policy depois do upload. | Med | Med | Pending |

## Log Evidence
- `r2:init:configured` confirma que o frontend está tentando usar R2 real com bucket `imoveis`.
- `r2:upload:start` mostra geração normal do nome do arquivo e compressão funcionando.
- `r2:upload:error` retorna `TypeError: Failed to fetch`, sem status HTTP, típico de bloqueio de preflight/CORS no navegador.
- Console do navegador mostra explicitamente: `blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present`.

## Verification Conclusion
- Causa atual confirmada: CORS do bucket R2 ainda não está permitindo o origin usado pelo navegador (`http://localhost:5173`).
- O tamanho da imagem não é a causa; os testes falharam com arquivos pequenos após compressão.
