import React, { useState, useRef } from 'react';
import { Upload, X, Star, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { ImageUploadService, ImageFile } from '../../utils/imageUtils';

interface ImageUploadProps {
  images: ImageFile[];
  coverImageId: string;
  onImagesChange: (images: ImageFile[]) => void;
  onCoverChange: (imageId: string) => void;
  maxImages?: number;
}

export function ImageUpload({ 
  images, 
  coverImageId, 
  onImagesChange, 
  onCoverChange, 
  maxImages = 10 
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (files: FileList) => {
    if (images.length + files.length > maxImages) {
      setUploadError(`Máximo ${maxImages} imagens permitidas`);
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const newImages: ImageFile[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validar arquivo
        const validation = ImageUploadService.validateFile(file);
        if (!validation.valid) {
          setUploadError(validation.error || 'Erro na validação');
          continue;
        }

        // Comprimir imagem
        const compressedFile = await ImageUploadService.compressImage(file);
        
        // Processar arquivo
        const imageFile = await ImageUploadService.processFile(compressedFile);
        newImages.push(imageFile);
      }

      const updatedImages = [...images, ...newImages];
      onImagesChange(updatedImages);

      // Se não há capa definida, usar a primeira imagem
      if ((!coverImageId || coverImageId === '') && newImages.length > 0) {
        onCoverChange(newImages[0].id);
      } else if ((!coverImageId || coverImageId === '') && updatedImages.length > 0) {
        onCoverChange(updatedImages[0].id);
      }

    } catch (error) {
      setUploadError('Erro ao processar imagens');
    } finally {
      setIsUploading(false);
    }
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
    const updatedImages = images.filter(img => img.id !== imageId);
    onImagesChange(updatedImages);

    // Se removeu a capa, definir nova capa
    if (coverImageId === imageId && updatedImages.length > 0) {
      onCoverChange(updatedImages[0].id);
    } else if (updatedImages.length === 0) {
      onCoverChange('');
    }
  };

  const setCover = (imageId: string) => {
    onCoverChange(imageId);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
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
          accept="image/*"
          onChange={(e) => e.target.files && handleFileSelect(e.target.files)}
          className="hidden"
        />

        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              {isUploading ? (
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              ) : (
                <Upload className="text-gray-400" size={32} />
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isUploading ? 'Processando imagens...' : 'Adicionar Fotos do Imóvel'}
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
            <p>Tamanho máximo: 5MB por imagem</p>
            <p>Máximo {maxImages} imagens ({images.length}/{maxImages})</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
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

      {/* Images Grid */}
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
                {/* Image */}
                <div className="aspect-square">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                    {/* Set as Cover */}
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

                    {/* Remove */}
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

                {/* Cover Badge */}
                {coverImageId === image.id && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                    <Star size={12} fill="currentColor" />
                    <span>Capa</span>
                  </div>
                )}

                {/* Image Info */}
                <div className="p-3">
                  <p className="text-sm font-medium text-gray-900 truncate" title={image.name}>
                    {image.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {ImageUploadService.formatFileSize(image.size)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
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