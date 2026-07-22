import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle, Image as ImageIcon, Loader2, Pencil, Save, Trash2, UploadCloud, Video as VideoIcon, X } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { R2StorageService } from '../../lib/r2Storage';
import { SocialProofItem, useSocialProofs } from '../../hooks/useSocialProofs';

type UploadState = {
  status: 'idle' | 'uploading' | 'success' | 'error';
  progress: number;
  message?: string;
};

export function ProvasSociais() {
  const { theme } = useTheme();
  const { items, isLoading, addSocialProof, deleteSocialProof, updateSocialProof } = useSocialProofs();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>({ status: 'idle', progress: 0 });
  const [descriptionDraft, setDescriptionDraft] = useState('');
  const [deleteModal, setDeleteModal] = useState<SocialProofItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDescription, setEditingDescription] = useState('');

  React.useEffect(() => {
    document.title = `Provas Sociais - ${theme.siteName}`;
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  const cardGradient = useMemo(
    () => `linear-gradient(135deg, ${theme.primaryColor}30, ${theme.secondaryColor}30)`,
    [theme.primaryColor, theme.secondaryColor]
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);

    for (const file of fileArray) {
      const validation = R2StorageService.validateMediaFile(file);
      if (!validation.valid || !validation.mediaType) {
        setUploadState({ status: 'error', progress: 0, message: validation.error || 'Arquivo inválido.' });
        return;
      }

      setUploadState({ status: 'uploading', progress: 5 });

      try {
        const folder = 'provas-sociais';
        const uploadResult =
          validation.mediaType === 'image'
            ? await R2StorageService.uploadOptimizedImage(file, folder, {
                onProgress: (progress) => {
                  setUploadState(prev => prev.status === 'uploading'
                    ? { ...prev, progress: Math.min(80, 5 + Math.round(progress * 0.75)) }
                    : prev
                  );
                }
              })
            : await R2StorageService.uploadVideoFile(file, folder);

        setUploadState({ status: 'uploading', progress: 90 });

        await addSocialProof({
          mediaType: validation.mediaType,
          url: uploadResult.url,
          filename: uploadResult.filename,
          description: descriptionDraft.trim() || undefined,
          orderIndex: 0,
        });

        setUploadState({ status: 'success', progress: 100, message: 'Mídia adicionada com sucesso.' });
        setDescriptionDraft('');

        window.setTimeout(() => {
          setUploadState({ status: 'idle', progress: 0 });
        }, 1200);
      } catch (error) {
        setUploadState({
          status: 'error',
          progress: 0,
          message: error instanceof Error ? error.message : 'Erro ao enviar arquivo.',
        });
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;

    const item = deleteModal;
    setDeleteModal(null);

    try {
      await deleteSocialProof(item.id);
    } finally {
      if (item.filename && R2StorageService.isAvailable()) {
        await R2StorageService.deleteFile(item.filename);
      }
    }
  };

  const startEdit = (item: SocialProofItem) => {
    setEditingId(item.id);
    setEditingDescription(item.description || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingDescription('');
  };

  const saveEdit = async (id: string) => {
    await updateSocialProof(id, { description: editingDescription.trim() || undefined });
    cancelEdit();
  };

  const renderMedia = (item: SocialProofItem) => {
    if (item.mediaType === 'video') {
      return (
        <video
          src={item.url}
          className="w-full h-full object-cover"
          controls
          preload="metadata"
        />
      );
    }

    return (
      <img
        src={item.url}
        alt={item.description || 'Prova social'}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Provas Sociais</h1>
              <p className="text-gray-600 mt-2">
                Fotos e vídeos de clientes para exibir em carrossel na Home
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 bg-white/70 backdrop-blur-xl border border-gray-200/40 shadow-lg">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: cardGradient }}>
                <ImageIcon size={18} className="text-gray-900/80" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Itens cadastrados</div>
                <div className="text-xl font-bold text-gray-900">{items.length}</div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl p-[1px] shadow-2xl" style={{ background: cardGradient }}>
            <div className="rounded-3xl bg-white/80 backdrop-blur-xl border border-gray-200/30 p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <h2 className="text-xl font-semibold text-gray-900">Adicionar mídia</h2>
                  <p className="text-sm text-gray-600">
                    Imagens são otimizadas em WebP. Vídeos aceitos: MP4/WebM.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                  <input
                    type="text"
                    value={descriptionDraft}
                    onChange={(e) => setDescriptionDraft(e.target.value)}
                    placeholder="Descrição opcional (aparece abaixo no carrossel)"
                    className="w-full sm:w-96 px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/90"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadState.status === 'uploading'}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-white font-semibold transition-all disabled:opacity-60"
                    style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}
                  >
                    {uploadState.status === 'uploading' ? <Loader2 className="animate-spin" size={18} /> : <UploadCloud size={18} />}
                    <span>{uploadState.status === 'uploading' ? 'Enviando...' : 'Escolher arquivo'}</span>
                  </button>
                </div>
              </div>

              <div
                className={`mt-6 rounded-3xl border-2 border-dashed transition-colors ${
                  isDragging ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 bg-white/60 hover:border-gray-300'
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleFiles(e.dataTransfer.files);
                }}
              >
                <div className="p-10 sm:p-12 text-center space-y-4">
                  <div className="mx-auto w-16 h-16 rounded-3xl flex items-center justify-center bg-gray-900 text-white shadow-lg">
                    {uploadState.status === 'uploading' ? <Loader2 className="animate-spin" size={28} /> : <UploadCloud size={28} />}
                  </div>

                  <div className="space-y-1">
                    <div className="text-lg font-semibold text-gray-900">
                      Arraste e solte aqui
                    </div>
                    <div className="text-sm text-gray-600">
                      ou clique no botão para selecionar. Você pode enviar múltiplos arquivos.
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
                    <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white/80 border border-gray-200">
                      <ImageIcon size={16} />
                      JPG/PNG/WebP
                    </span>
                    <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white/80 border border-gray-200">
                      <VideoIcon size={16} />
                      MP4/WebM
                    </span>
                  </div>

                  {uploadState.status !== 'idle' && (
                    <div className="max-w-xl mx-auto">
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${uploadState.progress}%`,
                            background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                          }}
                        />
                      </div>
                      {uploadState.message && (
                        <div className={`mt-3 flex items-center justify-center gap-2 text-sm ${
                          uploadState.status === 'error' ? 'text-red-700' : 'text-green-700'
                        }`}>
                          {uploadState.status === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
                          <span>{uploadState.message}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                multiple
                className="hidden"
                onChange={(e) => void handleFiles(e.target.files)}
              />
            </div>
          </div>

          <div className="rounded-3xl bg-white/70 backdrop-blur-xl border border-gray-200/30 shadow-2xl overflow-hidden">
            <div className="px-6 sm:px-8 py-6 border-b border-gray-200/50 flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-gray-900">Itens no carrossel</h2>
                <p className="text-sm text-gray-600">
                  A seção na Home fica oculta quando não há itens.
                </p>
              </div>
              {isLoading && (
                <div className="inline-flex items-center gap-2 text-sm text-gray-600">
                  <Loader2 className="animate-spin" size={16} />
                  <span>Carregando...</span>
                </div>
              )}
            </div>

            {items.length === 0 ? (
              <div className="p-12 text-center">
                <div className="mx-auto w-20 h-20 rounded-3xl flex items-center justify-center bg-gray-900 text-white shadow-lg">
                  <ImageIcon size={30} />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-gray-900">Nenhuma prova social ainda</h3>
                <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
                  Adicione fotos ou vídeos de clientes para gerar confiança e aumentar conversões na página inicial.
                </p>
              </div>
            ) : (
              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {items.map((item) => {
                    const isEditing = editingId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="group rounded-3xl overflow-hidden bg-white border border-gray-200/60 shadow-md hover:shadow-xl transition-shadow"
                      >
                        <div className="relative aspect-video bg-gray-100 overflow-hidden">
                          {renderMedia(item)}
                          <div className="absolute top-3 left-3">
                            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold bg-white/90 backdrop-blur border border-gray-200">
                              {item.mediaType === 'video' ? <VideoIcon size={14} /> : <ImageIcon size={14} />}
                              <span>{item.mediaType === 'video' ? 'Vídeo' : 'Imagem'}</span>
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDeleteModal(item)}
                            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-2xl bg-red-600 text-white hover:bg-red-700 shadow-lg"
                            title="Deletar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="p-5 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="text-sm text-gray-500">
                              {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                            </div>
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                              >
                                <Pencil size={16} />
                                <span>Editar</span>
                              </button>
                            )}
                          </div>

                          {isEditing ? (
                            <div className="space-y-3">
                              <textarea
                                rows={3}
                                value={editingDescription}
                                onChange={(e) => setEditingDescription(e.target.value)}
                                placeholder="Descrição opcional..."
                                className="w-full p-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                              />
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => void saveEdit(item.id)}
                                  className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-white font-semibold transition-colors"
                                  style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}
                                >
                                  <Save size={16} />
                                  <span>Salvar</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEdit}
                                  className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
                                >
                                  <X size={16} />
                                  <span>Cancelar</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-gray-800">
                              <div className="text-sm font-semibold text-gray-900">Descrição</div>
                              <div className={`text-sm ${item.description ? 'text-gray-700' : 'text-gray-400 italic'}`}>
                                {item.description || 'Sem descrição'}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Deletar prova social?</h3>
              <p className="mt-2 text-sm text-gray-600">
                Essa ação remove o arquivo do carrossel e apaga a mídia do storage.
              </p>
            </div>
            <div className="p-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="px-4 py-2 rounded-2xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="px-4 py-2 rounded-2xl bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors"
              >
                Deletar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

