export interface ImageFile {
  id: string;
  name: string;
  url: string;
  previewUrl?: string;
  size: number;
  type: string;
  r2Filename?: string;
}

export class ImageUploadService {
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private static readonly ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  static validateFile(file: File): { valid: boolean; error?: string } {
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      return { valid: false, error: 'Tipo de arquivo não suportado. Use JPG, PNG ou WebP.' };
    }

    if (file.size > this.MAX_FILE_SIZE) {
      return { valid: false, error: 'Arquivo muito grande. O original deve ter no máximo 10MB.' };
    }

    return { valid: true };
  }

  static async processFile(file: File): Promise<ImageFile> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const imageFile: ImageFile = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: file.name,
          url: result,
          size: file.size,
          type: file.type
        };
        resolve(imageFile);
      };

      reader.onerror = () => {
        reject(new Error('Erro ao processar arquivo'));
      };

      reader.readAsDataURL(file);
    });
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export default ImageUploadService;
