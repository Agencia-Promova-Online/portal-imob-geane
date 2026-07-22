# Debug Session: admin-login-access
- **Status**: [OPEN]
- **Issue**: Nao consegue acessar o painel admin mesmo apos criar schema/migration e ajustar o fluxo de autenticacao.
- **Debug Server**: pending
- **Log File**: .dbg/trae-debug-log-admin-login-access.ndjson

## Reproduction Steps
1. Abrir `/admin/login`.
2. Informar email e senha do admin esperado.
3. Submeter o formulario.
4. Verificar se entra no painel ou retorna erro/loop para login.

## Hypotheses & Verification
| ID | Hypothesis | Likelihood | Effort | Evidence |
|----|------------|------------|--------|----------|
| A | A autenticacao no `auth.users` funciona, mas a leitura de `admin_users` falha por RLS/policy. | High | Med | Pending |
| B | O registro em `admin_users` existe, mas `auth_user_id` esta nulo ou diferente do usuario autenticado. | High | Low | Pending |
| C | O admin seed nao foi aplicado no remoto, entao o usuario nao existe ou esta inativo em `admin_users`. | High | Low | Pending |
| D | O login autentica corretamente, mas a sessao nao eh aceita por `ProtectedRoute`/restauracao de sessao. | Med | Med | Pending |
| E | O email/senha autenticam no Auth, mas o email salvo em `admin_users` nao bate com o email retornado na sessao. | Med | Low | Pending |

## Log Evidence
- `login-page:submit` disparou com `admin@imovelpro.com`.
- `login:signInWithPassword:error` retornou `code = email_not_confirmed` e `message = Email not confirmed`.
- Nao houve eventos de admin autorizado nem de redirecionamento bem-sucedido para `/admin`.

## Evidence Update
| ID | Result | Notes |
|----|--------|-------|
| A | Rejected (for now) | O bloqueio acontece antes da checagem final de autorizacao em `admin_users`. |
| B | Pending | Ainda nao validado porque o login para no Auth. |
| C | Confirmed | O Supabase Auth recusa o usuario admin por email nao confirmado. |
| D | Rejected (for now) | `ProtectedRoute` nao eh a causa primária nesta reproducao. |
| E | Pending | Ainda nao validado porque a sessao nao chega a ser criada. |

## Verification Conclusion
- Causa-raiz atual: o admin seed existe ou tenta autenticar, mas o usuario do `auth.users` nao esta confirmado no projeto remoto.
- Correcao minima aplicada localmente na migration: garantir `email_confirmed_at` e `confirmed_at` para o admin seed, inclusive quando o usuario ja existir.
