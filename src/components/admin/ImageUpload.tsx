import React, { useState, useRef } from 'react';
import { Upload, X, Star, Image as ImageIcon, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { ImageFile } from '../../utils/imageUtils';
import { R2StorageService } from '../../lib/r2Storage';

interface ImageUploadProps {
  images: ImageFile[];
  coverImageId: string;
  onImagesChange: (images: ImageFile[]) => void;
  onCoverChange: (imageId: string) => void;
  onUploadStatusChange?: (isUploading: boolean) => void;
  maxImages?: number;
}

interface UploadProgress {
  fileId: string;
  filename: string;
  progress: number;
  status: 'uploading' | 'success' | 'error';
  error?: string;
}

export function ImageUpload({
  images,
  coverImageId,
  onImagesChange,
  onCoverChange,
  onUploadStatusChange,
  maxImages = 10
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reportDebug = (_hypothesisId: string, _msg: string, _data: Record<string, unknown> = {}) => {};

  const updateProgress = (fileId: string, updates: Partial<UploadProgress>) => {
    setUploadProgress(prev =>
      prev.map(p => p.fileId === fileId ? { ...p, ...updates } : p)
    );
  };

  const removeProgress = (fileId: string) => {
    setUploadProgress(prev => prev.filter(p => p.fileId !== fileId));
  };

  const handleFileSelect = async (files: FileList) => {
    reportDebug('C', 'image-upload:select', {
      selectedCount: files.length,
      currentCount: images.length,
      maxImages,
      r2Available: R2StorageService.isAvailable()
    });
    if (images.length + files.length > maxImages) {
      setUploadError(`Máximo ${maxImages} imagens permitidas`);
      reportDebug('D', 'image-upload:too_many', {
        selectedCount: files.length,
        currentCount: images.length,
        maxImages
      });
      return;
    }

    setIsUploading(true);
    onUploadStatusChange?.(true);
    setUploadError(null);

    const fileArray = Array.from(files);
    const newImages: ImageFile[] = [];

    for (const file of fileArray) {
      const fileId = `upload-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      reportDebug('C', 'image-upload:file:start', {
        fileId,
        name: file.name,
        size: file.size,
        type: file.type
      });

      if (!validateFile(file)) {
        reportDebug('C', 'image-upload:file:invalid', {
          fileId,
          name: file.name,
          size: file.size,
          type: file.type,
          uploadError
        });
        continue;
      }

      setUploadProgress(prev => [
        ...prev,
        { fileId, filename: file.name, progress: 0, status: 'uploading' }
      ]);

      let uploadAnimInterval: number | undefined;

      try {
        updateProgress(fileId, { progress: 10 });

        // Quando a compressão terminar (75%), começamos a animar a barra
        // até ~88% para indicar que o upload para o storage está em andamento.
        const result = await R2StorageService.uploadOptimizedImage(file, 'imoveis', {
          onProgress: (progress) => {
            updateProgress(fileId, { progress: Math.min(75, 10 + Math.round(progress * 0.65)) });
          },
          onUploadStart: () => {
            let p = 75;
            uploadAnimInterval = window.setInterval(() => {
              p = Math.min(88, p + 2);
              updateProgress(fileId, { progress: p });
            }, 400);
          }
        });
        reportDebug('C', 'image-upload:file:compressed', {
          fileId,
          originalSize: file.size,
          compressedSize: result.size,
          type: result.type
        });

        const imageFile: ImageFile = {
          id: result.filename,
          name: result.originalName,
          url: result.url,
          previewUrl: URL.createObjectURL(result.optimizedFile),
          size: result.size,
          type: result.type,
          r2Filename: result.filename,
        };

        newImages.push(imageFile);

        updateProgress(fileId, { progress: 100, status: 'success' });

        setTimeout(() => removeProgress(fileId), 1500);

      } catch (error) {
        console.error(`Erro ao processar ${file.name}:`, error);
        reportDebug('C', 'image-upload:file:error', {
          fileId,
          name: file.name,
          error: error instanceof Error ? error.message : 'unknown'
        });
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        updateProgress(fileId, {
          status: 'error',
          error: errorMessage
        });
        setUploadError(`Erro ao fazer upload de ${file.name}: ${errorMessage}`);
      } finally {
        if (uploadAnimInterval !== undefined) {
          window.clearInterval(uploadAnimInterval);
        }
      }
    }

    if (newImages.length > 0) {
      const updatedImages = [...images, ...newImages];
      onImagesChange(updatedImages);

      if ((!coverImageId || coverImageId === '') && newImages.length > 0) {
        onCoverChange(newImages[0].id);
      } else if ((!coverImageId || coverImageId === '') && updatedImages.length > 0) {
        onCoverChange(updatedImages[0].id);
      }
    }

    setIsUploading(false);
    onUploadStatusChange?.(false);
  };

  const validateFile = (file: File): boolean => {
    const validation = R2StorageService.validateImageFile(file);

    if (!validation.valid) {
      setUploadError(validation.error || 'Arquivo de imagem inválido.');
      return false;
    }

    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeImage = (imageId: string) => {
    const imageToRemove = images.find(img => img.id === imageId);

    if (imageToRemove?.r2Filename && R2StorageService.isAvailable()) {
      void R2StorageService.deleteFile(imageToRemove.r2Filename).catch((error) => {
        console.error('Erro ao excluir imagem no R2:', error);
      });
    }

    const updatedImages = images.filter(img => img.id !== imageId);
    onImagesChange(updatedImages);

    if (coverImageId === imageId && updatedImages.length > 0) {
      onCoverChange(updatedImages[0].id);
    } else if (updatedImages.length === 0) {
      onCoverChange('');
    }
  };

  const setCover = (imageId: string) => {
    onCoverChange(imageId);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const activeUploads = uploadProgress.filter(p => p.status === 'uploading').length;

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={(e) => e.target.files && handleFileSelect(e.target.files)}
          className="hidden"
        />

        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              {isUploading ? (
                <Loader2 className="text-blue-600 animate-spin" size={32} />
              ) : (
                <Upload className="text-gray-400" size={32} />
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isUploading ? `Enviando ${activeUploads} imagem(ns)...` : 'Adicionar Fotos do Imóvel'}
            </h3>
            <p className="text-gray-600 mb-4">
              Arraste e solte as imagens aqui ou clique para selecionar
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || images.length >= maxImages}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ImageIcon size={20} />
              <span>Selecionar Imagens</span>
            </button>
          </div>

          <div className="text-sm text-gray-500">
            <p>Formatos aceitos: JPG, PNG, WebP</p>
            <p>Original até 10MB, enviado em WebP com até 1MB e largura máxima de 1920px</p>
            <p>Máximo {maxImages} imagens ({images.length}/{maxImages})</p>
          </div>
        </div>
      </div>

      {uploadProgress.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Processando uploads...</h4>
          {uploadProgress.map(progress => (
            <div
              key={progress.fileId}
              className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
            >
              {progress.status === 'uploading' && (
                <>
                  <Loader2 className="text-blue-600 animate-spin" size={20} />
                  <div className="flex-1">
                    <p className="text-sm text-gray-700 truncate">{progress.filename}</p>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${progress.progress}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">{progress.progress}%</span>
                </>
              )}
              {progress.status === 'success' && (
                <>
                  <CheckCircle className="text-green-600" size={20} />
                  <p className="text-sm text-gray-700 flex-1 truncate">{progress.filename}</p>
                  <span className="text-sm text-green-600">Concluído</span>
                </>
              )}
              {progress.status === 'error' && (
                <>
                  <AlertCircle className="text-red-600" size={20} />
                  <p className="text-sm text-gray-700 flex-1 truncate">{progress.filename}</p>
                  <span className="text-sm text-red-600" title={progress.error}>Erro</span>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {uploadError && (
        <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <AlertCircle size={20} />
          <span>{uploadError}</span>
          <button
            onClick={() => setUploadError(null)}
            className="ml-auto text-red-500 hover:text-red-700"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {images.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-gray-900 mb-4">
            Imagens Adicionadas ({images.length})
          </h4>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <div
                key={image.id}
                className="relative group bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-square">
                  <img
                    src={image.previewUrl || image.url}
                    alt={image.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>

                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setCover(image.id)}
                      className={`p-2 rounded-full transition-colors ${
                        coverImageId === image.id
                          ? 'bg-yellow-500 text-white'
                          : 'bg-white text-gray-700 hover:bg-yellow-100'
                      }`}
                      title={coverImageId === image.id ? 'Capa atual' : 'Definir como capa'}
                    >
                      <Star size={16} fill={coverImageId === image.id ? 'currentColor' : 'none'} />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      title="Remover imagem"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {coverImageId === image.id && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                    <Star size={12} fill="currentColor" />
                    <span>Capa</span>
                  </div>
                )}

                <div className="p-3">
                  <p className="text-sm font-medium text-gray-900 truncate" title={image.name}>
                    {image.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(image.size)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {images.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <Star className="text-blue-600 mt-0.5" size={16} />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Dica sobre a imagem de capa:</p>
              <p>Clique na estrela para definir qual imagem será a capa do imóvel. A capa aparece nos cards de listagem e como primeira imagem na galeria.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
