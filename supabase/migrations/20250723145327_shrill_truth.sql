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

-- =====================================================
-- VERIFICAR ESTRUTURA DA TABELA
-- =====================================================

-- Para verificar se a tabela foi criada corretamente:
-- DESCRIBE admin_users;

-- Para verificar os dados inseridos:
-- SELECT id, email, name, role, status, created_at FROM admin_users;

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================

/*
1. ESTRUTURA DA TABELA:
   - id: Chave primária auto incremento
   - email: Email único para login
   - password_hash: Hash bcrypt da senha (nunca armazenar senha em texto)
   - name: Nome completo do usuário
   - role: Nível de acesso (admin, super_admin)
   - status: Status da conta (active, inactive)
   - last_login: Timestamp do último login
   - created_at/updated_at: Timestamps automáticos

2. SEGURANÇA:
   - Senhas sempre em hash bcrypt
   - Email único para evitar duplicatas
   - Status para desativar contas sem deletar
   - Roles para diferentes níveis de acesso

3. USUÁRIO PADRÃO:
   - Email: admin@imovelpro.com
   - Senha: admin123
   - Role: super_admin
   - Status: active

4. ÍNDICES:
   - Email único para login rápido
   - Status para filtrar usuários ativos
   - Performance otimizada para consultas

5. CHARSET:
   - utf8mb4 para suporte completo a caracteres especiais
   - Collation unicode para ordenação correta

6. PARA ALTERAR SENHA PADRÃO:
   - Use a API auth_change_password.php
   - Ou execute: UPDATE admin_users SET password_hash = '$2y$10$...' WHERE email = 'admin@imovelpro.com';
*/