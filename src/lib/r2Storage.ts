import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import imageCompression from 'browser-image-compression';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const R2_MEDIA_FUNCTION = 'r2-media';
const R2_ACCOUNT_ID = import.meta.env.VITE_R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = import.meta.env.VITE_R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = import.meta.env.VITE_R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = import.meta.env.VITE_R2_BUCKET_NAME;
const R2_PUBLIC_URL = import.meta.env.VITE_R2_PUBLIC_URL;

interface UploadResult {
  url: string;
  filename: string;
  size: number;
  type: string;
}

interface OptimizeImageOptions {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  initialQuality?: number;
  fileType?: string;
  onProgress?: (progress: number) => void;
}

interface OptimizedUploadResult extends UploadResult {
  originalName: string;
  originalSize: number;
  optimizedFile: File;
}

class R2StorageService {
  static readonly MAX_SOURCE_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
  static readonly MAX_OPTIMIZED_IMAGE_SIZE_MB = 1;
  static readonly MAX_OPTIMIZED_IMAGE_SIZE_BYTES = 1024 * 1024;
  static readonly MAX_IMAGE_WIDTH = 1920;
  static readonly ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  static readonly MAX_SOURCE_VIDEO_SIZE_BYTES = 50 * 1024 * 1024;
  static readonly ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
  private static isSupabaseConfigured = Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL !== 'your_supabase_url_here' &&
    SUPABASE_ANON_KEY !== 'your-anon-key'
  );
  private static isDirectR2Configured = Boolean(
    R2_ACCOUNT_ID &&
    R2_ACCESS_KEY_ID &&
    R2_SECRET_ACCESS_KEY &&
    R2_BUCKET_NAME &&
    R2_PUBLIC_URL
  );
  private static client = this.isDirectR2Configured
    ? new S3Client({
        region: 'auto',
        endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: R2_ACCESS_KEY_ID,
          secretAccessKey: R2_SECRET_ACCESS_KEY,
        },
      })
    : null;

  private static reportDebug(_hypothesisId: string, _msg: string, _data: Record<string, unknown> = {}) {}

  static isAvailable(): boolean {
    return this.isSupabaseConfigured || this.isDirectR2Configured;
  }

  private static shouldFallbackToDirectUpload(error: unknown): boolean {
    const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    return message.includes('failed to fetch') || message.includes('cors') || message.includes('networkerror');
  }

  private static async getAuthenticatedHeaders(contentType?: string): Promise<Record<string, string>> {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw new Error('Supabase não configurado para envio de arquivos.');
    }

    const { supabase } = await import('./supabase');
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      throw new Error('Sua sessão expirou. Faça login novamente para enviar arquivos.');
    }

    return {
      Authorization: `Bearer ${session.access_token}`,
      apikey: SUPABASE_ANON_KEY,
      ...(contentType ? { 'Content-Type': contentType } : {}),
    };
  }

  private static async parseFunctionResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const errorMessage =
        typeof payload === 'string'
          ? payload
          : payload?.error || payload?.message || 'Erro ao processar envio de arquivos.';
      throw new Error(errorMessage);
    }

    return payload as T;
  }

  private static async uploadViaEdgeFunction(file: File, folder: string): Promise<UploadResult> {
    if (!SUPABASE_URL) {
      throw new Error('Supabase não configurado para envio de arquivos.');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const headers = await this.getAuthenticatedHeaders();
    const response = await fetch(`${SUPABASE_URL}/functions/v1/${R2_MEDIA_FUNCTION}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    return this.parseFunctionResponse<UploadResult>(response);
  }

  private static async deleteViaEdgeFunction(filename: string): Promise<void> {
    if (!SUPABASE_URL) {
      throw new Error('Supabase não configurado para excluir arquivos.');
    }

    const response = await fetch(`${SUPABASE_URL}/functions/v1/${R2_MEDIA_FUNCTION}`, {
      method: 'POST',
      headers: await this.getAuthenticatedHeaders('application/json'),
      body: JSON.stringify({
        action: 'delete',
        filename,
      }),
    });

    await this.parseFunctionResponse<{ success: boolean }>(response);
  }

  private static async uploadDirectToR2(file: File, folder = 'imoveis'): Promise<UploadResult> {
    if (!this.client || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
      throw new Error('R2 direto não configurado para fallback.');
    }

    const extension = file.type === 'image/webp'
      ? 'webp'
      : file.name.split('.').pop() || 'jpg';
    const filename = this.generateFilename(file.name, folder, extension);

    await this.client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: filename,
        Body: await file.arrayBuffer(),
        ContentType: file.type,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );

    return {
      url: `${R2_PUBLIC_URL}/${filename}`,
      filename,
      size: file.size,
      type: file.type,
    };
  }

  private static async deleteDirectFromR2(filename: string): Promise<void> {
    if (!this.client || !R2_BUCKET_NAME) {
      throw new Error('R2 direto não configurado para exclusão.');
    }

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: filename,
      })
    );
  }

  static validateImageFile(file: File): { valid: boolean; error?: string } {
    if (!this.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: 'Tipo de arquivo não suportado. Use JPG, PNG ou WebP.',
      };
    }

    if (file.size > this.MAX_SOURCE_IMAGE_SIZE_BYTES) {
      return {
        valid: false,
        error: 'Arquivo muito grande. O original deve ter no máximo 10MB.',
      };
    }

    return { valid: true };
  }

  static validateVideoFile(file: File): { valid: boolean; error?: string } {
    if (!this.ALLOWED_VIDEO_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: 'Tipo de vídeo não suportado. Use MP4 ou WebM.',
      };
    }

    if (file.size > this.MAX_SOURCE_VIDEO_SIZE_BYTES) {
      return {
        valid: false,
        error: 'Vídeo muito grande. O arquivo deve ter no máximo 50MB.',
      };
    }

    return { valid: true };
  }

  static validateMediaFile(file: File): { valid: boolean; error?: string; mediaType?: 'image' | 'video' } {
    if (file.type.startsWith('image/')) {
      const imageValidation = this.validateImageFile(file);
      return { ...imageValidation, mediaType: imageValidation.valid ? 'image' : undefined };
    }

    if (file.type.startsWith('video/')) {
      const videoValidation = this.validateVideoFile(file);
      return { ...videoValidation, mediaType: videoValidation.valid ? 'video' : undefined };
    }

    return { valid: false, error: 'Tipo de arquivo não suportado. Envie uma imagem (JPG/PNG/WebP) ou vídeo (MP4/WebM).' };
  }

  private static sanitizeBaseName(filename: string): string {
    const withoutExtension = filename.replace(/\.[^/.]+$/, '');
    const sanitized = withoutExtension
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();

    return sanitized || 'imagem';
  }

  static generateFilename(originalName: string, folder = 'imoveis', extension?: string): string {
    const ext = (extension || originalName.split('.').pop() || 'jpg').replace(/^\./, '');
    const uuid = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const safeFolder = (folder || 'imoveis').replace(/^\/+|\/+$/g, '');
    return `${safeFolder}/${uuid}.${ext}`;
  }

  static async optimizeImage(file: File, options: OptimizeImageOptions = {}): Promise<File> {
    const validation = this.validateImageFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const maxSizeMB = options.maxSizeMB ?? this.MAX_OPTIMIZED_IMAGE_SIZE_MB;
    const maxWidthOrHeight = options.maxWidthOrHeight ?? this.MAX_IMAGE_WIDTH;
    const fileType = options.fileType ?? 'image/webp';

    const optimized = await imageCompression(file, {
      maxSizeMB,
      maxWidthOrHeight,
      useWebWorker: true,
      fileType,
      initialQuality: options.initialQuality ?? 0.85,
      maxIteration: 20,
      onProgress: options.onProgress,
    });

    const optimizedFile = new File(
      [optimized],
      `${this.sanitizeBaseName(file.name)}.webp`,
      {
        type: fileType,
        lastModified: Date.now(),
      }
    );

    if (optimizedFile.size > maxSizeMB * 1024 * 1024) {
      throw new Error('Nao foi possivel comprimir a imagem para ate 1MB.');
    }

    return optimizedFile;
  }

  static async uploadOptimizedImage(
    file: File,
    folder = 'imoveis',
    options: OptimizeImageOptions = {}
  ): Promise<OptimizedUploadResult> {
    const optimizedFile = await this.optimizeImage(file, options);
    const uploadResult = await this.uploadFile(optimizedFile, folder);

    return {
      ...uploadResult,
      originalName: file.name,
      originalSize: file.size,
      optimizedFile,
    };
  }

  static async uploadVideoFile(file: File, folder: string): Promise<UploadResult> {
    const validation = this.validateVideoFile(file);
    if (!validation.valid) throw new Error(validation.error);
    return this.uploadFile(file, folder);
  }

  static async uploadFile(file: File, folder = 'imoveis'): Promise<UploadResult> {
    this.reportDebug('C', 'r2:upload:start', {
      originalName: file.name,
      size: file.size,
      type: file.type,
      configured: this.isSupabaseConfigured || this.isDirectR2Configured
    });

    if (!this.isSupabaseConfigured && !this.isDirectR2Configured) {
      console.warn('[R2Storage] Nenhum backend de upload configurado - simulando upload local');
      this.reportDebug('A', 'r2:upload:simulated', {
        originalName: file.name,
        folder
      });
      return {
        url: URL.createObjectURL(file),
        filename: this.generateFilename(file.name, folder, file.name.split('.').pop() || 'jpg'),
        size: file.size,
        type: file.type,
      };
    }

    try {
      const result = this.isSupabaseConfigured
        ? await this.uploadViaEdgeFunction(file, folder)
        : await this.uploadDirectToR2(file, folder);

      console.log('[R2Storage] Upload realizado:', result.url);
      this.reportDebug('C', 'r2:upload:success', {
        filename: result.filename,
        url: result.url
      });

      return result;
    } catch (error) {
      const anyErr = error as any;
      this.reportDebug('B', 'r2:upload:error', {
        name: anyErr?.name || null,
        message: anyErr?.message || null
      });
      if (this.isDirectR2Configured && this.isSupabaseConfigured && this.shouldFallbackToDirectUpload(error)) {
        const fallbackResult = await this.uploadDirectToR2(file, folder);
        this.reportDebug('E', 'r2:upload:fallback_direct_success', {
          filename: fallbackResult.filename,
          url: fallbackResult.url
        });
        return fallbackResult;
      }
      console.error('[R2Storage] Erro ao fazer upload:', error);
      throw new Error(`Falha ao fazer upload da imagem: ${(error as Error).message}`);
    }
  }

  static async deleteFile(filename: string): Promise<void> {
    if (!this.isSupabaseConfigured && !this.isDirectR2Configured) {
      console.warn('[R2Storage] Nenhum backend de exclusão configurado - simulando exclusão');
      return;
    }

    try {
      if (this.isSupabaseConfigured) {
        await this.deleteViaEdgeFunction(filename);
        console.log('[R2Storage] Arquivo deletado via Edge Function:', filename);
        return;
      }

      await this.deleteDirectFromR2(filename);
      console.log('[R2Storage] Arquivo deletado via R2 direto:', filename);
    } catch (error) {
      if (this.isDirectR2Configured && this.isSupabaseConfigured && this.shouldFallbackToDirectUpload(error)) {
        await this.deleteDirectFromR2(filename);
        this.reportDebug('E', 'r2:delete:fallback_direct_success', { filename });
        return;
      }
      console.error('[R2Storage] Erro ao deletar arquivo:', error);
      throw error;
    }
  }

  static extractFilenameFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      return urlObj.pathname.replace(/^\/+/, '') || null;
    } catch {
      return null;
    }
  }
}

export default R2StorageService;
export { R2StorageService };
export type { UploadResult, OptimizeImageOptions, OptimizedUploadResult };
