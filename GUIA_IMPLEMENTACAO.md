# 🚀 Guia Completo de Implementação - Sistema de Imóveis

Este guia te ajudará a implementar o sistema de imóveis completo na sua hospedagem HostGator ou similar.

## 📋 **Pré-requisitos**

- ✅ Hospedagem com PHP 7.4+ e MySQL
- ✅ Acesso ao cPanel
- ✅ Cliente FTP (FileZilla, WinSCP) ou File Manager do cPanel
- ✅ Acesso ao phpMyAdmin

---

## 🗂️ **PASSO 1: Preparar Estrutura de Pastas**

### 1.1 Criar Pastas no cPanel
Acesse **File Manager** no cPanel e crie:

```
/public_html/
├── api/                    # APIs PHP
├── uploads/               # Imagens dos imóveis
└── sistema-imoveis/       # Arquivos React (build)
```

### 1.2 Configurar Permissões
- **uploads/**: Permissão 755 (leitura/escrita)
- **api/**: Permissão 755

---

## 🗄️ **PASSO 2: Configurar Banco de Dados**

### 2.1 Criar Banco MySQL
No cPanel → **MySQL Databases**:

1. **Criar banco**: `cpanel_imoveis` (ou nome de sua escolha)
2. **Criar usuário**: `cpanel_user` com senha forte
3. **Associar usuário ao banco** com todas as permissões

### 2.2 Executar Script SQL
No **phpMyAdmin**:

**IMPORTANTE**: Execute os scripts na ordem correta!

1. **Selecione seu banco de dados**
2. **Vá em SQL**
3. **Execute os 4 scripts nesta ordem**:

**Script 1 - Tabela Imóveis:**
```sql
-- Cole o conteúdo do arquivo: supabase/migrations/20250722230125_rough_resonance.sql
```

**Script 2 - Tabela Blog:**
```sql
-- Cole o conteúdo do arquivo: supabase/migrations/20250723004736_nameless_snow.sql
```

**Script 3 - Configurações do Site:**
```sql
-- Cole o conteúdo do arquivo: supabase/migrations/20250723140013_pale_fog.sql
```

**Script 4 - Usuários Admin (OBRIGATÓRIO para login):**
```sql
-- Cole o conteúdo do arquivo: supabase/migrations/20250723145327_shrill_truth.sql
```

```sql
-- Os scripts criarão 4 tabelas:
-- 1. 'imoveis' - Sistema de imóveis
-- 2. 'blog_posts' - Sistema de blog
-- 3. 'site_config' - Configurações do site
-- 4. 'admin_users' - Usuários administrativos
-- Incluindo dados de exemplo para teste
```

---

## ⚙️ **PASSO 3: Configurar APIs PHP**

### 3.1 Upload dos Arquivos PHP
Faça upload dos arquivos da pasta `api/` para `/public_html/api/`:

**APIs dos Imóveis:**
- `config.php`
- `inserir_imovel.php`
- `editar_imovel.php`
- `listar_imoveis.php`
- `deletar_imovel.php`

**APIs do Blog:**
- `blog_inserir.php`
- `blog_editar.php`
- `blog_listar.php`
- `blog_deletar.php`

**APIs de Configuração:**
- `config_salvar.php`
- `config_carregar.php`

### 3.2 Configurar Conexão com Banco
Edite o arquivo `/public_html/api/config.php`:

```php
// Substitua pelos seus dados reais
define('DB_HOST', 'localhost');                    // Geralmente localhost
define('DB_USERNAME', 'cpanel_user');              // Seu usuário MySQL
define('DB_PASSWORD', 'sua_senha_mysql');          // Sua senha MySQL
define('DB_NAME', 'cpanel_imoveis');              // Nome do seu banco
```

### 3.3 Testar APIs
Acesse no navegador:

**APIs dos Imóveis:**
- `https://seusite.com/api/listar_imoveis.php`

**APIs do Blog:**
- `https://seusite.com/api/blog_listar.php`

**APIs de Autenticação:**
- `https://seusite.com/api/auth_login.php` (POST)

Deve retornar JSON com os imóveis de exemplo.

---

## 🌐 **PASSO 4: Implementar Frontend React**

### 4.1 Build Local para Produção (OBRIGATÓRIO)

**IMPORTANTE**: Você DEVE fazer o build antes de subir para hospedagem!

```bash
# 1. Navegar para pasta do projeto
cd sistema-imoveis

# 2. Configurar URLs da API ANTES do build
# Editar src/hooks/useImoveis.ts e src/hooks/useBlog.ts
# Alterar: const API_BASE_URL = 'https://seusite.com/api';

# 3. Instalar dependências
npm install

# 4. Fazer build para produção
npm run build

# 5. Upload do CONTEÚDO da pasta 'dist' para /public_html/
# NÃO criar subpasta! Os arquivos vão direto na raiz!
```

### 4.2 Estrutura Final na Hospedagem

```
/public_html/
├── index.html              # ← Da pasta dist/
├── assets/                 # ← Da pasta dist/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
// Em src/hooks/useBlog.ts
const API_BASE_URL = 'https://seusite.com/api';
```

### 5.2 Processo Completo

1. **Configurar URLs** → **Fazer Build** → **Upload**
2. **NÃO** faça build com URLs localhost!
3. **Teste** as APIs antes de integrar

---

## 🧪 **PASSO 6: Testes e Validação**

### 6.1 Testar Funcionalidades

**PRIMEIRO: Testar Login Admin**
1. **Acesse**: `https://seusite.com/admin/login`
2. **Use as credenciais**:
   - Email: `admin@imovelpro.com`
   - Senha: `admin123`
3. **Se não funcionar**: Veja arquivo `SOLUCAO_LOGIN_ADMIN.md`

**DEPOIS: Testar outras funcionalidades**
1. **Listar Imóveis**: Verificar se aparecem os dados de exemplo
2. **Cadastrar Imóvel**: Testar formulário admin
3. **Upload de Imagem**: Verificar se salva em `/uploads/`
4. **Filtros**: Testar busca por código, cidade, etc.
5. **Responsividade**: Testar em mobile

### 6.2 Verificar Logs de Erro

No cPanel → **Error Logs**:
- Verificar se há erros PHP
- Corrigir problemas de permissão
- Validar conexão com banco

---

## 🔒 **PASSO 7: Configurações de Segurança**

### 7.1 Proteger Pasta API
Criar `/public_html/api/.htaccess`:

```apache
# Bloquear acesso direto a arquivos sensíveis
<Files "config.php">
    Order allow,deny
    Deny from all
</Files>

# Headers de segurança
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
```

### 7.2 Configurar HTTPS
No cPanel → **SSL/TLS**:
- Ativar certificado SSL gratuito
- Forçar redirecionamento HTTPS

---

## 📱 **PASSO 8: Configurações Finais**

### 8.1 Personalizar Configurações
Acesse o painel admin:
- `https://seusite.com/sistema-imoveis/admin/login`
- Login: `admin@imovelpro.com`
- Senha: `admin123`

Configure:
- Nome da empresa
- Cores do site
- Informações de contato
- Webhook para formulários
- **Alterar senha padrão** (recomendado!)

### 8.2 Funcionalidades Disponíveis

**Sistema de Imóveis:**
- ✅ Cadastro, edição e exclusão
- ✅ Upload de múltiplas imagens
- ✅ Campos customizáveis
- ✅ Filtros avançados

**Sistema de Blog:**
- ✅ Editor de texto rico (WYSIWYG)
- ✅ Sistema de tags
- ✅ Status publicado/rascunho
- ✅ URLs amigáveis (SEO)

**Configurações:**
- ✅ Temas personalizáveis
- ✅ Informações de contato
- ✅ Webhook para formulários
- ✅ Alteração de senha

### 8.2 Configurar Domínio Principal
Para usar como página principal, edite `.htaccess`:

```apache
# Redirecionar raiz para sistema de imóveis
DirectoryIndex sistema-imoveis/index.html
```

---

## 🚨 **Solução de Problemas Comuns**

### Erro 500 - Internal Server Error
```bash
# Verificar logs de erro
tail -f /home/usuario/logs/error_log

# Problemas comuns:
# 1. Permissões incorretas (chmod 755)
# 2. Erro no config.php
# 3. Extensão mysqli não instalada
```

### Upload não Funciona
```php
// Verificar configurações PHP
echo "Upload Max: " . ini_get('upload_max_filesize') . "<br>";
echo "Post Max: " . ini_get('post_max_size') . "<br>";
echo "Memory Limit: " . ini_get('memory_limit');
```

### Banco não Conecta
```php
// Testar conexão
$conexao = new mysqli('localhost', 'usuario', 'senha', 'banco');
if ($conexao->connect_error) {
    die('Erro: ' . $conexao->connect_error);
}
echo 'Conexão OK!';
```

---

## 📞 **Suporte e Manutenção**

### Backup Regular
- **Banco de dados**: Export via phpMyAdmin
- **Imagens**: Download da pasta `/uploads/`
- **Código**: Backup dos arquivos PHP

### Monitoramento
- **Logs de acesso**: Verificar uso da API
- **Espaço em disco**: Monitorar pasta uploads
- **Performance**: Otimizar consultas SQL se necessário

---

## ✅ **Checklist Final**

- [ ] Banco de dados criado e configurado
- [ ] Arquivos PHP enviados e configurados
- [ ] Pasta uploads com permissões corretas
- [ ] Frontend deployado (local ou Netlify)
- [ ] APIs testadas e funcionando
- [ ] SSL configurado
- [ ] Configurações personalizadas
- [ ] Backup inicial realizado

---

**🎉 Parabéns! Seu sistema de imóveis está pronto para uso!**

Para dúvidas específicas sobre sua hospedagem, consulte a documentação da HostGator ou entre em contato com o suporte técnico.