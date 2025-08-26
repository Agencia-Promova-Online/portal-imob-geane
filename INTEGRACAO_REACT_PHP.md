# 🔗 Integração React + PHP - Sistema de Imóveis

Este guia mostra como integrar o frontend React com as APIs PHP (Imóveis + Blog) na sua hospedagem.

## 🎯 **Visão Geral da Integração**

O sistema atual usa localStorage para armazenar dados de imóveis e blog. Vamos modificar para usar APIs PHP reais.

---

## 📝 **PASSO 1: Modificar Hooks para APIs**

### 1.1 Hook useImoveis

Substitua o conteúdo do arquivo `src/hooks/useImoveis.ts`:

```typescript
import { useState, useEffect } from 'react';
import { Imovel } from '../data/mockData';

// Configure a URL base da sua API
const API_BASE_URL = 'https://seusite.com/api'; // ALTERE AQUI

export function useImoveis() {
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Carregar imóveis da API
  const loadImoveis = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/listar_imoveis.php`);
      const data = await response.json();
      
      if (data.success) {
        // Converter dados da API para formato React
        const imoveisFormatados = data.data.map((imovel: any) => ({
          id: imovel.id.toString(),
          titulo: imovel.titulo,
          descricao: imovel.descricao,
          metros_quadrados: parseInt(imovel.metros_quadrados),
          valor: parseFloat(imovel.valor),
          quartos: parseInt(imovel.quartos),
          banheiros: parseInt(imovel.banheiros),
          garagem: parseInt(imovel.garagem),
          tipo: imovel.tipo,
          bairro: imovel.bairro,
          cidade: imovel.cidade,
          estado: imovel.estado,
          fotos: imovel.capa_url ? [{
            id: '1',
            name: 'capa.jpg',
            url: imovel.capa_url,
            size: 0,
            type: 'image/jpeg'
          }] : [],
          capa: imovel.capa_url || '',
          coverImageId: '1',
          link_localizacao: imovel.link_localizacao || '',
          link_video: imovel.link_video || '',
          campos_visiveis: imovel.campos_visiveis || {
            quartos: true,
            banheiros: true,
            garagem: true,
            metros_quadrados: true
          },
          campos_customizados: imovel.campos_customizados || {}
        }));
        
        setImoveis(imoveisFormatados);
      }
    } catch (error) {
      console.error('Erro ao carregar imóveis:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadImoveis();
  }, []);

  // Adicionar novo imóvel
  const addImovel = async (imovelData: Omit<Imovel, 'id'>) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      
      // Adicionar campos básicos
      formData.append('titulo', imovelData.titulo);
      formData.append('descricao', imovelData.descricao);
      formData.append('metros_quadrados', imovelData.metros_quadrados.toString());
      formData.append('valor', imovelData.valor.toString());
      formData.append('quartos', imovelData.quartos.toString());
      formData.append('banheiros', imovelData.banheiros.toString());
      formData.append('garagem', imovelData.garagem.toString());
      formData.append('tipo', imovelData.tipo);
      formData.append('bairro', imovelData.bairro);
      formData.append('cidade', imovelData.cidade);
      formData.append('estado', imovelData.estado);
      formData.append('link_localizacao', imovelData.link_localizacao);
      formData.append('link_video', imovelData.link_video);
      
      // Adicionar campos de visibilidade
      formData.append('mostrar_quartos', imovelData.campos_visiveis.quartos ? '1' : '0');
      formData.append('mostrar_banheiros', imovelData.campos_visiveis.banheiros ? '1' : '0');
      formData.append('mostrar_garagem', imovelData.campos_visiveis.garagem ? '1' : '0');
      formData.append('mostrar_metros', imovelData.campos_visiveis.metros_quadrados ? '1' : '0');
      
      // Adicionar campos customizados
      formData.append('campos_customizados', JSON.stringify(imovelData.campos_customizados));
      
      // Adicionar primeira imagem se existir
      if (imovelData.fotos && imovelData.fotos.length > 0) {
        const primeiraFoto = imovelData.fotos[0];
        
        // Converter base64 para blob se necessário
        if (primeiraFoto.url.startsWith('data:')) {
          const response = await fetch(primeiraFoto.url);
          const blob = await response.blob();
          formData.append('imagem', blob, primeiraFoto.name);
        }
      }
      
      const response = await fetch(`${API_BASE_URL}/inserir_imovel.php`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Recarregar lista de imóveis
        await loadImoveis();
        return { id: result.imovel_id.toString(), ...imovelData };
      } else {
        throw new Error(result.error || 'Erro ao salvar imóvel');
      }
    } catch (error) {
      console.error('Erro ao adicionar imóvel:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Atualizar imóvel existente
  const updateImovel = async (id: string, updatedData: Partial<Imovel>) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('id', id);
      
      // Adicionar apenas campos que foram alterados
      Object.entries(updatedData).forEach(([key, value]) => {
        if (key === 'campos_visiveis') {
          formData.append('mostrar_quartos', value.quartos ? '1' : '0');
          formData.append('mostrar_banheiros', value.banheiros ? '1' : '0');
          formData.append('mostrar_garagem', value.garagem ? '1' : '0');
          formData.append('mostrar_metros', value.metros_quadrados ? '1' : '0');
        } else if (key === 'campos_customizados') {
          formData.append('campos_customizados', JSON.stringify(value));
        } else if (key !== 'fotos' && key !== 'id') {
          formData.append(key, value.toString());
        }
      });
      
      // Adicionar nova imagem se fornecida
      if (updatedData.fotos && updatedData.fotos.length > 0) {
        const primeiraFoto = updatedData.fotos[0];
        if (primeiraFoto.url.startsWith('data:')) {
          const response = await fetch(primeiraFoto.url);
          const blob = await response.blob();
          formData.append('imagem', blob, primeiraFoto.name);
        }
      }
      
      const response = await fetch(`${API_BASE_URL}/editar_imovel.php`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.success) {
        await loadImoveis();
      } else {
        throw new Error(result.error || 'Erro ao atualizar imóvel');
      }
    } catch (error) {
      console.error('Erro ao atualizar imóvel:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Deletar imóvel
  const deleteImovel = async (id: string) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('id', id);
      formData.append('remover_imagem', '1'); // Remover arquivo de imagem também
      
      const response = await fetch(`${API_BASE_URL}/deletar_imovel.php`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.success) {
        await loadImoveis();
      } else {
        throw new Error(result.error || 'Erro ao deletar imóvel');
      }
    } catch (error) {
      console.error('Erro ao deletar imóvel:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const getImovelById = (id: string) => {
    return imoveis.find(imovel => imovel.id === id);
  };

  return {
    imoveis,
    isLoading,
    addImovel,
    updateImovel,
    deleteImovel,
    getImovelById,
    reloadImoveis: loadImoveis
  };
}
```

### 1.2 Hook useBlog

Substitua o conteúdo do arquivo `src/hooks/useBlog.ts`:

```typescript
import { useState, useEffect } from 'react';
import { BlogPost } from '../data/blogData';

// Configure a URL base da sua API
const API_BASE_URL = 'https://seusite.com/api'; // ALTERE AQUI

export function useBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Carregar posts da API
  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/blog_listar.php`);
      const data = await response.json();
      
      if (data.success) {
        // Converter dados da API para formato React
        const postsFormatados = data.data.map((post: any) => ({
          id: post.id.toString(),
          titulo: post.titulo,
          conteudo: post.conteudo,
          resumo: post.resumo || '',
          autor: post.autor,
          dataPublicacao: post.data_publicacao,
          dataAtualizacao: post.data_atualizacao,
          status: post.status,
          visualizacoes: parseInt(post.visualizacoes) || 0,
          tags: post.tags || []
        }));
        
        setPosts(postsFormatados);
      }
    } catch (error) {
      console.error('Erro ao carregar posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Adicionar novo post
  const addPost = async (postData: Omit<BlogPost, 'id'>) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      
      // Adicionar campos básicos
      formData.append('titulo', postData.titulo);
      formData.append('conteudo', postData.conteudo);
      formData.append('resumo', postData.resumo);
      formData.append('autor', postData.autor);
      formData.append('status', postData.status);
      formData.append('tags', JSON.stringify(postData.tags));
      
      const response = await fetch(`${API_BASE_URL}/blog_inserir.php`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.success) {
        await loadPosts();
        return { id: result.artigo_id.toString(), ...postData };
      } else {
        throw new Error(result.error || 'Erro ao salvar post');
      }
    } catch (error) {
      console.error('Erro ao adicionar post:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Atualizar post existente
  const updatePost = async (id: string, updatedData: Partial<BlogPost>) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('id', id);
      
      // Adicionar apenas campos que foram alterados
      Object.entries(updatedData).forEach(([key, value]) => {
        if (key === 'tags') {
          formData.append('tags', JSON.stringify(value));
        } else if (key !== 'id') {
          formData.append(key, value.toString());
        }
      });
      
      const response = await fetch(`${API_BASE_URL}/blog_editar.php`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.success) {
        await loadPosts();
      } else {
        throw new Error(result.error || 'Erro ao atualizar post');
      }
    } catch (error) {
      console.error('Erro ao atualizar post:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Deletar post
  const deletePost = async (id: string) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('id', id);
      formData.append('remover_imagem', '1');
      
      const response = await fetch(`${API_BASE_URL}/blog_deletar.php`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.success) {
        await loadPosts();
      } else {
        throw new Error(result.error || 'Erro ao deletar post');
      }
    } catch (error) {
      console.error('Erro ao deletar post:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const getPostById = (id: string) => {
    return posts.find(post => post.id === id);
  };

  const getRecentPosts = (limit: number = 4) => {
    return posts
      .filter(post => post.status === 'publicado')
      .sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime())
      .slice(0, limit);
  };

  return {
    posts,
    isLoading,
    addPost,
    updatePost,
    deletePost,
    getPostById,
    getRecentPosts,
    reloadPosts: loadPosts
  };
}
```

---

## 🔧 **PASSO 2: Configurar Variáveis de Ambiente**

Crie um arquivo `.env` na raiz do projeto:

```env
# URLs da API
VITE_API_BASE_URL=https://seusite.com/api
VITE_UPLOADS_URL=https://seusite.com/uploads

# Configurações de desenvolvimento
VITE_DEV_MODE=false
```

---

## 📱 **PASSO 3: Atualizar Componentes**

### 3.1 Modificar CardImovel para URLs Reais

```typescript
// Em src/components/CardImovel.tsx
const imageUrl = imovel.capa || `${import.meta.env.VITE_UPLOADS_URL}/${imovel.capa}`;
```

### 3.2 Adicionar Loading States

```typescript
// Em src/pages/admin/Dashboard.tsx e BlogDashboard.tsx
const { imoveis, isLoading, deleteImovel } = useImoveis();
const { posts, isLoading: blogLoading, deletePost } = useBlog();

if (isLoading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}
```

---

## 🧪 **PASSO 4: Testar Integração**

### 4.1 Teste Local
```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas URLs

# Executar em desenvolvimento
npm run dev
```

### 4.2 Teste de Produção
```bash
# Build para produção
npm run build

# Upload da pasta 'dist' para hospedagem
```

---

## 🔍 **PASSO 5: Debug e Monitoramento**

### 5.1 Console do Navegador
```javascript
// Verificar requisições
console.log('API Response:', response);
console.log('Formatted Data:', imoveisFormatados);
console.log('Blog Posts:', postsFormatados);
```

### 5.2 Network Tab
- Verificar se APIs retornam status 200
- Validar formato JSON das respostas
- Confirmar upload de imagens
- Testar APIs do blog

### 5.3 Logs PHP
```php
// Adicionar em config.php para debug
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

---

## 🚨 **Problemas Comuns e Soluções**

### CORS Error
```php
// Adicionar em config.php
header('Access-Control-Allow-Origin: https://seudominio.com');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
```

### Upload Falha
```javascript
// Verificar tamanho do arquivo
if (file.size > 5 * 1024 * 1024) {
  alert('Arquivo muito grande. Máximo 5MB.');
  return;
}
```

### Imagens Não Aparecem
```typescript
// Fallback para imagens
const imageUrl = imovel.capa || '/placeholder-image.jpg';
```

### Blog Não Carrega
```typescript
// Verificar se API do blog está funcionando
fetch('https://seusite.com/api/blog_listar.php')
  .then(response => response.json())
  .then(data => console.log('Blog API:', data));
```

---

## 📊 **Monitoramento de Performance**

### 5.1 Otimizações
- Implementar cache de imagens
- Comprimir imagens automaticamente
- Usar lazy loading para galeria
- Cache de posts do blog

### 5.2 Analytics
- Monitorar tempo de carregamento
- Acompanhar erros de API
- Verificar uso de bandwidth
- Estatísticas de leitura do blog

---
