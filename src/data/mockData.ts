export interface Imovel {
  id: string;
  titulo: string;
  descricao: string;
  descricao_detalhada?: string;
  metros_quadrados: number;
  unidade_area: 'm²' | 'ha';
  valor: number;
  valor_venda_na?: boolean;
  valor_aluguel?: number | null;
  valor_aluguel_na?: boolean;
  quartos: number;
  banheiros: number;
  garagem: number;
  tipo: 'apartamento' | 'casa' | 'kitnet' | 'cobertura' | 'sobrado' | 'chacara' | 'fazenda' | 'terreno';
  bairro: string;
  cidade: string;
  estado: string;
  cep?: string;
  endereco_completo?: string;
  ano_construcao?: number;
  condicao?: 'novo' | 'seminovo' | 'usado' | 'reformado' | 'na_planta';
  mobiliado?: boolean;
  aceita_financiamento?: boolean;
  aceita_fgts?: boolean;
  iptu?: number | null;
  iptu_na?: boolean;
  condominio?: number | null;
  condominio_na?: boolean;
  caracteristicas?: string[];
  comodidades?: string[];
  area_privativa?: number;
  area_total?: number;
  suites?: number;
  vagas_cobertas?: number;
  vagas_descobertas?: number;
  andar?: number;
  total_andares?: number;
  elevador?: boolean;
  portaria_24h?: boolean;
  piscina?: boolean;
  academia?: boolean;
  salao_festas?: boolean;
  playground?: boolean;
  quadra_esportiva?: boolean;
  jardim?: boolean;
  churrasqueira?: boolean;
  area_servico?: boolean;
  despensa?: boolean;
  escritorio?: boolean;
  varanda?: boolean;
  sacada?: boolean;
  terraço?: boolean;
  vista_mar?: boolean;
  vista_cidade?: boolean;
  vista_parque?: boolean;
  orientacao_solar?: 'norte' | 'sul' | 'leste' | 'oeste' | 'nordeste' | 'noroeste' | 'sudeste' | 'sudoeste';
  fotos: Array<{
    id: string;
    name: string;
    url: string;
    size: number;
    type: string;
  }>;
  capa: string;
  coverImageId: string;
  link_localizacao: string;
  link_video: string;
  campos_visiveis: {
    quartos: boolean;
    banheiros: boolean;
    garagem: boolean;
    metros_quadrados: boolean;
  };
  campos_customizados: {
    [key: string]: string;
  };
}

export const imoveis: Imovel[] = [
  {
    id: '1',
    titulo: 'Apartamento Moderno no Centro',
    descricao: 'Belíssimo apartamento com acabamento de primeira, localizado no coração da cidade. Possui vista panorâmica, varanda gourmet e proximidade a todos os serviços essenciais.',
    descricao_detalhada: 'Este magnífico apartamento de 85m² oferece o melhor da vida urbana no coração de São Paulo. Com 2 quartos amplos, sendo 1 suíte, 2 banheiros completos e 1 vaga de garagem coberta. O imóvel conta com acabamentos de primeira qualidade, piso porcelanato, cozinha planejada com bancada em granito, varanda gourmet com churrasqueira elétrica e vista panorâmica da cidade. Localizado no 12º andar de edifício com portaria 24h, elevador, salão de festas e área de lazer completa. Aceita financiamento bancário e FGTS.',
    metros_quadrados: 85,
    unidade_area: 'm²',
    valor: 450000,
    quartos: 2,
    banheiros: 2,
    garagem: 1,
    tipo: 'apartamento',
    bairro: 'Centro',
    cidade: 'São Paulo',
    estado: 'SP',
    cep: '01310-100',
    endereco_completo: 'Rua Augusta, 1234 - Centro, São Paulo - SP',
    ano_construcao: 2018,
    condicao: 'seminovo',
    mobiliado: false,
    aceita_financiamento: true,
    aceita_fgts: true,
    iptu: 280,
    condominio: 450,
    caracteristicas: ['Piso porcelanato', 'Cozinha planejada', 'Bancada em granito', 'Varanda gourmet', 'Vista panorâmica'],
    comodidades: ['Portaria 24h', 'Elevador', 'Salão de festas', 'Área de lazer'],
    area_privativa: 85,
    area_total: 85,
    suites: 1,
    vagas_cobertas: 1,
    vagas_descobertas: 0,
    andar: 12,
    total_andares: 20,
    elevador: true,
    portaria_24h: true,
    piscina: false,
    academia: false,
    salao_festas: true,
    playground: false,
    quadra_esportiva: false,
    jardim: false,
    churrasqueira: true,
    area_servico: true,
    despensa: false,
    escritorio: false,
    varanda: true,
    sacada: false,
    terraço: false,
    vista_mar: false,
    vista_cidade: true,
    vista_parque: false,
    orientacao_solar: 'norte',
    fotos: [
      {
        id: '1-1',
        name: 'sala-principal.jpg',
        url: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 245760,
        type: 'image/jpeg'
      },
      {
        id: '1-2',
        name: 'cozinha.jpg',
        url: 'https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 198432,
        type: 'image/jpeg'
      },
      {
        id: '1-3',
        name: 'quarto.jpg',
        url: 'https://images.pexels.com/photos/2079246/pexels-photo-2079246.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 223104,
        type: 'image/jpeg'
      },
      {
        id: '1-4',
        name: 'banheiro.jpg',
        url: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 187392,
        type: 'image/jpeg'
      }
    ],
    capa: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
    coverImageId: '1-1',
    link_localizacao: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.1975!2d-46.633308!3d-23.550520!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDMzJzAxLjkiUyA0NsKwMzgnMDcuOSJX!5e0!3m2!1sen!2sbr!4v1647345234567!5m2!1sen!2sbr',
    link_video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    campos_visiveis: {
      quartos: true,
      banheiros: true,
      garagem: true,
      metros_quadrados: true
    },
    campos_customizados: {}
  },
  {
    id: '2',
    titulo: 'Casa Térrea em Condomínio Fechado',
    descricao: 'Casa espaçosa em condomínio de alto padrão, com área de lazer completa, piscina, churrasqueira e jardim. Perfeita para famílias que buscam tranquilidade e segurança.',
    descricao_detalhada: 'Magnífica casa térrea de 180m² em condomínio fechado de alto padrão em Alphaville. A propriedade conta com 3 quartos amplos, sendo 1 suíte master com closet, 3 banheiros completos, sala de estar e jantar integradas, cozinha gourmet com ilha central, área de serviço e despensa. O quintal de 200m² possui piscina, churrasqueira, jardim paisagístico e área gourmet coberta. Garagem para 2 carros cobertos. O condomínio oferece segurança 24h, portaria, área de lazer com piscina, quadra de tênis, playground e salão de festas.',
    metros_quadrados: 180,
    unidade_area: 'm²',
    valor: 750000,
    quartos: 3,
    banheiros: 3,
    garagem: 2,
    tipo: 'casa',
    bairro: 'Alphaville',
    cidade: 'Barueri',
    estado: 'SP',
    cep: '06454-000',
    endereco_completo: 'Alameda das Flores, 567 - Alphaville, Barueri - SP',
    ano_construcao: 2015,
    condicao: 'usado',
    mobiliado: false,
    aceita_financiamento: true,
    aceita_fgts: true,
    iptu: 420,
    condominio: 680,
    caracteristicas: ['Cozinha gourmet', 'Ilha central', 'Closet', 'Jardim paisagístico', 'Área gourmet coberta'],
    comodidades: ['Segurança 24h', 'Portaria', 'Piscina condomínio', 'Quadra de tênis', 'Playground', 'Salão de festas'],
    area_privativa: 180,
    area_total: 380,
    suites: 1,
    vagas_cobertas: 2,
    vagas_descobertas: 0,
    andar: 0,
    total_andares: 1,
    elevador: false,
    portaria_24h: true,
    piscina: true,
    academia: false,
    salao_festas: true,
    playground: true,
    quadra_esportiva: true,
    jardim: true,
    churrasqueira: true,
    area_servico: true,
    despensa: true,
    escritorio: false,
    varanda: false,
    sacada: false,
    terraço: false,
    vista_mar: false,
    vista_cidade: false,
    vista_parque: true,
    orientacao_solar: 'leste',
    fotos: [
      {
        id: '2-1',
        name: 'fachada.jpg',
        url: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 312576,
        type: 'image/jpeg'
      },
      {
        id: '2-2',
        name: 'sala-estar.jpg',
        url: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 267264,
        type: 'image/jpeg'
      },
      {
        id: '2-3',
        name: 'area-externa.jpg',
        url: 'https://images.pexels.com/photos/1454804/pexels-photo-1454804.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 298752,
        type: 'image/jpeg'
      },
      {
        id: '2-4',
        name: 'cozinha-gourmet.jpg',
        url: 'https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 234816,
        type: 'image/jpeg'
      }
    ],
    capa: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
    coverImageId: '2-1',
    link_localizacao: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3660.1975!2d-46.876308!3d-23.510520!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDMwJzM3LjkiUyA0NsKwNTInMzQuOSJX!5e0!3m2!1sen!2sbr!4v1647345234567!5m2!1sen!2sbr',
    link_video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    campos_visiveis: {
      quartos: true,
      banheiros: true,
      garagem: true,
      metros_quadrados: true
    },
    campos_customizados: {}
  },
  {
    id: '3',
    titulo: 'Kitnet Completa para Estudantes',
    descricao: 'Kitnet mobiliada em excelente localização, próxima às principais universidades. Ideal para estudantes, com mobília completa e internet incluída.',
    metros_quadrados: 35,
    unidade_area: 'm²',
    valor: 180000,
    quartos: 1,
    banheiros: 1,
    garagem: 0,
    tipo: 'kitnet',
    bairro: 'Vila Madalena',
    cidade: 'São Paulo',
    estado: 'SP',
    fotos: [
      {
        id: '3-1',
        name: 'ambiente-integrado.jpg',
        url: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 189440,
        type: 'image/jpeg'
      },
      {
        id: '3-2',
        name: 'area-dormir.jpg',
        url: 'https://images.pexels.com/photos/2079246/pexels-photo-2079246.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 156672,
        type: 'image/jpeg'
      },
      {
        id: '3-3',
        name: 'cozinha-compacta.jpg',
        url: 'https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 167936,
        type: 'image/jpeg'
      }
    ],
    capa: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
    coverImageId: '3-1',
    link_localizacao: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.8975!2d-46.692308!3d-23.530520!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDMxJzQ5LjkiUyA0NsKwNDEnMzIuMyJX!5e0!3m2!1sen!2sbr!4v1647345234567!5m2!1sen!2sbr',
    link_video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    campos_visiveis: {
      quartos: true,
      banheiros: true,
      garagem: false,
      metros_quadrados: true
    },
    campos_customizados: {}
  },
  {
    id: '4',
    titulo: 'Cobertura Duplex com Vista Mar',
    descricao: 'Magnífica cobertura duplex com vista espetacular para o mar. Possui terraço privativo, piscina, sauna e acabamento de luxo. Uma verdadeira obra de arte arquitetônica.',
    descricao_detalhada: 'Espetacular cobertura duplex de 250m² com vista deslumbrante para o mar de Copacabana. No primeiro pavimento: ampla sala de estar e jantar com pé-direito duplo, cozinha gourmet com ilha central, lavabo social, suíte master com closet e hidromassagem. No segundo pavimento: 3 suítes adicionais, escritório, sala íntima e acesso ao terraço privativo de 150m² com piscina infinity, sauna seca, churrasqueira gourmet e solarium. Acabamentos de luxo incluem mármore Carrara, madeira de lei, automação residencial e ar-condicionado central. Edifício com concierge, valet parking e área de lazer completa.',
    metros_quadrados: 250,
    unidade_area: 'm²',
    valor: 1200000,
    quartos: 4,
    banheiros: 4,
    garagem: 3,
    tipo: 'cobertura',
    bairro: 'Copacabana',
    cidade: 'Rio de Janeiro',
    estado: 'RJ',
    cep: '22070-900',
    endereco_completo: 'Avenida Atlântica, 2000 - Copacabana, Rio de Janeiro - RJ',
    ano_construcao: 2020,
    condicao: 'novo',
    mobiliado: true,
    aceita_financiamento: false,
    aceita_fgts: false,
    iptu: 850,
    condominio: 1200,
    caracteristicas: ['Pé-direito duplo', 'Mármore Carrara', 'Madeira de lei', 'Automação residencial', 'Ar-condicionado central', 'Hidromassagem'],
    comodidades: ['Concierge', 'Valet parking', 'Piscina infinity', 'Sauna seca', 'Solarium'],
    area_privativa: 250,
    area_total: 400,
    suites: 4,
    vagas_cobertas: 3,
    vagas_descobertas: 0,
    andar: 25,
    total_andares: 25,
    elevador: true,
    portaria_24h: true,
    piscina: true,
    academia: true,
    salao_festas: true,
    playground: false,
    quadra_esportiva: false,
    jardim: false,
    churrasqueira: true,
    area_servico: true,
    despensa: true,
    escritorio: true,
    varanda: false,
    sacada: false,
    terraço: true,
    vista_mar: true,
    vista_cidade: true,
    vista_parque: false,
    orientacao_solar: 'leste',
    fotos: [
      {
        id: '4-1',
        name: 'vista-mar.jpg',
        url: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 345088,
        type: 'image/jpeg'
      },
      {
        id: '4-2',
        name: 'sala-luxo.jpg',
        url: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 278528,
        type: 'image/jpeg'
      },
      {
        id: '4-3',
        name: 'cozinha-gourmet.jpg',
        url: 'https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 256000,
        type: 'image/jpeg'
      },
      {
        id: '4-4',
        name: 'terraco.jpg',
        url: 'https://images.pexels.com/photos/1454804/pexels-photo-1454804.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 312320,
        type: 'image/jpeg'
      }
    ],
    capa: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
    coverImageId: '4-1',
    link_localizacao: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3675.1975!2d-43.178308!3d-22.970520!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjLCsDU4JzEzLjkiUyA0M8KwMTAnNDIuOSJX!5e0!3m2!1sen!2sbr!4v1647345234567!5m2!1sen!2sbr',
    link_video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    campos_visiveis: {
      quartos: true,
      banheiros: true,
      garagem: true,
      metros_quadrados: true
    },
    campos_customizados: {}
  },
  {
    id: '5',
    titulo: 'Sobrado Familiar em Bairro Residencial',
    descricao: 'Sobrado amplo e confortável em bairro residencial tranquilo. Possui quintal espaçoso, churrasqueira, área de serviço completa e excelente localização.',
    metros_quadrados: 200,
    unidade_area: 'm²',
    valor: 650000,
    quartos: 4,
    banheiros: 3,
    garagem: 2,
    tipo: 'sobrado',
    bairro: 'Vila Mariana',
    cidade: 'São Paulo',
    estado: 'SP',
    fotos: [
      {
        id: '5-1',
        name: 'fachada-sobrado.jpg',
        url: 'https://images.pexels.com/photos/1454804/pexels-photo-1454804.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 289792,
        type: 'image/jpeg'
      },
      {
        id: '5-2',
        name: 'quintal.jpg',
        url: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 267264,
        type: 'image/jpeg'
      },
      {
        id: '5-3',
        name: 'sala-jantar.jpg',
        url: 'https://images.pexels.com/photos/2079246/pexels-photo-2079246.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 234816,
        type: 'image/jpeg'
      }
    ],
    capa: 'https://images.pexels.com/photos/1454804/pexels-photo-1454804.jpeg?auto=compress&cs=tinysrgb&w=800',
    coverImageId: '5-1',
    link_localizacao: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.1975!2d-46.642308!3d-23.580520!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDM0JzQ5LjkiUyA0NsKwMzgnMzIuMyJX!5e0!3m2!1sen!2sbr!4v1647345234567!5m2!1sen!2sbr',
    link_video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    campos_visiveis: {
      quartos: true,
      banheiros: true,
      garagem: true,
      metros_quadrados: true
    },
    campos_customizados: {}
  },
  {
    id: '6',
    titulo: 'Apartamento de Alto Padrão',
    descricao: 'Apartamento sofisticado com design contemporâneo, localizado em edifício de alto padrão. Possui vista privilegiada, acabamentos de luxo e área de lazer completa.',
    metros_quadrados: 120,
    unidade_area: 'm²',
    valor: 890000,
    quartos: 3,
    banheiros: 2,
    garagem: 2,
    tipo: 'apartamento',
    bairro: 'Jardins',
    cidade: 'São Paulo',
    estado: 'SP',
    fotos: [
      {
        id: '6-1',
        name: 'living-integrado.jpg',
        url: 'https://images.pexels.com/photos/2079246/pexels-photo-2079246.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 298752,
        type: 'image/jpeg'
      },
      {
        id: '6-2',
        name: 'suite-master.jpg',
        url: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 245760,
        type: 'image/jpeg'
      },
      {
        id: '6-3',
        name: 'varanda-gourmet.jpg',
        url: 'https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg?auto=compress&cs=tinysrgb&w=800',
        size: 223104,
        type: 'image/jpeg'
      }
    ],
    capa: 'https://images.pexels.com/photos/2079246/pexels-photo-2079246.jpeg?auto=compress&cs=tinysrgb&w=800',
    coverImageId: '6-1',
    link_localizacao: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.5975!2d-46.663308!3d-23.555520!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDMzJzE5LjkiUyA0NsKwMzknNDcuOSJX!5e0!3m2!1sen!2sbr!4v1647345234567!5m2!1sen!2sbr',
    link_video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    campos_visiveis: {
      quartos: true,
      banheiros: true,
      garagem: true,
      metros_quadrados: true
    },
    campos_customizados: {}
  }
];
