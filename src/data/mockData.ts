export interface Imovel {
  id: string;
  titulo: string;
  descricao: string;
  metros_quadrados: number;
  valor: number;
  quartos: number;
  banheiros: number;
  garagem: number;
  tipo: 'apartamento' | 'casa' | 'kitnet' | 'cobertura' | 'sobrado' | 'chacara' | 'fazenda' | 'terreno';
  bairro: string;
  cidade: string;
  estado: string;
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
    metros_quadrados: 85,
    valor: 450000,
    quartos: 2,
    banheiros: 2,
    garagem: 1,
    tipo: 'apartamento',
    bairro: 'Centro',
    cidade: 'São Paulo',
    estado: 'SP',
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
    metros_quadrados: 180,
    valor: 750000,
    quartos: 3,
    banheiros: 3,
    garagem: 2,
    tipo: 'casa',
    bairro: 'Alphaville',
    cidade: 'Barueri',
    estado: 'SP',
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
    metros_quadrados: 250,
    valor: 1200000,
    quartos: 4,
    banheiros: 4,
    garagem: 3,
    tipo: 'cobertura',
    bairro: 'Copacabana',
    cidade: 'Rio de Janeiro',
    estado: 'RJ',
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