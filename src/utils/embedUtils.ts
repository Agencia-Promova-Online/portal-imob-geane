const cleanInput = (text: string): string => text.replace(/\n/g, '').trim();

const extractIframeSrc = (text: string): string => {
  const match = text.match(/src=["']([^"']+)["']/i);
  return match?.[1]?.trim() || '';
};

const normalizeYouTubePathToEmbed = (url: URL): string => {
  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname;

  if (host === 'youtu.be') {
    const videoId = path.replace(/^\/+/, '').split('/')[0];
    return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    if (path.startsWith('/embed/')) {
      return `https://www.youtube.com${path}${url.search}`;
    }

    if (path === '/watch') {
      const videoId = url.searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
    }

    if (path.startsWith('/shorts/')) {
      const videoId = path.split('/')[2];
      return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
    }
  }

  return '';
};

// Função para extrair/normalizar URL do YouTube para formato embed
export const extractYouTubeUrl = (input: string): string => {
  const cleanCode = cleanInput(input);
  if (!cleanCode) return '';

  const candidate = extractIframeSrc(cleanCode) || cleanCode;

  try {
    const url = new URL(candidate);
    return normalizeYouTubePathToEmbed(url);
  } catch {
    return '';
  }
};

// Função para extrair URL do Google Maps de código embed
export const extractGoogleMapsUrl = (input: string): string => {
  const cleanCode = cleanInput(input);
  if (!cleanCode) return '';

  const candidate = extractIframeSrc(cleanCode) || cleanCode;

  try {
    const url = new URL(candidate);
    const host = url.hostname.replace(/^www\./, '');
    const isGoogleMapsHost = host === 'google.com' || host.endsWith('.google.com') || host === 'maps.google.com';
    const isEmbedPath = url.pathname.includes('/maps/embed') || url.searchParams.get('output') === 'embed';

    return isGoogleMapsHost && isEmbedPath ? candidate : '';
  } catch {
    return '';
  }
};

export const hasEmbeddableYouTubeUrl = (input?: string | null): boolean => {
  return extractYouTubeUrl(input || '') !== '';
};

export const hasEmbeddableGoogleMapsUrl = (input?: string | null): boolean => {
  return extractGoogleMapsUrl(input || '') !== '';
};

// Função para detectar se é código embed ou URL
export const isEmbedCode = (text: string): boolean => {
  return text.includes('<iframe') && text.includes('</iframe>');
};
