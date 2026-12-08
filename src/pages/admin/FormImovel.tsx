import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Plus, X } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useImoveis } from '../../hooks/useImoveis';
import { Imovel } from '../../data/mockData';
import { ImageUpload } from '../../components/admin/ImageUpload';
import { ImageFile } from '../../utils/imageUtils';
import { extractYouTubeUrl, extractGoogleMapsUrl, isEmbedCode } from '../../utils/embedUtils';

export function FormImovel() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const { addImovel, updateImovel, getImovelById } = useImoveis();
  const isEditing = Boolean(id);

  const reportDebug = (_hypothesisId: string, _msg: string, _data: Record<string, unknown> = {}) => {};

  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    metros_quadrados: 0,
    area_privativa: 0,
    area_total: 0,
    unidade_area: 'm²' as 'm²' | 'ha',
    valor: 0,
    valor_venda_na: false,
    valor_aluguel: 0,
    valor_aluguel_na: false,
    condominio: 0,
    condominio_na: false,
    iptu: 0,
    iptu_na: false,
    quartos: 0,
    banheiros: 0,
    garagem: 0,
    tipo: 'apartamento' as Imovel['tipo'],
    bairro: '',
    cidade: '',
    estado: '',
    fotos: [] as ImageFile[],
    capa: '',
    coverImageId: '',
    link_localizacao: '',
    link_video: '',
    campos_visiveis: {
      quartos: true,
      banheiros: true,
      garagem: true,
      metros_quadrados: true
    },
    campos_customizados: {} as { [key: string]: string }
  });

  const [novoCampo, setNovoCampo] = useState({ nome: '', valor: '' });

  const [isLoading, setIsLoading] = useState(false);
  // Guarda qual imóvel já foi carregado no formulário. Evita que o efeito de
  // carregamento rode novamente e sobrescreva o que o usuário editou.
  const [hydratedId, setHydratedId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Atualizar título da página
  React.useEffect(() => {
    const titulo = isEditing ? `Editar Imóvel - ${theme.siteName}` : `Novo Imóvel - ${theme.siteName}`;
    document.title = titulo;
    
    return () => {
      document.title = theme.siteName;
    };
  }, [isEditing, theme.siteName]);

  // Carregar dados do imóvel para edição, uma única vez por id. Sem esta trava o
  // efeito roda a cada render (getImovelById muda de identidade) e desfaz as
  // alterações do usuário antes de salvar.
  const getImovelByIdRef = React.useRef(getImovelById);
  getImovelByIdRef.current = getImovelById;

  useEffect(() => {
    if (!isEditing || !id) return;
    if (hydratedId === id) return;

    let cancelled = false;

    const loadImovelForEdit = async () => {
      console.log('FormImovel - Carregando imóvel para edição, ID:', id);

      try {
        const imovel = await getImovelByIdRef.current(id);
        if (cancelled) return;

        if (!imovel) {
          setLoadError('Não foi possível carregar o imóvel para edição. Verifique sua conexão e tente novamente.');
          return;
        }

        setFormData({
          titulo: imovel.titulo,
          descricao: imovel.descricao,
          metros_quadrados: imovel.metros_quadrados,
          area_privativa: imovel.area_privativa || 0,
          area_total: imovel.area_total ?? imovel.metros_quadrados,
          unidade_area: imovel.unidade_area || 'm²',
          valor: imovel.valor,
          valor_venda_na: imovel.valor_venda_na || false,
          valor_aluguel: imovel.valor_aluguel || 0,
          valor_aluguel_na: imovel.valor_aluguel_na || false,
          condominio: imovel.condominio || 0,
          condominio_na: imovel.condominio_na || false,
          iptu: imovel.iptu || 0,
          iptu_na: imovel.iptu_na || false,
          quartos: imovel.quartos,
          banheiros: imovel.banheiros,
          garagem: imovel.garagem,
          tipo: imovel.tipo,
          bairro: imovel.bairro,
          cidade: imovel.cidade,
          estado: imovel.estado,
          fotos: imovel.fotos,
          capa: imovel.capa,
          coverImageId: imovel.coverImageId,
          link_localizacao: imovel.link_localizacao,
          link_video: imovel.link_video,
          campos_visiveis: imovel.campos_visiveis || {
            quartos: true,
            banheiros: true,
            garagem: true,
            metros_quadrados: true
          },
          campos_customizados: imovel.campos_customizados || {}
        });
        setHydratedId(id);
      } catch (error) {
        if (cancelled) return;
        console.error('FormImovel - Erro ao carregar imóvel:', error);
        setLoadError('Erro ao carregar o imóvel para edição. Tente novamente.');
      }
    };

    loadImovelForEdit();

    return () => {
      cancelled = true;
    };
  }, [id, isEditing, hydratedId]);

  // Mostrar loading apenas até o formulário ser preenchido. Não bloqueia a tela
  // durante o salvamento, para o usuário ver o botão e a mensagem de sucesso.
  if (isEditing && hydratedId !== id) {
    if (loadError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-md text-center">
            <p className="text-gray-700 mb-6">{loadError}</p>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Voltar para a listagem
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando imóvel para edição...</p>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const normalizedValue =
      name === 'estado'
        ? value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2)
        : value;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : normalizedValue
    }));
  };

  const handleImagesChange = (images: ImageFile[]) => {
    setFormData(prev => ({
      ...prev,
      fotos: images
    }));
  };

  const handleCoverChange = (imageId: string) => {
    const coverImage = formData.fotos.find(img => img.id === imageId);
    setFormData(prev => ({
      ...prev,
      coverImageId: imageId,
      capa: coverImage?.url || ''
    }));
  };

  const handleCampoVisibilidadeChange = (campo: keyof typeof formData.campos_visiveis) => {
    setFormData(prev => ({
      ...prev,
      campos_visiveis: {
        ...prev.campos_visiveis,
        [campo]: !prev.campos_visiveis[campo]
      }
    }));
  };

  const adicionarCampoCustomizado = () => {
    if (novoCampo.nome && novoCampo.valor) {
      setFormData(prev => ({
        ...prev,
        campos_customizados: {
          ...prev.campos_customizados,
          [novoCampo.nome]: novoCampo.valor
        }
      }));
      setNovoCampo({ nome: '', valor: '' });
    }
  };

  const removerCampoCustomizado = (nomeCampo: string) => {
    setFormData(prev => {
      const novosCampos = { ...prev.campos_customizados };
      delete novosCampos[nomeCampo];
      return {
        ...prev,
        campos_customizados: novosCampos
      };
    });
  };

  // Função para processar embed de vídeo
  const handleVideoEmbedChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const extractedUrl = isEmbedCode(value) ? extractYouTubeUrl(value) : extractYouTubeUrl(value);

    setFormData(prev => ({
      ...prev,
      link_video: extractedUrl || value
    }));
  };

  // Função para processar embed de mapa
  const handleMapEmbedChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const extractedUrl = isEmbedCode(value) ? extractGoogleMapsUrl(value) : extractGoogleMapsUrl(value);

    setFormData(prev => ({
      ...prev,
      link_localizacao: extractedUrl || value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    reportDebug('D', 'form-imovel:submit:start', {
      isEditing,
      id: id || null,
      fotosCount: formData.fotos.length,
      coverImageId: formData.coverImageId || null
    });
    
    console.log('FormImovel - Iniciando submit:', { isEditing, id });
    console.log('FormImovel - Dados do formulário:', formData);

    try {
      // Validação básica
      if (!formData.titulo || !formData.descricao || !formData.cidade || !formData.bairro) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        reportDebug('D', 'form-imovel:submit:validation_failed', {
          missing: {
            titulo: !formData.titulo,
            descricao: !formData.descricao,
            cidade: !formData.cidade,
            bairro: !formData.bairro
          }
        });
        setIsLoading(false);
        return;
      }

      if (formData.fotos.length === 0) {
        alert('É obrigatório adicionar pelo menos uma foto do imóvel.');
        reportDebug('D', 'form-imovel:submit:no_photos');
        setIsLoading(false);
        return;
      }

      if (!formData.estado || formData.estado.length !== 2) {
        alert('O campo Estado deve conter a sigla UF com 2 letras, por exemplo: GO, SP, MG.');
        setIsLoading(false);
        return;
      }

      // Garantir que há uma capa definida
      const coverImageId = formData.coverImageId || formData.fotos[0]?.id || '';
      const coverImage = formData.fotos.find(img => img.id === coverImageId) || formData.fotos[0];
      const coverImageUrl = coverImage?.url || '';

      const imovelData = {
        ...formData,
        metros_quadrados: formData.area_total || formData.area_privativa || formData.metros_quadrados,
        area_total: formData.area_total || 0,
        valor: formData.valor_venda_na ? 0 : formData.valor,
        valor_aluguel: formData.valor_aluguel_na ? null : formData.valor_aluguel || null,
        condominio: formData.condominio_na ? null : formData.condominio || null,
        iptu: formData.iptu_na ? null : formData.iptu || null,
        coverImageId,
        capa: coverImageUrl,
        fotos: formData.fotos // Garantir que as fotos sejam salvas corretamente
      };

      console.log('Salvando imóvel:', imovelData); // Debug

      if (isEditing && id) {
        console.log('FormImovel - Atualizando imóvel existente');
        reportDebug('D', 'form-imovel:update:start', {
          id,
          fotosCount: imovelData.fotos.length
        });
        await updateImovel(id, imovelData);
        reportDebug('D', 'form-imovel:update:done', {
          id
        });
        console.log('Imóvel atualizado com sucesso');
      } else {
        console.log('FormImovel - Criando novo imóvel');
        reportDebug('D', 'form-imovel:create:start', {
          fotosCount: imovelData.fotos.length
        });
        const novoImovel = await addImovel(imovelData);
        reportDebug('D', 'form-imovel:create:done', {
          id: novoImovel?.id || null
        });
        console.log('Novo imóvel criado:', novoImovel);
      }

      const mensagem = isEditing ? 'Imóvel atualizado com sucesso!' : 'Imóvel cadastrado com sucesso!';
      setSuccessMessage(mensagem);
      setIsLoading(false);

      console.log('FormImovel - Navegando para /admin');
      reportDebug('D', 'form-imovel:navigate:admin');
      window.setTimeout(() => navigate('/admin'), 900);
    } catch (error) {
      console.error('Erro ao salvar imóvel:', error);
      reportDebug('D', 'form-imovel:submit:error', {
        error: error instanceof Error ? error.message : 'unknown'
      });
      alert('Erro ao salvar imóvel: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
      reportDebug('D', 'form-imovel:submit:finally');
    }
  };

  return (
   <div className="bg-gray-50">
     <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Voltar</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Editar Imóvel' : 'Novo Imóvel'}
          </h1>
        </div>

        {successMessage && (
          <div className="mb-6 flex items-center rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Informações Básicas */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Informações Básicas</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título *
                </label>
                <input
                  type="text"
                  name="titulo"
                  required
                  value={formData.titulo}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ex: Apartamento Moderno no Centro"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição *
                </label>
                <textarea
                  name="descricao"
                  required
                  rows={4}
                  value={formData.descricao}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  style={{ 
                    fontFamily: 'inherit',
                    lineHeight: '1.5',
                    resize: 'vertical'
                  }}
                  placeholder="Descreva as características e diferenciais do imóvel..."
                  onPaste={(e) => {
                    const clipboardData = e.clipboardData;
                    const textData = clipboardData.getData('text/plain');
                    
                    if (textData) {
                      e.preventDefault();
                      const target = e.currentTarget;
                      const start = target.selectionStart;
                      const end = target.selectionEnd;
                      const currentValue = target.value;

                      const newValue = currentValue.substring(0, start) + textData + currentValue.substring(end);
                      setFormData(prev => ({ ...prev, descricao: newValue }));

                      requestAnimationFrame(() => {
                        target.selectionStart = target.selectionEnd = start + textData.length;
                      });
                    }
                  }}
                />
                <p className="text-sm text-gray-500 mt-1">
                  💡 Dica: Você pode colar texto formatado de outros sites. Emojis são suportados! 😊🏠✨
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo *
                </label>
                <select
                  name="tipo"
                  required
                  value={formData.tipo}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="apartamento">Apartamento</option>
                  <option value="casa">Casa</option>
                  <option value="kitnet">Kitnet</option>
                  <option value="cobertura">Cobertura</option>
                  <option value="sobrado">Sobrado</option>
                  <option value="chacara">Chácara</option>
                  <option value="fazenda">Fazenda</option>
                  <option value="terreno">Terreno</option>
                </select>
              </div>

              <div className="md:col-span-2 rounded-lg border border-gray-200 p-5">
                <h3 className="mb-5 text-lg font-semibold text-gray-900">Valores (R$)</h3>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Valor de venda</label>
                    <input
                      type="number"
                      name="valor"
                      required={!formData.valor_venda_na}
                      min="0"
                      step="0.01"
                      disabled={formData.valor_venda_na}
                      value={formData.valor || ''}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      placeholder="450000"
                    />
                    <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={formData.valor_venda_na}
                        onChange={(e) => setFormData(prev => ({ ...prev, valor_venda_na: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      Não se aplica (exibir “Sob Consulta”)
                    </label>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Valor de aluguel</label>
                    <input
                      type="number"
                      name="valor_aluguel"
                      min="0"
                      step="0.01"
                      disabled={formData.valor_aluguel_na}
                      value={formData.valor_aluguel || ''}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      placeholder="2500"
                    />
                    <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={formData.valor_aluguel_na}
                        onChange={(e) => setFormData(prev => ({ ...prev, valor_aluguel_na: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      Não se aplica (N/A)
                    </label>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Condomínio (R$)</label>
                    <input
                      type="number"
                      name="condominio"
                      min="0"
                      step="0.01"
                      disabled={formData.condominio_na}
                      value={formData.condominio || ''}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                    <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={formData.condominio_na}
                        onChange={(e) => setFormData(prev => ({ ...prev, condominio_na: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      Não se aplica (N/A)
                    </label>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">IPTU (R$)</label>
                    <input
                      type="number"
                      name="iptu"
                      min="0"
                      step="0.01"
                      disabled={formData.iptu_na}
                      value={formData.iptu || ''}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                    <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={formData.iptu_na}
                        onChange={(e) => setFormData(prev => ({ ...prev, iptu_na: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      Não se aplica (N/A)
                    </label>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 rounded-lg border border-gray-200 p-5">
                <h3 className="mb-5 text-lg font-semibold text-gray-900">Área do imóvel</h3>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Área privativa ({formData.unidade_area})
                    </label>
                    <input
                      type="number"
                      name="area_privativa"
                      min="0"
                      step="0.01"
                      value={formData.area_privativa || ''}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex.: 85"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Área total ({formData.unidade_area}) *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        name="area_total"
                        required
                        min="0"
                        step="0.01"
                        value={formData.area_total || ''}
                        onChange={handleChange}
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        placeholder="Ex.: 100"
                      />
                      <select
                        name="unidade_area"
                        value={formData.unidade_area}
                        onChange={handleChange}
                        className="w-24 rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="m²">m²</option>
                        <option value="ha">ha</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quartos
                </label>
                <input
                  type="number"
                  name="quartos"
                  min="0"
                  value={formData.quartos}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Banheiros
                </label>
                <input
                  type="number"
                  name="banheiros"
                  min="0"
                  value={formData.banheiros}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vagas de Garagem
                </label>
                <input
                  type="number"
                  name="garagem"
                  min="0"
                  value={formData.garagem}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Configuração de Campos Visíveis */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Campos Visíveis na Descrição</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.campos_visiveis.metros_quadrados}
                  onChange={() => handleCampoVisibilidadeChange('metros_quadrados')}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Área</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.campos_visiveis.quartos}
                  onChange={() => handleCampoVisibilidadeChange('quartos')}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Quartos</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.campos_visiveis.banheiros}
                  onChange={() => handleCampoVisibilidadeChange('banheiros')}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Banheiros</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.campos_visiveis.garagem}
                  onChange={() => handleCampoVisibilidadeChange('garagem')}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Garagem</span>
              </label>
            </div>
            
            <p className="text-sm text-gray-600">
              Marque os campos que deseja exibir na descrição do imóvel. Útil para terrenos, chácaras e fazendas que podem não ter alguns desses campos.
            </p>
          </div>

          {/* Campos Customizados */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Campos Customizados</h2>
            
            {/* Campos Existentes */}
            {Object.entries(formData.campos_customizados).length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Campos Adicionados</h3>
                <div className="space-y-3">
                  {Object.entries(formData.campos_customizados).map(([nome, valor]) => (
                    <div key={nome} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <span className="font-medium text-gray-900">{nome}:</span>
                        <span className="ml-2 text-gray-700">{valor}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removerCampoCustomizado(nome)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Adicionar Novo Campo */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Adicionar Novo Campo</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do Campo
                  </label>
                  <input
                    type="text"
                    value={novoCampo.nome}
                    onChange={(e) => setNovoCampo(prev => ({ ...prev, nome: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: Piscina, Churrasqueira, etc."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor
                  </label>
                  <input
                    type="text"
                    value={novoCampo.valor}
                    onChange={(e) => setNovoCampo(prev => ({ ...prev, valor: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: Sim, 2 unidades, etc."
                  />
                </div>
                
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={adicionarCampoCustomizado}
                    disabled={!novoCampo.nome || !novoCampo.valor}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={20} />
                    <span>Adicionar</span>
                  </button>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mt-3">
                Adicione campos personalizados como "Piscina: Sim", "Área de Lazer: Completa", etc.
              </p>
            </div>
          </div>

          {/* Localização */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Localização</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bairro *
                </label>
                <input
                  type="text"
                  name="bairro"
                  required
                  value={formData.bairro}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Centro"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cidade *
                </label>
                <input
                  type="text"
                  name="cidade"
                  required
                  value={formData.cidade}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="São Paulo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado *
                </label>
                <input
                  type="text"
                  name="estado"
                  required
                  value={formData.estado}
                  onChange={handleChange}
                  maxLength={2}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="SP"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Informe a UF com 2 letras, por exemplo: GO, SP, MG.
                </p>
              </div>

              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link do Mapa (Google Maps Embed)
                </label>
                <textarea
                  name="link_localizacao"
                  value={formData.link_localizacao}
                  onChange={handleMapEmbedChange}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Cole o iframe do Google Maps ou a URL de embed (google.com/maps/embed...)"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Use o link de incorporação do Google Maps. Links comuns de compartilhamento do Maps não aparecem no iframe.
                </p>
              </div>
            </div>
          </div>

          {/* Mídia */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Mídia</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fotos do Imóvel *
                </label>
                <ImageUpload
                  images={formData.fotos}
                  coverImageId={formData.coverImageId}
                  onImagesChange={handleImagesChange}
                  onCoverChange={handleCoverChange}
                  maxImages={15}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link do Vídeo (YouTube Embed)
                </label>
                <textarea
                  name="link_video"
                  value={formData.link_video}
                  onChange={handleVideoEmbedChange}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Cole o iframe do YouTube, um link youtu.be, watch?v=... ou /embed/..."
                />
                <p className="mt-2 text-sm text-gray-500">
                  Aceita `youtu.be`, `youtube.com/watch?v=...`, `youtube.com/shorts/...` e iframe do YouTube. O sistema converte para embed automaticamente.
                </p>
              </div>
            </div>
          </div>

          {/* Botões */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-6 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading || formData.fotos.length === 0}
              className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={20} />
              <span>{isLoading ? 'Salvando...' : 'Salvar Imóvel'}</span>
            </button>
          </div>
          
          {formData.fotos.length === 0 && (
            <p className="text-sm text-red-600 text-center">
              * É obrigatório adicionar pelo menos uma foto do imóvel
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
