import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Clock3,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Users
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { Filtros } from '../components/Filtros';
import { BlogCard } from '../components/blog/BlogCard';
import { SocialProofCarousel } from '../components/SocialProofCarousel';
import { useFilter } from '../hooks/useFilter';
import { useImoveis } from '../hooks/useImoveis';
import { useBlog } from '../hooks/useBlog';
import { useSocialProofs } from '../hooks/useSocialProofs';
import { useTheme } from '../contexts/ThemeContext';
import { useCountUp } from '../hooks/useCountUp';
import { useInView } from '../hooks/useInView';
import { useParallax } from '../hooks/useParallax';
import { Imovel } from '../data/mockData';
import { createUniqueSlug } from '../utils/slugUtils';
import sectionBannerImage from '../assets/1.png';
import centerKeyImage from '../assets/2.png';
import topicIconImage from '../assets/3.png';
import minhaCasaMinhaVidaImage from '../assets/Minha-Casa-Minha-Vida.webp';

const aiImage = (prompt: string, imageSize: string) =>
  `https://coreva-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=${imageSize}`;

const heroImage = aiImage(
  'ultra realistic premium real estate hero scene in Vilhena Rondonia Brazil, elegant contemporary house facade, happy family arriving, warm natural light, sophisticated architecture photography, cinematic, premium, highly detailed, realistic',
  'landscape_16_9'
);

const minhaCasaImage = aiImage(
  'realistic brazilian family receiving house keys in front of modern affordable home, professional real estate photography, welcoming light, authentic smiles, premium editorial style, highly detailed',
  'portrait_4_3'
);

const ctaImage = aiImage(
  'realistic premium couple visiting modern apartment with real estate advisor, emotional moment, professional architecture photography, elegant interior, soft natural lighting, high-end editorial style',
  'landscape_4_3'
);

const futureHomeTopics = [
  'Espacos otimizados para o dia a dia;',
  'Ambientes bem iluminados e arejados;',
  'Acabamentos modernos e de alta qualidade.'
];

function WhatsAppLogo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true">
      <rect x="3" y="3" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M16 8.2c-4.2 0-7.6 3.2-7.6 7.2 0 1.4.4 2.7 1.2 3.9l-.8 4 4.1-1.1c1.1.6 2.2.9 3.4.9 4.2 0 7.6-3.2 7.6-7.2s-3.4-7.7-7.9-7.7zm4.5 10.3c-.2.6-1.2 1.1-1.7 1.2-.5.1-1.1.2-3.5-.7-2.9-1.1-4.8-3.8-4.9-4-.1-.2-1.2-1.5-1.2-2.9 0-1.4.7-2 1-2.2.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.6.8 2 .9 2.1.1.2.1.4 0 .6-.1.2-.2.4-.4.5-.2.2-.3.3-.5.5-.2.2-.4.4-.2.7.2.3 1 1.6 2.2 2.5 1.5 1.1 2.7 1.4 3.1 1.5.3.1.5.1.7-.1.2-.2.9-.9 1.1-1.2.2-.3.5-.3.8-.2.3.1 1.9.9 2.2 1.1.3.1.5.2.6.4.1.1.1.8-.1 1.3z"
        fill="currentColor"
      />
    </svg>
  );
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
  }).format(price);

const propertyTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    apartamento: 'Apartamento',
    casa: 'Casa',
    kitnet: 'Kitnet',
    cobertura: 'Cobertura',
    sobrado: 'Sobrado',
    chacara: 'Chácara',
    fazenda: 'Fazenda',
    terreno: 'Terreno'
  };

  return labels[type] || type;
};

const getPropertyFeatures = (imovel: Imovel) => {
  const features = [
    imovel.campos_visiveis?.metros_quadrados ? `${imovel.metros_quadrados}${imovel.unidade_area || 'm²'}` : '',
    imovel.campos_visiveis?.quartos ? `${imovel.quartos} quartos` : '',
    imovel.campos_visiveis?.banheiros ? `${imovel.banheiros} banheiros` : '',
    imovel.campos_visiveis?.garagem ? `${imovel.garagem} vaga${imovel.garagem > 1 ? 's' : ''}` : ''
  ].filter(Boolean);

  return features.slice(0, 3);
};

function MetricCard({
  value,
  suffix = '',
  label,
  description,
  accent,
  delay = 0
}: {
  value: number;
  suffix?: string;
  label: string;
  description: string;
  accent: string;
  delay?: number;
}) {
  const { ref, isInView } = useInView<HTMLDivElement>();
  const animatedValue = useCountUp(value, { enabled: isInView });

  return (
    <div
      ref={ref}
      className="rounded-[28px] border border-gray-200/80 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] transition-transform duration-300 hover:-translate-y-1"
      data-aos="fade-up"
      data-aos-delay={delay}
    >
      <div className="mb-5 h-1.5 w-14 rounded-full" style={{ background: accent }} />
      <div className="text-4xl font-black tracking-tight text-gray-950">
        {animatedValue}
        {suffix}
      </div>
      <div className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-gray-500">{label}</div>
      <p className="mt-3 text-sm leading-6 text-gray-600">{description}</p>
    </div>
  );
}

function FeaturedPropertyCard({ imovel, themePrimary, themeSecondary, delay }: {
  imovel: Imovel;
  themePrimary: string;
  themeSecondary: string;
  delay: number;
}) {
  const imageUrl = imovel.capa || imovel.fotos[0]?.url || heroImage;
  const features = getPropertyFeatures(imovel);

  return (
    <article
      className="group overflow-hidden rounded-[32px] border border-gray-200/80 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.10)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_32px_100px_rgba(15,23,42,0.16)]"
      data-aos="fade-up"
      data-aos-delay={delay}
    >
      <div className="relative overflow-hidden">
        <img
          src={imageUrl}
          alt={imovel.titulo}
          className="h-72 w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
          <BadgeCheck size={14} />
          {propertyTypeLabel(imovel.tipo)}
        </div>
        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-2xl font-bold text-white">{imovel.titulo}</h3>
            <div className="mt-2 flex items-center gap-2 text-sm text-white/80">
              <MapPin size={16} />
              <span className="truncate">{imovel.bairro}, {imovel.cidade}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/12 px-4 py-3 text-right text-white backdrop-blur-md">
            <div className="text-xs uppercase tracking-[0.18em] text-white/70">Valor</div>
            <div className="mt-1 text-lg font-bold">{formatPrice(imovel.valor)}</div>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-6">
        <p className="line-clamp-2 text-sm leading-6 text-gray-600">{imovel.descricao}</p>

        <div className="flex flex-wrap gap-2">
          {features.map((feature) => (
            <span
              key={feature}
              className="rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700"
            >
              {feature}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 pt-5">
          <div className="text-sm text-gray-500">
            Atendimento com visão local em <span className="font-semibold text-gray-800">Vilhena - RO</span>
          </div>
          <Link
            to={`/imovel/${createUniqueSlug(imovel.titulo, imovel.id)}`}
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition-transform duration-300 hover:scale-[1.02]"
            style={{ background: `linear-gradient(135deg, ${themePrimary}, ${themeSecondary})` }}
          >
            Ver imóvel
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function Home() {
  const { theme } = useTheme();
  const { imoveis } = useImoveis();
  const { getRecentPosts } = useBlog();
  const { items: socialProofItems } = useSocialProofs();
  const { filters, filteredImoveis, updateFilter, clearFilters } = useFilter(imoveis);
  const ctaOffset = useParallax(0.06);

  const featuredImoveis = filteredImoveis.slice(0, 6);
  const recentBlogPosts = getRecentPosts(4);
  const logoUrl = theme.logoHorizontal || theme.logoQuadrada || theme.logo;

  const cityCount = useMemo(() => new Set(imoveis.map((item) => item.cidade)).size || 1, [imoveis]);
  const neighborhoodsCount = useMemo(() => new Set(imoveis.map((item) => `${item.cidade}-${item.bairro}`)).size || 1, [imoveis]);
  const imageCoverage = useMemo(() => {
    if (!imoveis.length) return 0;
    return Math.round((imoveis.filter((item) => (item.fotos?.length || 0) > 0).length / imoveis.length) * 100);
  }, [imoveis]);
  const highlightedTags = useMemo(
    () => Array.from(new Set(recentBlogPosts.flatMap((post) => post.tags || []))).slice(0, 4),
    [recentBlogPosts]
  );
  const heroSlides = useMemo(() => {
    const configuredSlides = theme.heroBanners
      .filter((banner) => banner.desktopUrl || banner.mobileUrl)
      .slice(0, 3);

    if (configuredSlides.length > 0) {
      return configuredSlides;
    }

    return [
      {
        id: 'default-hero-slide',
        desktopUrl: heroImage,
        mobileUrl: heroImage
      }
    ];
  }, [theme.heroBanners]);

  const localAddress = theme.contactInfo.address?.trim() || 'Vilhena - RO';
  const mapQuery = encodeURIComponent(localAddress.includes('Vilhena') ? localAddress : 'Vilhena RO imobiliária');
  const primaryGradient = `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`;
  const darkGradient = `linear-gradient(135deg, ${theme.secondaryColor}, ${theme.primaryColor})`;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900">
      <section className="relative overflow-hidden bg-[#0f172a] pt-15 sm:pt-10">
        <div className="relative w-full aspect-[4/5] sm:aspect-[16/9] lg:aspect-[16/6]">
          <Swiper
            modules={[Autoplay]}
            loop={heroSlides.length > 1}
            speed={900}
            autoplay={heroSlides.length > 1 ? { delay: 5200, disableOnInteraction: false } : false}
            className="h-full w-full"
          >
            {heroSlides.map((slide) => {
              const desktopSrc = slide.desktopUrl || slide.mobileUrl || heroImage;
              const mobileSrc = slide.mobileUrl || slide.desktopUrl || heroImage;

              return (
                <SwiperSlide key={slide.id}>
                  <div className="h-full w-full">
                    <picture>
                      <source media="(max-width: 767px)" srcSet={mobileSrc} />
                      <img
                        src={desktopSrc}
                        alt="Banner principal da imobiliária"
                        className="h-full w-full object-cover"
                        loading="eager"
                      />
                    </picture>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>
      </section>

      <section className="container mx-auto  px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8" style={{ backgroundColor: `${theme.secondaryColor}` }}>
        <div className="overflow-hidden bg-white/92 backdrop-blur-xl" data-aos="fade-up" data-aos-duration="900">
            <Filtros
              filters={filters}
              onFilterChange={updateFilter}
              onClearFilters={clearFilters}
              resultCount={filteredImoveis.length}
            />
         
        </div>
      </section>
      <section className="py-16 sm:py-20" style={{ backgroundColor: `${theme.secondaryColor}` }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center justify-center gap-4 text-center lg:flex-row lg:items-center lg:justify-center" data-aos="fade-up">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">Imóveis em destaque</div>
              <h2 className="mt-3 text-[60px] font-bold text-white">NOSSOS IMÓVEIS</h2>
            <p className="max-w-2xl text-[20px] leading-7 text-white">
             Navegue em nosso site e descubra o LAR perfeito para você!
            </p>
            </div>
            
          </div>

          <div className="grid gap-7 lg:grid-cols-2 xl:grid-cols-3">
            {featuredImoveis.map((imovel, index) => (
              <FeaturedPropertyCard
                key={imovel.id}
                imovel={imovel}
                themePrimary={theme.primaryColor}
                themeSecondary={theme.secondaryColor}
                delay={index * 80}
              />
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-[30px] border border-gray-200/80 bg-white px-6 py-5 shadow-[0_20px_60px_rgba(15,23,42,0.07)]" data-aos="fade-up">
            <div>
              <div className="text-sm font-semibold text-gray-950">Mais de {featuredImoveis.length} imóveis cadastrados...</div>
              <div className="mt-1 text-[40px] text-[#002690] font-bold">MAIS DE 10 ANOS REALIZANDO SONHOS</div>
            </div>
            <Link
              to="/imoveis"
              className="inline-flex items-center justify-center gap-3 rounded-full px-6 py-3 text-sm font-semibold text-white transition-transform duration-300 hover:scale-[1.02]"
              style={{ background: primaryGradient }}
            >
              Ver todos os imóveis
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="bg-white">
        <img
          src={sectionBannerImage}
          alt="Banner institucional"
          className="block h-auto w-full"
          loading="lazy"
        />
      </section>

      <section className="w-full bg-[#ff202a]">
        <div className="mx-auto flex w-full max-w-none flex-col items-center justify-center gap-3 px-4 py-5 text-center text-white sm:flex-row sm:gap-6 sm:py-6">
          <span className="text-sm font-black uppercase tracking-[0.24em] sm:text-base">Conforto</span>
          <span className="hidden text-white/70 sm:inline">|</span>
          <span className="text-sm font-black uppercase tracking-[0.24em] sm:text-base">Economia</span>
          <span className="hidden text-white/70 sm:inline">|</span>
          <span className="text-sm font-black uppercase tracking-[0.24em] sm:text-base">Sofisticacao</span>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl text-center" data-aos="fade-up">
            <h2 className="text-3xl font-black uppercase tracking-tight text-[#101019] sm:text-5xl">
              Conheca a sua futura casa
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
              Cada imovel e pensado para oferecer conforto, sofisticacao e funcionalidade.
            </p>
          </div>

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.9fr_0.85fr_1fr]">
            <div className="flex justify-center lg:justify-end" data-aos="fade-right">
              <div className="flex h-[320px] w-[190px] items-center justify-center rounded-[28px] shadow-[0_20px_60px_rgba(47,58,158,0.25)] sm:h-[360px] sm:w-[210px]" style={{ backgroundColor: `${theme.secondaryColor}` }}>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ff202a] shadow-[0_14px_30px_rgba(255,32,42,0.35)]">
                  <div className="ml-1 h-0 w-0 border-b-[9px] border-l-[14px] border-t-[9px] border-b-transparent border-l-white border-t-transparent" />
                </div>
              </div>
            </div>

            <div className="flex justify-center" data-aos="zoom-in">
              <img
                src={centerKeyImage}
                alt="Chave do imovel"
                className="h-auto w-full max-w-[320px] object-contain sm:max-w-[360px]"
                loading="lazy"
              />
            </div>

            <div className="max-w-xl" data-aos="fade-left">
              <div className="space-y-5">
                {futureHomeTopics.map((topic) => (
                  <div key={topic} className="flex items-start gap-3">
                    <img
                      src={topicIconImage}
                      alt=""
                      aria-hidden="true"
                      className="mt-0.5 h-6 w-6 object-contain sm:h-7 sm:w-7"
                    />
                    <p className="text-sm font-semibold leading-6 text-[#1b1b26] sm:text-base">
                      {topic}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-center lg:justify-start">
                <button
                  type="button"
                  className="rounded-full px-7 py-3 text-sm font-bold text-white shadow-[0_16px_40px_rgba(33,71,168,0.24)] transition hover:scale-[1.02] hover:bg-[#18398d] sm:px-9 sm:text-base" style={{ backgroundColor: `${theme.secondaryColor}` }}
                >
                  Fazer uma visita pessoalmente!
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-[#f4f4f4]">
        <div className="relative">
          <div className="relative bg-[#0b38a6]">
            <div className="absolute inset-y-0 right-0 hidden w-[42%] bg-[#f4f4f4] [clip-path:polygon(10%_0,100%_0,100%_100%,0_100%)] lg:block" />
            <div className="relative mx-auto flex max-w-[1220px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-2">
              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                <img
                  src={minhaCasaMinhaVidaImage}
                  alt="Minha Casa Minha Vida"
                  className="h-auto w-full max-w-[140px] object-contain sm:max-w-[154px]"
                  loading="lazy"
                />
                <div className="text-white">
                  <div className="text-[1.9rem] font-black leading-[0.95] sm:text-[2.4rem] lg:text-[3.15rem]">
                    Utilize seu FGTS e
                  </div>
                  <div className="mt-1 text-[1.9rem] font-black leading-[0.95] sm:text-[2.4rem] lg:text-[3.15rem]">
                    como entrada
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-center lg:min-w-[320px] lg:justify-start">
                <div className="flex items-center gap-4 rounded-[18px] bg-white px-5 py-4 shadow-[0_18px_36px_rgba(3,22,71,0.16)]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-[#0b38a6] text-[#0b38a6]">
                    <WhatsAppLogo />
                  </div>
                  <div className="leading-tight text-[#0b38a6]">
                    <div className="text-[0.72rem] font-bold uppercase tracking-[0.08em]">Simular com especialista:</div>
                    <div className="text-[1.2rem] font-black sm:text-[1.45rem]">Atendimento</div>
                    <div className="text-[1.2rem] font-black sm:text-[1.45rem]">via WhatsApp</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[1220px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr]">
              <div className="text-center lg:pl-6 lg:text-left" data-aos="fade-right">
                <div className="text-[2rem] font-black leading-[0.95] text-[#101019] sm:text-[2.9rem] lg:text-[3.4rem]">
                  Realizando seu
                </div>
                <div className="mt-1 text-[3.4rem] font-black uppercase leading-[0.88] text-[#101019] sm:text-[5.3rem] lg:text-[6.25rem]">
                  Sonho
                </div>
                <div className="mt-1 text-[1.5rem] font-black uppercase leading-[0.95] text-[#101019] sm:text-[2.9rem] lg:text-[3.45rem]">
                  com facilidade
                </div>
              </div>

              <div className="relative flex justify-center lg:justify-end" data-aos="fade-left">
                <div className="pointer-events-none absolute left-[10%] top-[8%] rotate-[-16deg] sm:left-[14%] lg:left-[0%] lg:top-[18%]">
                  <div className="relative h-[170px] w-[140px] bg-[linear-gradient(180deg,#f6e6b2,#d1b56c)] shadow-[0_18px_45px_rgba(147,111,28,0.24)] [clip-path:polygon(50%_0,100%_34%,88%_34%,88%_100%,12%_100%,12%_34%,0_34%)] sm:h-[220px] sm:w-[180px] lg:h-[250px] lg:w-[205px]">
                    <div className="absolute left-1/2 top-[54%] grid -translate-x-1/2 -translate-y-1/2 grid-cols-2 gap-2 sm:gap-3">
                      <span className="h-8 w-8 bg-white/92 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
                      <span className="h-8 w-8 bg-white/92 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
                      <span className="h-8 w-8 bg-white/92 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
                      <span className="h-8 w-8 bg-white/92 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
                    </div>
                  </div>
                </div>

                <img
                  src={centerKeyImage}
                  alt="Chave do imovel"
                  className="relative z-10 h-auto w-[500px] max-w-[460px] object-contain sm:max-w-[460px] lg:max-w-[700px]"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

 {socialProofItems.length > 0 && <SocialProofCarousel items={socialProofItems} />}

<section className="w-full bg-[#ff202a]">
        <div className="mx-auto flex w-full max-w-none flex-col items-center justify-center gap-3 px-4 py-5 text-center text-white sm:flex-row sm:gap-6 sm:py-6">
          <span className="text-[3.4rem] font-bold uppercase sm:text-[3.4rem]">CLIENTES QUE CONFIAM NO NOSSO TRABALHO</span>
        </div>
      </section>


     

      

      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[34px] border border-gray-200/80 bg-white p-6 shadow-[0_24px_90px_rgba(15,23,42,0.08)] sm:p-8" data-aos="fade-right">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">Mapa e contato</div>
              <h2 className="mt-3 text-3xl font-bold text-gray-950 sm:text-4xl">Somos a sua imóbiliaria em Vilhena - RO</h2>
              <p className="mt-4 text-sm leading-7 text-gray-600">
                A Home passa confiança quando deixa claro que existe estrutura física, contato visível e presença real na região.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[26px] border border-gray-200 bg-gray-50 p-5">
                  <div className="flex items-center gap-3 text-sm font-semibold text-gray-950">
                    <Phone size={18} style={{ color: theme.primaryColor }} />
                    Telefone
                  </div>
                  <div className="mt-3 text-base text-gray-700">{theme.contactInfo.phone}</div>
                </div>
                <div className="rounded-[26px] border border-gray-200 bg-gray-50 p-5">
                  <div className="flex items-center gap-3 text-sm font-semibold text-gray-950">
                    <Mail size={18} style={{ color: theme.primaryColor }} />
                    E-mail
                  </div>
                  <div className="mt-3 text-base text-gray-700 break-all">{theme.contactInfo.email}</div>
                </div>
                <div className="rounded-[26px] border border-gray-200 bg-gray-50 p-5">
                  <div className="flex items-center gap-3 text-sm font-semibold text-gray-950">
                    <MapPin size={18} style={{ color: theme.primaryColor }} />
                    Endereço
                  </div>
                  <div className="mt-3 text-base text-gray-700">{localAddress}</div>
                </div>
                <div className="rounded-[26px] border border-gray-200 bg-gray-50 p-5">
                  <div className="flex items-center gap-3 text-sm font-semibold text-gray-950">
                    <Clock3 size={18} style={{ color: theme.primaryColor }} />
                    Cobertura
                  </div>
                  <div className="mt-3 text-base text-gray-700">{neighborhoodsCount}+ bairros com oportunidades mapeadas</div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-[34px] border border-gray-200/80 bg-white shadow-[0_24px_90px_rgba(15,23,42,0.08)]" data-aos="fade-left">
              <iframe
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                title="Mapa da imobiliária em Vilhena - RO"
                className="h-[460px] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {recentBlogPosts.length > 0 && (
        <section className="py-16 sm:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between" data-aos="fade-up">
              <div>
                <div className="text-[60px] text-[#002a98] font-bold uppercase">Blog</div>
                <h2 className="mt-3 text-3xl font-bold text-gray-950 sm:text-4xl">Tire suas dúvidas do mercado imóbiliario, sobre:</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {highlightedTags.map((tag) => (
                  <span key={tag} className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-700">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-4">
              {recentBlogPosts.map((post, index) => (
                <div
                  key={post.id}
                  className="rounded-[30px] border border-gray-200/80 bg-white p-2 shadow-[0_18px_60px_rgba(15,23,42,0.08)] transition-transform duration-300 hover:-translate-y-1"
                  data-aos="fade-up"
                  data-aos-delay={index * 70}
                >
                  <BlogCard post={post} showExcerpt={false} />
                </div>
              ))}
            </div>

            <div className="mt-10 flex justify-center" data-aos="fade-up">
              <Link
                to="/blog"
                className="inline-flex items-center gap-3 rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-900 shadow-[0_12px_36px_rgba(15,23,42,0.08)] transition-transform duration-300 hover:scale-[1.02]"
              >
                <BookOpen size={18} />
                Ver todos os artigos
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[40px] border border-gray-200/80 bg-[#111827] shadow-[0_30px_120px_rgba(15,23,42,0.18)]">
            <div
              className="absolute inset-y-0 right-0 hidden w-1/2 lg:block"
              style={{
                transform: `translateY(${ctaOffset * 0.2}px) scale(1.04)`,
              }}
            >
              <img src={ctaImage} alt="Casal visitando imóvel com corretor" className="h-full w-full object-cover opacity-75" loading="lazy" />
            </div>
            <div className="absolute inset-0" style={{ backgroundColor: `${theme.secondaryColor}` }} />
            <div className="relative z-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="p-8 sm:p-12 lg:p-16" data-aos="fade-up">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
                  <Star size={14} />
                  NOSSA EQUIPE
                </div>
                {logoUrl && (
                  <img src={logoUrl} alt={theme.siteName} className="mt-6 h-12 w-auto object-contain" />
                )}
                <h2 className="mt-8 max-w-3xl text-4xl font-black leading-tight text-white sm:text-5xl">
                  Seu próximo imóvel está mais perto do que você imagina.
                </h2>
                <p className="mt-5 max-w-2xl text-base leading-8 text-white sm:text-lg">
                  Estamos prontos para te ajudar!
                </p>

                <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                  <Link
                    to="/contato"
                    className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-base font-semibold text-gray-950 transition-transform duration-300 hover:scale-[1.02]"
                  >
                    Falar com um corretor
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    to="/imoveis"
                    className="inline-flex items-center justify-center gap-3 rounded-full border border-white/16 bg-white/10 px-7 py-4 text-base font-semibold text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/16"
                  >
                    Ver imóveis
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>

              <div className="relative hidden lg:block" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
