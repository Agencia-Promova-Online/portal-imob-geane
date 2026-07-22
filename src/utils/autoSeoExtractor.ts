import { Imovel } from '../data/mockData';

// Palavras-chave para identificar características específicas
const KEYWORDS = {
  caracteristicas: {
    'piso porcelanato': ['porcelanato', 'piso porcelanato'],
    'cozinha planejada': ['cozinha planejada', 'cozinha gourmet'],
    'bancada granito': ['granito', 'bancada em granito', 'bancada de granito'],
    'varanda gourmet': ['varanda gourmet', 'área gourmet'],
    'vista panorâmica': ['vista panorâmica', 'vista deslumbrante'],
    'acabamento luxo': ['acabamento de luxo', 'acabamentos de primeira'],
    'pé-direito duplo': ['pé-direito duplo', 'pé direito duplo'],
    'mármore carrara': ['mármore carrara', 'mármore'],
    'madeira de lei': ['madeira de lei'],
    'automação residencial': ['automação', 'automação residencial'],
    'ar-condicionado central': ['ar-condicionado central', 'ar condicionado central'],
    'hidromassagem': ['hidromassagem', 'banheira hidromassagem'],
    'closet': ['closet'],
    'jardim paisagístico': ['jardim paisagístico', 'jardim'],
    'ilha central': ['ilha central', 'ilha na cozinha']
  },
  comodidades: {
    'portaria 24h': ['portaria 24h', 'portaria 24 horas', 'segurança 24h'],
    'elevador': ['elevador'],
    'salão de festas': ['salão de festas', 'salão festas'],
    'piscina': ['piscina'],
    'academia': ['academia', 'fitness'],
    'playground': ['playground', 'parquinho'],
    'quadra esportiva': ['quadra', 'quadra de tênis', 'quadra esportiva'],
    'churrasqueira': ['churrasqueira'],
    'concierge': ['concierge'],
    'valet parking': ['valet parking', 'valet'],
    'sauna': ['sauna'],
    'solarium': ['solarium']
  },
  condicao: {
    'novo': ['novo', 'novíssimo', 'zero km'],
    'seminovo': ['seminovo', 'semi-novo', 'pouco usado'],
    'reformado': ['reformado', 'recém reformado', 'totalmente reformado'],
    'na_planta': ['na planta', 'lançamento']
  },
  vistas: {
    'vista_mar': ['vista mar', 'vista para o mar', 'frente mar'],
    'vista_cidade': ['vista cidade', 'vista panorâmica', 'vista urbana'],
    'vista_parque': ['vista parque', 'vista verde', 'vista natureza']
  },
  orientacao: {
    'norte': ['face norte', 'orientação norte', 'voltado norte'],
    'sul': ['face sul', 'orientação sul', 'voltado sul'],
    'leste': ['face leste', 'orientação leste', 'nascente'],
    'oeste': ['face oeste', 'orientação oeste', 'poente']
  },
  areas: {
    'suites': ['suíte', 'suite', 'suítes'],
    'despensa': ['despensa'],
    'escritorio': ['escritório', 'home office'],
    'varanda': ['varanda'],
    'sacada': ['sacada'],
    'terraço': ['terraço', 'cobertura']
  },
  financiamento: {
    'aceita_financiamento': ['financiamento', 'aceita financiamento', 'financiável'],
    'aceita_fgts': ['fgts', 'aceita fgts']
  }
};

// Função para extrair números de uma string
function extractNumbers(text: string): number[] {
  const matches = text.match(/\d+/g);
  return matches ? matches.map(Number) : [];
}

// Função para extrair ano de construção
function extractAnoConstucao(descricao: string): number | undefined {
  const patterns = [
    /construído em (\d{4})/i,
    /ano (\d{4})/i,
    /de (\d{4})/i,
    /(\d{4})\s*construção/i
  ];
  
  for (const pattern of patterns) {
    const match = descricao.match(pattern);
    if (match) {
      const year = parseInt(match[1]);
      if (year >= 1950 && year <= new Date().getFullYear() + 2) {
        return year;
      }
    }
  }
  return undefined;
}

// Função para extrair valores monetários (IPTU, condomínio)
function extractValoresMonetarios(descricao: string): { iptu?: number; condominio?: number } {
  const result: { iptu?: number; condominio?: number } = {};
  
  // Padrões para IPTU
  const iptuPatterns = [
    /iptu[:\s]*r?\$?\s*(\d+(?:[.,]\d{3})*(?:[.,]\d{2})?)/i,
    /imposto[:\s]*r?\$?\s*(\d+(?:[.,]\d{3})*(?:[.,]\d{2})?)/i
  ];
  
  // Padrões para condomínio
  const condominioPatterns = [
    /condomínio[:\s]*r?\$?\s*(\d+(?:[.,]\d{3})*(?:[.,]\d{2})?)/i,
    /cond[:\s]*r?\$?\s*(\d+(?:[.,]\d{3})*(?:[.,]\d{2})?)/i
  ];
  
  for (const pattern of iptuPatterns) {
    const match = descricao.match(pattern);
    if (match) {
      result.iptu = parseFloat(match[1].replace(/[.,]/g, ''));
      break;
    }
  }
  
  for (const pattern of condominioPatterns) {
    const match = descricao.match(pattern);
    if (match) {
      result.condominio = parseFloat(match[1].replace(/[.,]/g, ''));
      break;
    }
  }
  
  return result;
}

// Função para extrair áreas específicas
function extractAreas(descricao: string): { area_privativa?: number; area_total?: number; suites?: number } {
  const result: { area_privativa?: number; area_total?: number; suites?: number } = {};
  
  // Área privativa
  const areaPrivativaMatch = descricao.match(/área privativa[:\s]*(\d+)\s*m²?/i);
  if (areaPrivativaMatch) {
    result.area_privativa = parseInt(areaPrivativaMatch[1]);
  }
  
  // Área total
  const areaTotalMatch = descricao.match(/área total[:\s]*(\d+)\s*m²?/i);
  if (areaTotalMatch) {
    result.area_total = parseInt(areaTotalMatch[1]);
  }
  
  // Suítes
  const suitesMatches = descricao.match(/(\d+)\s*suítes?/gi);
  if (suitesMatches) {
    const numbers = suitesMatches.map(match => parseInt(match.match(/\d+/)![0]));
    result.suites = Math.max(...numbers);
  }
  
  return result;
}

// Função para extrair informações de vagas
function extractVagas(descricao: string): { vagas_cobertas?: number; vagas_descobertas?: number } {
  const result: { vagas_cobertas?: number; vagas_descobertas?: number } = {};
  
  const vagasCobertas = descricao.match(/(\d+)\s*vagas?\s*cobertas?/i);
  if (vagasCobertas) {
    result.vagas_cobertas = parseInt(vagasCobertas[1]);
  }
  
  const vagasDescobertas = descricao.match(/(\d+)\s*vagas?\s*descobertas?/i);
  if (vagasDescobertas) {
    result.vagas_descobertas = parseInt(vagasDescobertas[1]);
  }
  
  return result;
}

// Função para extrair andar
function extractAndar(descricao: string): { andar?: number; total_andares?: number } {
  const result: { andar?: number; total_andares?: number } = {};
  
  const andarMatch = descricao.match(/(\d+)[°º]?\s*andar/i);
  if (andarMatch) {
    result.andar = parseInt(andarMatch[1]);
  }
  
  const totalAndaresMatch = descricao.match(/edifício\s*(?:de|com)?\s*(\d+)\s*andares?/i);
  if (totalAndaresMatch) {
    result.total_andares = parseInt(totalAndaresMatch[1]);
  }
  
  return result;
}

// Função principal para extrair informações automaticamente
export function extractAutoSeoInfo(imovel: Imovel): Partial<Imovel> {
  const descricao = (imovel.descricao + ' ' + (imovel.descricao_detalhada || '')).toLowerCase();
  const extracted: Partial<Imovel> = {};
  
  // Extrair características
  const caracteristicas: string[] = [];
  for (const [key, keywords] of Object.entries(KEYWORDS.caracteristicas)) {
    if (keywords.some(keyword => descricao.includes(keyword.toLowerCase()))) {
      caracteristicas.push(key);
    }
  }
  if (caracteristicas.length > 0) {
    extracted.caracteristicas = caracteristicas;
  }
  
  // Extrair comodidades
  const comodidades: string[] = [];
  for (const [key, keywords] of Object.entries(KEYWORDS.comodidades)) {
    if (keywords.some(keyword => descricao.includes(keyword.toLowerCase()))) {
      comodidades.push(key);
    }
  }
  if (comodidades.length > 0) {
    extracted.comodidades = comodidades;
  }
  
  // Extrair condição
  for (const [key, keywords] of Object.entries(KEYWORDS.condicao)) {
    if (keywords.some(keyword => descricao.includes(keyword.toLowerCase()))) {
      extracted.condicao = key as any;
      break;
    }
  }
  
  // Extrair vistas
  for (const [key, keywords] of Object.entries(KEYWORDS.vistas)) {
    if (keywords.some(keyword => descricao.includes(keyword.toLowerCase()))) {
      extracted[key as keyof Imovel] = true as any;
    }
  }
  
  // Extrair orientação solar
  for (const [key, keywords] of Object.entries(KEYWORDS.orientacao)) {
    if (keywords.some(keyword => descricao.includes(keyword.toLowerCase()))) {
      extracted.orientacao_solar = key as any;
      break;
    }
  }
  
  // Extrair áreas específicas
  for (const [key, keywords] of Object.entries(KEYWORDS.areas)) {
    if (keywords.some(keyword => descricao.includes(keyword.toLowerCase()))) {
      extracted[key as keyof Imovel] = true as any;
    }
  }
  
  // Extrair informações de financiamento
  for (const [key, keywords] of Object.entries(KEYWORDS.financiamento)) {
    if (keywords.some(keyword => descricao.includes(keyword.toLowerCase()))) {
      extracted[key as keyof Imovel] = true as any;
    }
  }
  
  // Extrair ano de construção
  const anoConstucao = extractAnoConstucao(descricao);
  if (anoConstucao) {
    extracted.ano_construcao = anoConstucao;
  }
  
  // Extrair valores monetários
  const valores = extractValoresMonetarios(descricao);
  Object.assign(extracted, valores);
  
  // Extrair áreas
  const areas = extractAreas(descricao);
  Object.assign(extracted, areas);
  
  // Extrair vagas
  const vagas = extractVagas(descricao);
  Object.assign(extracted, vagas);
  
  // Extrair andar
  const andarInfo = extractAndar(descricao);
  Object.assign(extracted, andarInfo);
  
  // Definir valores booleanos baseados em palavras-chave
  extracted.mobiliado = descricao.includes('mobiliado') || descricao.includes('mobília');
  extracted.elevador = descricao.includes('elevador');
  extracted.portaria_24h = descricao.includes('portaria 24h') || descricao.includes('segurança 24h');
  extracted.piscina = descricao.includes('piscina');
  extracted.academia = descricao.includes('academia') || descricao.includes('fitness');
  extracted.salao_festas = descricao.includes('salão de festas');
  extracted.playground = descricao.includes('playground');
  extracted.quadra_esportiva = descricao.includes('quadra');
  extracted.jardim = descricao.includes('jardim');
  extracted.churrasqueira = descricao.includes('churrasqueira');
  extracted.area_servico = descricao.includes('área de serviço');
  extracted.despensa = descricao.includes('despensa');
  extracted.escritorio = descricao.includes('escritório') || descricao.includes('home office');
  extracted.varanda = descricao.includes('varanda');
  extracted.sacada = descricao.includes('sacada');
  extracted.terraço = descricao.includes('terraço');
  
  return extracted;
}

// Função para gerar descrição SEO otimizada
export function generateSeoDescription(imovel: Imovel): string {
  const autoInfo = extractAutoSeoInfo(imovel);
  
  let description = `${imovel.tipo.charAt(0).toUpperCase() + imovel.tipo.slice(1)} `;
  
  // Adicionar área
  if (imovel.metros_quadrados) {
    description += `de ${imovel.metros_quadrados}${imovel.unidade_area || 'm²'} `;
  }
  
  // Adicionar quartos e banheiros
  if (imovel.quartos > 0) {
    description += `com ${imovel.quartos} quarto${imovel.quartos > 1 ? 's' : ''} `;
  }
  
  if (imovel.banheiros > 0) {
    description += `e ${imovel.banheiros} banheiro${imovel.banheiros > 1 ? 's' : ''} `;
  }
  
  // Adicionar localização
  description += `em ${imovel.bairro}, ${imovel.cidade}. `;
  
  // Adicionar características principais
  if (autoInfo.caracteristicas && autoInfo.caracteristicas.length > 0) {
    const principais = autoInfo.caracteristicas.slice(0, 3);
    description += `Características: ${principais.join(', ')}. `;
  }
  
  // Adicionar comodidades
  if (autoInfo.comodidades && autoInfo.comodidades.length > 0) {
    const principais = autoInfo.comodidades.slice(0, 3);
    description += `Comodidades: ${principais.join(', ')}. `;
  }
  
  // Adicionar preço
  const preco = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(imovel.valor);
  
  description += `Valor: ${preco}.`;
  
  return description.substring(0, 160); // Limite de 160 caracteres para meta description
}

// Função para gerar título SEO otimizado
export function generateSeoTitle(imovel: Imovel): string {
  const autoInfo = extractAutoSeoInfo(imovel);
  
  let title = `${imovel.tipo.charAt(0).toUpperCase() + imovel.tipo.slice(1)} `;
  
  // Adicionar área se disponível
  if (imovel.metros_quadrados) {
    title += `${imovel.metros_quadrados}${imovel.unidade_area || 'm²'} `;
  }
  
  // Adicionar quartos
  if (imovel.quartos > 0) {
    title += `${imovel.quartos}Q `;
  }
  
  // Adicionar característica principal
  if (autoInfo.vista_mar) {
    title += 'Vista Mar ';
  } else if (autoInfo.caracteristicas && autoInfo.caracteristicas.length > 0) {
    const principal = autoInfo.caracteristicas[0];
    title += `${principal.charAt(0).toUpperCase() + principal.slice(1)} `;
  }
  
  // Adicionar localização
  title += `- ${imovel.bairro}, ${imovel.cidade}`;
  
  return title.substring(0, 60); // Limite de 60 caracteres para title
}

// Função para gerar palavras-chave SEO
export function generateSeoKeywords(imovel: Imovel): string[] {
  const autoInfo = extractAutoSeoInfo(imovel);
  const keywords: string[] = [];
  
  // Palavras-chave básicas
  keywords.push(imovel.tipo);
  keywords.push(`${imovel.tipo} ${imovel.bairro}`);
  keywords.push(`${imovel.tipo} ${imovel.cidade}`);
  keywords.push(`imóvel ${imovel.bairro}`);
  
  // Adicionar características como palavras-chave
  if (autoInfo.caracteristicas) {
    keywords.push(...autoInfo.caracteristicas);
  }
  
  // Adicionar comodidades como palavras-chave
  if (autoInfo.comodidades) {
    keywords.push(...autoInfo.comodidades);
  }
  
  // Adicionar vistas
  if (autoInfo.vista_mar) keywords.push('vista mar');
  if (autoInfo.vista_cidade) keywords.push('vista cidade');
  if (autoInfo.vista_parque) keywords.push('vista parque');
  
  // Adicionar informações de área
  if (imovel.metros_quadrados) {
    keywords.push(`${imovel.metros_quadrados}${imovel.unidade_area || 'm²'}`);
  }
  
  // Adicionar quartos e banheiros
  if (imovel.quartos > 0) {
    keywords.push(`${imovel.quartos} quartos`);
  }
  
  if (imovel.banheiros > 0) {
    keywords.push(`${imovel.banheiros} banheiros`);
  }
  
  return [...new Set(keywords)]; // Remove duplicatas
}

// Função para aplicar extração automática a um imóvel
export function applyAutoSeoExtraction(imovel: Imovel): Imovel {
  const extracted = extractAutoSeoInfo(imovel);
  
  return {
    ...imovel,
    ...extracted,
    // Manter valores existentes se já estiverem preenchidos
    caracteristicas: imovel.caracteristicas || extracted.caracteristicas,
    comodidades: imovel.comodidades || extracted.comodidades,
    condicao: imovel.condicao || extracted.condicao,
    ano_construcao: imovel.ano_construcao || extracted.ano_construcao,
    iptu: imovel.iptu || extracted.iptu,
    condominio: imovel.condominio || extracted.condominio,
    area_privativa: imovel.area_privativa || extracted.area_privativa,
    area_total: imovel.area_total || extracted.area_total,
    suites: imovel.suites || extracted.suites,
    vagas_cobertas: imovel.vagas_cobertas || extracted.vagas_cobertas,
    vagas_descobertas: imovel.vagas_descobertas || extracted.vagas_descobertas,
    andar: imovel.andar || extracted.andar,
    total_andares: imovel.total_andares || extracted.total_andares,
    orientacao_solar: imovel.orientacao_solar || extracted.orientacao_solar
  };
}