[OPEN] Debug session: imovel-save-timeout

## Sintoma
- Ao cadastrar novo imóvel no admin, ocorre erro: "Tempo limite ao cadastrar imóvel (Supabase). Tente novamente."
- Upload para R2 pode ocorrer; em seguida o sistema tenta salvar no Supabase e estoura timeout.

## Reproduzir
1. Entrar no painel admin
2. Ir em "Novo Imóvel"
3. Preencher campos obrigatórios (incluindo UF com 2 letras)
4. (Opcional) Adicionar 1+ imagens
5. Clicar em "Salvar"

## Hipóteses (falsificáveis)
- A) A requisição de insert está sendo bloqueada por falta de sessão/auth (token ausente/expirado), gerando falha silenciosa antes de retornar.
- B) A RLS/policy (is_authorized_admin) está negando o insert e o cliente não está recebendo o erro corretamente (ou está em loop/pendente).
- C) A requisição está indo para o Supabase mas a resposta está demorando demais (latência/rede) e estoura o timeout no frontend.
- D) O payload do insert contém um campo/formato que faz o PostgREST/Postgres demorar/pendurar (ex.: JSON grande/serialização inesperada).
- E) O insert até acontece no banco, mas a resposta não chega (problema de rede/CORS/infra), levando a timeout e a UI acreditando que falhou.

## Instrumentação planejada
- Registrar: supabaseUrl, presença de sessão, auth.uid, tamanhos do payload, timestamps, duração, e resultado/erro do insert.
- Registrar se o insertPromise resolve depois do timeout (late resolve).

## Evidências
- Coleta recente:
  - `A / addImovel:start`: payload enxuto, `fotosCount=1`, `estado=DF`, `tipo=apartamento`, `camposVisiveisBytes=72`, `camposCustomizadosBytes=15`
  - `B / addImovel:auth`: sessão válida presente, `userId=eb0a94bc-9dfa-415c-a2fc-5a4a5ffd70d9`
  - `C / addImovel:insertPromise:resolved`: insert resolvido com sucesso em `618ms`, retornando `id=e3afd34d-624d-41f8-b342-9b9185db7478`
- Não houve eventos `D` ou `E` nesta execução, ou seja:
  - sem erro explícito do Supabase
  - sem timeout nesta execução
  - sem rejeição do `insertPromise`

## Análise das hipóteses
- A) Rejeitada nesta execução. Havia sessão válida.
- B) Rejeitada nesta execução. Não houve erro de RLS/policy no insert observado.
- C) Rejeitada nesta execução. A resposta chegou em `618ms`, muito abaixo do timeout.
- D) Rejeitada nesta execução. O payload observado estava pequeno e o insert completou rapidamente.
- E) Rejeitada nesta execução. O banco respondeu normalmente com `id`.

## Decisão
- A execução mais recente está saudável.
- A evidência indica que o fluxo de salvamento funcionou corretamente nesta tentativa.
- Se o problema voltar de forma intermitente, o mais provável passa a ser instabilidade transitória de sessão/rede/infra, não erro determinístico do payload atual.
