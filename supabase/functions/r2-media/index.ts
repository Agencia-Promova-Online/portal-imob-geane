import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.56.0';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from 'npm:@aws-sdk/client-s3@3.540.0';
import { corsHeaders } from '../_shared/cors.ts';

type JsonValue = Record<string, unknown>;

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';

const r2AccountId = Deno.env.get('R2_ACCOUNT_ID') || '';
const r2AccessKeyId = Deno.env.get('R2_ACCESS_KEY_ID') || '';
const r2SecretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY') || '';
const r2BucketName = Deno.env.get('R2_BUCKET_NAME') || '';
const r2PublicUrl = (Deno.env.get('R2_PUBLIC_URL') || '').replace(/\/+$/, '');

const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${r2AccountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: r2AccessKeyId,
    secretAccessKey: r2SecretAccessKey,
  },
});

const jsonResponse = (body: JsonValue, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });

const sanitizeBaseName = (filename: string) => {
  const withoutExtension = filename.replace(/\.[^/.]+$/, '');

  return (
    withoutExtension
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'arquivo'
  );
};

const sanitizeFolder = (folder: string) => folder.replace(/[^a-zA-Z0-9/_-]+/g, '').replace(/^\/+|\/+$/g, '') || 'imoveis';

const getExtension = (filename: string, contentType: string) => {
  const fromFilename = filename.split('.').pop()?.replace(/[^a-zA-Z0-9]+/g, '').toLowerCase();

  if (fromFilename) {
    return fromFilename;
  }

  const contentTypeMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
  };

  return contentTypeMap[contentType] || 'bin';
};

const generateFilename = (originalName: string, folder: string, contentType: string) => {
  const safeFolder = sanitizeFolder(folder);
  const extension = getExtension(originalName, contentType);
  return `${safeFolder}/${crypto.randomUUID()}.${extension}`;
};

const getSupabaseClientForRequest = (req: Request) =>
  createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: req.headers.get('Authorization') || '',
      },
    },
  });

const ensureAuthorizedAdmin = async (req: Request) => {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('SUPABASE_URL ou SUPABASE_ANON_KEY não configurados na Edge Function.');
  }

  const supabase = getSupabaseClientForRequest(req);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Sessão inválida ou expirada.', status: 401 as const };
  }

  const { data: admin, error: adminError } = await supabase
    .from('admin_users')
    .select('id, role, status')
    .eq('auth_user_id', user.id)
    .eq('status', 'active')
    .in('role', ['admin', 'super_admin'])
    .maybeSingle();

  if (adminError || !admin) {
    return { error: 'Acesso negado. Apenas administradores ativos podem enviar arquivos.', status: 403 as const };
  }

  return { user };
};

const ensureR2Config = () => {
  const hasRequiredConfig = r2AccountId && r2AccessKeyId && r2SecretAccessKey && r2BucketName && r2PublicUrl;

  if (!hasRequiredConfig) {
    throw new Error('Credenciais do R2 não configuradas na Edge Function.');
  }
};

const handleUpload = async (req: Request) => {
  const formData = await req.formData();
  const file = formData.get('file');
  const folder = String(formData.get('folder') || 'imoveis');

  if (!(file instanceof File)) {
    return jsonResponse({ error: 'Nenhum arquivo válido foi enviado.' }, 400);
  }

  ensureR2Config();

  const filename = generateFilename(file.name || 'arquivo', folder, file.type || 'application/octet-stream');
  const arrayBuffer = await file.arrayBuffer();

  await r2Client.send(
    new PutObjectCommand({
      Bucket: r2BucketName,
      Key: filename,
      Body: new Uint8Array(arrayBuffer),
      ContentType: file.type || 'application/octet-stream',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );

  return jsonResponse({
    url: `${r2PublicUrl}/${filename}`,
    filename,
    size: file.size,
    type: file.type || 'application/octet-stream',
  });
};

const handleDelete = async (payload: unknown) => {
  const filename = typeof payload === 'object' && payload !== null ? String((payload as { filename?: string }).filename || '') : '';

  if (!filename) {
    return jsonResponse({ error: 'Informe o filename do arquivo que será removido.' }, 400);
  }

  ensureR2Config();

  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: r2BucketName,
      Key: filename,
    })
  );

  return jsonResponse({ success: true });
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método não permitido.' }, 405);
  }

  try {
    const auth = await ensureAuthorizedAdmin(req);

    if ('error' in auth) {
      return jsonResponse({ error: auth.error }, auth.status);
    }

    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const payload = await req.json();
      const action = typeof payload === 'object' && payload !== null ? String((payload as { action?: string }).action || '') : '';

      if (action === 'delete') {
        return await handleDelete(payload);
      }

      return jsonResponse({ error: 'Ação inválida para payload JSON.' }, 400);
    }

    if (contentType.includes('multipart/form-data')) {
      return await handleUpload(req);
    }

    return jsonResponse({ error: 'Tipo de conteúdo não suportado.' }, 415);
  } catch (error) {
    console.error('[r2-media] erro inesperado', error);
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : 'Falha inesperada ao processar o arquivo.',
      },
      500
    );
  }
});
