# 🔐 Solução: Login Admin não Funciona

## 🚨 **Problema**
Email e senha incorretos ao acessar o painel admin OU erro 404 no console.

## 🔍 **DIAGNÓSTICO RÁPIDO**

**PRIMEIRO: Faça o diagnóstico completo!**

1. **Faça upload** do arquivo `api/teste_diagnostico.php` para `/public_html/api/`
2. **Acesse**: `https://seusite.com/api/teste_diagnostico.php`
3. **Veja todos os resultados** e corrija os problemas marcados com ❌
4. **Depois teste o login** novamente

Este arquivo vai testar:
- ✅ Extensões PHP necessárias
- ✅ Conexão com banco de dados
- ✅ Existência da tabela admin_users
- ✅ Usuário padrão cadastrado
- ✅ Hash da senha funcionando
- ✅ Arquivo auth_login.php existe

## ✅ **Solução**

### **PASSO -1: Verificar Console do Navegador (PRIMEIRO!)**

1. **Abra o console** do navegador (F12 → Console)
2. **Tente fazer login** e veja as mensagens
3. **Procure por erros** como:
   - `Failed to load resource: 404` → API não encontrada
   - `CORS error` → Problema de CORS
   - `Network error` → Problema de conexão

### **PASSO 0: Verificar Erro 404 (PRIMEIRO!)**

Se você vê erro 404 no console do navegador, significa que a API não foi encontrada:

1. **Verifique se enviou o arquivo**: `api/auth_login.php` para `/public_html/api/`
2. **Teste a API diretamente**: `https://seusite.com/api/auth_login.php`
   - Deve retornar: `{"success":false,"error":"Método não permitido"}`
   - Se retornar 404: arquivo não existe
3. **Verifique a URL no código**: `src/contexts/AuthContext.tsx`
   - Linha 4: `const API_BASE_URL = 'https://seusite.com/api';`
   - Substitua por sua URL real

### **PASSO 1: Verificar se executou o script SQL**

Você precisa executar o script SQL que cria a tabela de usuários:

1. **Acesse phpMyAdmin** na sua hospedagem
2. **Selecione seu banco de dados**
3. **Vá na aba SQL**
4. **Execute este script**:

```sql
-- =====================================================
-- SCRIPT SQL - TABELA DE USUÁRIOS ADMIN
-- Sistema de Imóveis + Blog desenvolvido no Bolt.new
-- Compatível com MySQL 5.7+ / MariaDB 10.2+
-- =====================================================

-- =====================================================
-- TABELA: admin_users
-- =====================================================

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL COMMENT 'Email do usuário (login)',
  `password_hash` varchar(255) NOT NULL COMMENT 'Hash da senha (bcrypt)',
  `name` varchar(100) NOT NULL COMMENT 'Nome completo do usuário',
  `role` enum('admin','super_admin') NOT NULL DEFAULT 'admin' COMMENT 'Nível de acesso',
  `status` enum('active','inactive') NOT NULL DEFAULT 'active' COMMENT 'Status da conta',
  `last_login` timestamp NULL DEFAULT NULL COMMENT 'Último login',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Data de criação',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Data da última atualização',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela de usuários administrativos';

-- =====================================================
-- INSERIR USUÁRIO PADRÃO
-- =====================================================

-- Senha: admin123 (hash bcrypt)
INSERT INTO `admin_users` (
  `email`, `password_hash`, `name`, `role`, `status`
) VALUES (
  'admin@imovelpro.com',
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'Administrador',
  'super_admin',
  'active'
);
```

### **PASSO 2: Verificar se a tabela foi criada**

Execute este comando para verificar:

```sql
-- Verificar se tabela existe
SHOW TABLES LIKE 'admin_users';

-- Verificar dados do usuário
SELECT id, email, name, role, status, created_at FROM admin_users;
```

### **PASSO 3: Testar a API de login**

Teste se a API está funcionando:

```
https://seusite.com/api/auth_login.php
```

Deve retornar erro de método não permitido (normal, pois é POST).

### **PASSO 4: Verificar config.php**

Certifique-se que o arquivo `/api/config.php` está configurado corretamente:

```php
define('DB_HOST', 'localhost');
define('DB_USERNAME', 'seu_usuario_mysql');
define('DB_PASSWORD', 'sua_senha_mysql');
define('DB_NAME', 'seu_banco_mysql');
```

### **PASSO 5: Credenciais corretas**

Use exatamente estas credenciais:

- **Email**: `admin@imovelpro.com`
- **Senha**: `admin123`

## 🔍 **Diagnóstico**

### **Teste 0: Verificar se APIs existem**
```
https://seusite.com/api/auth_login.php
```
- **Se retorna 404**: Arquivo não foi enviado
- **Se retorna erro de método**: Arquivo existe, mas é POST only (correto)

### **Teste 1: Verificar se API funciona**
```
https://seusite.com/api/listar_imoveis.php
```
Deve retornar JSON com imóveis.

### **Teste 2: Verificar logs de erro**
No cPanel → Error Logs, procure por erros PHP.

### **Teste 3: Testar conexão com banco**
Crie um arquivo `teste_conexao.php`:

```php
<?php
$conexao = new mysqli('localhost', 'usuario', 'senha', 'banco');
if ($conexao->connect_error) {
    die('Erro: ' . $conexao->connect_error);
}
echo 'Conexão OK!';
?>
```

## 🚨 **Problemas Comuns**

### **-1. Console mostra erros de JavaScript**
- Abra F12 → Console e veja os erros
- Logs de debug aparecerão durante o login
- Verifique se a URL da API está correta

### **0. Erro 404 - API não encontrada**
- Arquivo `auth_login.php` não foi enviado
- URL incorreta no `AuthContext.tsx`
- Pasta `/api/` não existe na hospedagem

### **1. Tabela não existe**
- Execute o script SQL acima

### **2. Usuário não foi inserido**
- Verifique se o INSERT foi executado
- Execute: `SELECT * FROM admin_users;`

### **3. API não funciona**
- Verifique se arquivo `auth_login.php` foi enviado
- Verifique permissões da pasta `/api/`

### **4. Erro de conexão**
- Verifique credenciais no `config.php`
- Teste conexão com banco

## ✅ **Solução Rápida**

Se ainda não funcionar, execute este comando no phpMyAdmin:

```sql
-- Deletar usuário existente (se houver)
DELETE FROM admin_users WHERE email = 'admin@imovelpro.com';

-- Inserir usuário novamente
INSERT INTO `admin_users` (
  `email`, `password_hash`, `name`, `role`, `status`
) VALUES (
  'admin@imovelpro.com',
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'Administrador',
  'super_admin',
  'active'
);
```

**Depois teste novamente com:**
- Email: `admin@imovelpro.com`
- Senha: `admin123`