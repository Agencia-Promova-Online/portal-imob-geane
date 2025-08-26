# 🚀 Guia Completo de Deploy - Sistema de Imóveis + Blog

Este guia te ajudará a fazer o build do projeto React e subir tudo para sua hospedagem.

## 📋 **Pré-requisitos**

- ✅ Node.js instalado (versão 16+)
- ✅ Acesso à hospedagem (cPanel)
- ✅ Cliente FTP ou File Manager
- ✅ Banco MySQL configurado

---

## 🔨 **PASSO 1: Build do Projeto React**

### 1.1 Preparar o Ambiente Local

```bash
# 1. Baixar/clonar o projeto
# (se ainda não tem localmente)

# 2. Navegar para a pasta do projeto
cd sistema-imoveis

# 3. Instalar dependências
npm install
```

### 1.2 Configurar URLs da API (IMPORTANTE!)

Antes do build, você DEVE configurar as URLs da sua hospedagem nos seguintes arquivos:

**Edite o arquivo `src/hooks/useImoveis.ts`:**
```typescript
// PROCURE POR ESTA LINHA E ALTERE:
const API_BASE_URL = 'https://seusite.com/api'; // ← Coloque sua URL real

// Exemplo:
const API_BASE_URL = 'https://minhaempresa.com.br/api';
```

**Edite o arquivo `src/hooks/useBlog.ts`:**
```typescript
// PROCURE POR ESTA LINHA E ALTERE:
const API_BASE_URL = 'https://seusite.com/api'; // ← Coloque sua URL real
```

**Edite o arquivo `src/contexts/ThemeContext.tsx`:**
```typescript
// PROCURE POR ESTA LINHA E ALTERE:
const API_BASE_URL = 'https://seusite.com/api'; // ← Coloque sua URL real
```

**Edite o arquivo `src/contexts/AuthContext.tsx`:**
```typescript
// PROCURE POR ESTA LINHA E ALTERE:
const API_BASE_URL = 'https://seusite.com/api'; // ← Coloque sua URL real
```

### 1.3 Fazer o Build

```bash
# Fazer build para produção
npm run build
```

✅ **Resultado**: Pasta `dist/` será criada com os arquivos otimizados.

---

## 📁 **PASSO 2: Estrutura de Upload**

Você vai subir DOIS conjuntos de arquivos:

### 2.1 Arquivos do Frontend (React)
```
/public_html/
├── index.html          # ← Da pasta dist/
├── assets/             # ← Da pasta dist/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
└── vite.svg           # ← Da pasta dist/
```

### 2.2 Arquivos do Backend (PHP + APIs)
```
/public_html/
├── api/                    # ← Arquivos PHP
│   ├── config.php
│   ├── inserir_imovel.php
│   ├── editar_imovel.php
│   ├── listar_imoveis.php
│   ├── deletar_imovel.php
│   ├── blog_inserir.php
│   ├── blog_editar.php
│   ├── blog_listar.php
│   └── blog_deletar.php
└── uploads/               # ← Pasta para imagens
```

---

## 🌐 **PASSO 3: Upload para Hospedagem**

### 3.1 Opção A: File Manager (cPanel)

1. **Acesse o cPanel** da sua hospedagem
2. **Abra o File Manager**
3. **Navegue para `/public_html/`**

**Upload do Frontend:**
4. **Selecione TODOS os arquivos** da pasta `dist/`
5. **Faça upload** para `/public_html/`
6. **Extraia** se necessário

**Upload do Backend:**
7. **Crie a pasta** `/public_html/api/`
8. **Upload todos os arquivos PHP** para `/api/`
9. **Crie a pasta** `/public_html/uploads/`
10. **Configure permissões** 755 para `/uploads/`

### 3.2 Opção B: FTP (FileZilla)

```
Servidor: ftp.seudominio.com
Usuário: seu_usuario_ftp
Senha: sua_senha_ftp
Porta: 21
```

**Upload:**
1. **Conecte no FTP**
2. **Navegue para `/public_html/`**
3. **Upload pasta `dist/`** → Extrair conteúdo em `/public_html/`
4. **Upload pasta `api/`** → Para `/public_html/api/`
5. **Criar pasta `uploads/`** com permissão 755

---

## 🗄️ **PASSO 4: Configurar Banco de Dados**

### 4.1 Criar Banco MySQL

No cPanel → **MySQL Databases**:
1. **Criar banco**: `cpanel_imoveis`
2. **Criar usuário**: `cpanel_user`
3. **Associar usuário** com todas as permissões

### 4.2 Executar Scripts SQL

No **phpMyAdmin**:
1. **Selecionar seu banco**
2. **Aba SQL**
3. **Executar script**: `supabase/migrations/20250722230125_rough_resonance.sql`
4. **Executar script**: `supabase/migrations/20250723004736_nameless_snow.sql`

### 4.3 Configurar APIs

**Edite `/public_html/api/config.php`:**
```php
define('DB_HOST', 'localhost');
define('DB_USERNAME', 'cpanel_user');     // Seu usuário real
define('DB_PASSWORD', 'sua_senha_mysql'); // Sua senha real
define('DB_NAME', 'cpanel_imoveis');      // Seu banco real
```

---

## 🧪 **PASSO 5: Testar o Sistema**

### 5.1 Testar Frontend
```
https://seusite.com/
```
✅ **Deve carregar**: Página inicial do sistema

### 5.2 Testar APIs
```
https://seusite.com/api/listar_imoveis.php
https://seusite.com/api/blog_listar.php
```

**APIs de Autenticação:**
- `https://seusite.com/api/auth_login.php` (deve retornar erro de método)

✅ **Deve retornar**: JSON com dados de exemplo

### 5.3 Testar Admin
```
https://seusite.com/admin/login
```
**Login**: admin@imovelpro.com  
**Senha**: admin123

---

## 🔧 **PASSO 6: Configurações Finais**

### 6.1 SSL/HTTPS
No cPanel → **SSL/TLS**:
- ✅ Ativar certificado SSL
- ✅ Forçar redirecionamento HTTPS

### 6.2 Arquivo .htaccess (Opcional)
Criar `/public_html/.htaccess`:
```apache
# Roteamento para React Router (SPA)
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

# Redirecionar para HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Headers de segurança
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
```

### 6.3 Personalizar Configurações
1. **Acesse**: `https://seusite.com/admin/configuracoes`
2. **Configure**:
   - Nome da empresa
   - Cores do site
   - Informações de contato
   - Webhook URL

---

## 🚨 **Troubleshooting**

### Erro 500 - Internal Server Error
```bash
# Verificar logs de erro
# cPanel → Error Logs

# Problemas comuns:
# 1. Permissões incorretas (chmod 755)
# 2. Erro no config.php
# 3. Extensão mysqli não instalada
```

### Site não carrega
```bash
# Verificar se arquivos foram extraídos corretamente
# Deve ter index.html na raiz de public_html
```

### APIs não funcionam
```bash
# Testar conexão com banco
# Verificar credenciais no config.php
# Verificar se tabelas foram criadas
```

### Upload de imagens falha
```bash
# Verificar permissões da pasta uploads (755)
# Verificar se pasta existe
# Verificar configurações PHP (upload_max_filesize)
```

---

## ✅ **Checklist Final**

- [ ] Build do React executado (`npm run build`)
- [ ] URLs da API configuradas nos hooks
- [ ] Arquivos da pasta `dist/` enviados para `/public_html/`
- [ ] Arquivos PHP enviados para `/public_html/api/`
- [ ] Pasta `/public_html/uploads/` criada com permissão 755
- [ ] Banco de dados MySQL criado
- [ ] Scripts SQL executados
- [ ] `config.php` configurado com credenciais reais
- [ ] SSL ativado
- [ ] Site testado e funcionando
- [ ] Admin testado e funcionando
- [ ] APIs testadas e retornando dados

---

## 🎉 **Parabéns!**

Seu sistema de imóveis + blog está pronto para uso em produção!

**URLs importantes:**
- **Site**: https://seusite.com/
- **Admin**: https://seusite.com/admin/login
- **Blog**: https://seusite.com/blog

Para suporte, consulte os outros guias:
- `GUIA_IMPLEMENTACAO.md`
- `INTEGRACAO_REACT_PHP.md`
- `CHECKLIST_HOSPEDAGEM.md`