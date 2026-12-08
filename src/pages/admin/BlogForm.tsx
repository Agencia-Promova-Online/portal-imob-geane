import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Eye } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useBlog } from '../../hooks/useBlog';
import { SimpleTextEditor } from '../../components/blog/SimpleTextEditor';
import { ImageUpload } from '../../components/admin/ImageUpload';
import { ImageFile } from '../../utils/imageUtils';

export function BlogForm() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const { addPost, updatePost, getPostById, posts, isLoading: blogLoading, isInitialized } = useBlog();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    titulo: '',
    conteudo: '',
    resumo: '',
    autor: 'Equipe ' + theme.siteName,
    status: 'rascunho' as 'publicado' | 'rascunho',
    tags: [] as string[],
    imagemCapa: ''
  });

  const [tagInput, setTagInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isHydrated, setIsHydrated] = useState(!isEditing);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [coverImage, setCoverImage] = useState<ImageFile[]>([]);
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  // Controla qual artigo já foi carregado no formulário. Evita recarregar e
  // sobrescrever o que o usuário editou a cada render.
  const hydratedPostIdRef = React.useRef<string | null>(null);

  console.log('BlogForm - isEditing:', isEditing, 'id:', id);
  console.log('BlogForm - formData:', formData);

  // Atualizar título da página
  React.useEffect(() => {
    const titulo = isEditing ? `Editar Artigo - ${theme.siteName}` : `Novo Artigo - ${theme.siteName}`;
    document.title = titulo;
    
    return () => {
      document.title = theme.siteName;
    };
  }, [isEditing, theme.siteName]);

  useEffect(() => {
    if (!isEditing || !id || !isInitialized || blogLoading) return;

    // Carrega o artigo no formulário apenas uma vez. Sem esta trava, o efeito
    // roda a cada render (getPostById muda de identidade) e desfaz as alterações
    // do usuário — o que impedia, por exemplo, mudar o status para "Publicado".
    if (hydratedPostIdRef.current === id) return;

    console.log('BlogForm - Carregando post para edição, ID:', id);
    const post = getPostById(id);
    console.log('BlogForm - Post encontrado para edição:', post);

    if (!post) {
      console.log('BlogForm - Post não encontrado, redirecionando');
      navigate('/admin/blog');
      return;
    }

    hydratedPostIdRef.current = id;

    setFormData({
      titulo: post.titulo,
      conteudo: post.conteudo,
      resumo: post.resumo,
      autor: post.autor,
      status: post.status,
      tags: post.tags || [],
      imagemCapa: post.imagemCapa || ''
    });

    // Se tem imagem de capa, criar objeto ImageFile
    if (post.imagemCapa) {
      const imageFile: ImageFile = {
        id: '1',
        name: 'capa.jpg',
        url: post.imagemCapa,
        size: 0,
        type: 'image/jpeg'
      };
      setCoverImage([imageFile]);
    }

    setIsHydrated(true);
  }, [id, isEditing, getPostById, navigate, blogLoading, isInitialized]);

  // Mostrar loading apenas até o formulário ser preenchido. Não bloqueia a tela
  // durante o salvamento, para o usuário ver o botão e a mensagem de sucesso.
  if (isEditing && !isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {!isInitialized ? 'Carregando dados...' : 'Carregando artigo para edição...'}
          </p>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContentChange = (content: string) => {
    setFormData(prev => ({
      ...prev,
      conteudo: content
    }));
  };

  const handleCoverImageChange = (images: ImageFile[]) => {
    setCoverImage(images);
    if (images.length > 0) {
      setFormData(prev => ({
        ...prev,
        imagemCapa: images[0].url
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        imagemCapa: ''
      }));
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isCoverUploading) {
      alert('Aguarde o envio da imagem de capa terminar antes de salvar o artigo.');
      return;
    }

    setIsLoading(true);
    
    console.log('BlogForm - Salvando:', { isEditing, id, formData });

    try {
      if (!formData.titulo || !formData.conteudo) {
        alert('Por favor, preencha o título e o conteúdo do artigo.');
        setIsLoading(false);
        return;
      }

      if (isEditing && id) {
        console.log('BlogForm - Atualizando post existente');
        await updatePost(id, formData);
      } else {
        console.log('BlogForm - Criando novo post');
        await addPost(formData);
      }

      setSuccessMessage(isEditing ? 'Artigo atualizado com sucesso!' : 'Artigo criado com sucesso!');
      setIsLoading(false);

      console.log('BlogForm - Navegando para /admin/blog');
      window.setTimeout(() => navigate('/admin/blog'), 900);
    } catch (error) {
      console.error('Erro ao salvar artigo:', error);
      const message = error instanceof Error ? error.message : 'erro desconhecido';
      alert(`Erro ao salvar artigo: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const stripHtml = (html: string) => {
    if (!tagInput.trim()) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };
  return (
    <div className="bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {successMessage && (
          <div className="mb-6 flex items-center rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800">
            {successMessage}
          </div>
        )}
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/admin/blog')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              type="button"
            >
              <ArrowLeft size={20} />
              <span>Voltar</span>
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEditing ? 'Editar Artigo' : 'Novo Artigo'}
            </h1>
          </div>
        </div>

        {showPreview ? (
          /* Preview */
          <div className="bg-white rounded-xl shadow-md p-8">
            {/* Imagem de Capa no Preview */}
            {formData.imagemCapa && (
              <div className="mb-6">
                <img
                  src={formData.imagemCapa}
                  alt="Capa do artigo"
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            )}
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{formData.titulo || 'Título do Artigo'}</h1>
            <div className="text-gray-600 mb-6">
              <span>Por: {formData.autor}</span>
              <span className="mx-2">•</span>
              <span>{new Date().toLocaleDateString('pt-BR')}</span>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <div 
              className="prose prose-lg max-w-none"
              style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}
            >
              {formData.conteudo || 'Conteúdo do artigo aparecerá aqui...'}
            </div>
          </div>
        ) : (
          /* Formulário */
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Informações Básicas */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Informações Básicas</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título do Artigo *
                  </label>
                  <input
                    type="text"
                    name="titulo"
                    required
                    value={formData.titulo}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: Como Escolher o Imóvel Ideal para Investimento"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Autor
                  </label>
                  <input
                    type="text"
                    name="autor"
                    value={formData.autor}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nome do autor"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="rascunho">Rascunho</option>
                    <option value="publicado">Publicado</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resumo
                  </label>
                  <textarea
                    name="resumo"
                    rows={3}
                    value={formData.resumo}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Breve descrição do artigo que aparecerá nos cards..."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Se não preenchido, será gerado automaticamente a partir do conteúdo.
                  </p>
                </div>
              </div>
            </div>

            {/* Imagem de Capa */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Imagem de Capa</h2>

              <div className="mb-6">
                <label htmlFor="imagemCapa" className="mb-2 block text-sm font-medium text-gray-700">
                  URL da capa do artigo
                </label>
                <input
                  id="imagemCapa"
                  type="url"
                  name="imagemCapa"
                  value={formData.imagemCapa}
                  onChange={(e) => {
                    handleChange(e);
                    setCoverImage([]);
                  }}
                  className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                  placeholder="https://exemplo.com/imagem.jpg"
                />
                <p className="mt-2 text-sm text-gray-500">
                  A URL será salva no Supabase e usada na capa do card e no topo do artigo.
                </p>
              </div>
              
              <ImageUpload
                images={coverImage}
                coverImageId={coverImage[0]?.id || ''}
                onImagesChange={handleCoverImageChange}
                onCoverChange={() => {}} // Não usado para blog (só uma imagem)
                onUploadStatusChange={setIsCoverUploading}
                maxImages={1}
              />
              
              <p className="text-sm text-gray-500 mt-3">
                Ou envie uma imagem para preencher automaticamente o campo de URL.
              </p>
            </div>

            {/* Tags */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Tags</h2>
              
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyPress}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Digite uma tag e pressione Enter"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    disabled={!tagInput.trim()}
                    className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Adicionar
                  </button>
                </div>
                
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Conteúdo */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Conteúdo do Artigo *</h2>
              
              <SimpleTextEditor
                value={formData.conteudo}
                onChange={handleContentChange}
                placeholder="Escreva o conteúdo do seu artigo aqui..."
              />
            </div>

            {/* Botões */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/admin/blog')}
                className="px-6 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading || isCoverUploading}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save size={20} />
                <span>
                  {isCoverUploading ? 'Enviando capa...' : isLoading ? 'Salvando...' : 'Salvar Artigo'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
