import React from 'react';
import { Link } from 'react-router-dom';
import AOS from 'aos';
import {
  ArrowRight,
  Award,
  Eye,
  HeartHandshake,
  MapPin,
  Scale,
  Sparkles,
  Star,
  Target,
  Users
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import fotoGeanePaula from '../assets/foto-geane-paula.png';

const valores = [
  {
    titulo: 'Ética e transparência',
    descricao: 'Relações claras, honestas e pautadas na responsabilidade em cada negócio.',
    Icone: Scale
  },
  {
    titulo: 'Compromisso com o cliente',
    descricao: 'Escuta ativa e dedicação para transformar objetivos em realizações concretas.',
    Icone: HeartHandshake
  },
  {
    titulo: 'Experiência e credibilidade',
    descricao: 'Mais de 15 anos de história, conhecimento do mercado regional e segurança em cada transação.',
    Icone: Award
  },
  {
    titulo: 'Trabalho em equipe',
    descricao: 'União, respeito e colaboração para entregar soluções completas e eficientes.',
    Icone: Users
  },
  {
    titulo: 'Excelência contínua',
    descricao: 'Busca constante por melhoria nos processos, no atendimento e nos resultados.',
    Icone: Sparkles
  }
];

export function SobreNos() {
  const { theme } = useTheme();

  const googleReviewUrl = theme.contactInfo.googleReviewUrl?.trim();

  const primaryGradient = `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`;
  const heroGradient = `linear-gradient(135deg, ${theme.secondaryColor} 0%, ${theme.primaryColor} 100%)`;

  // Recalcula as animações do AOS ao entrar na página, senão os blocos
  // permanecem invisíveis até recarregar.
  React.useEffect(() => {
    AOS.refresh();
  }, []);

  React.useEffect(() => {
    document.title = `Sobre Nós - ${theme.siteName}`;

    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900">

      {/* Hero */}
      <section
        className="relative overflow-hidden text-white"
        style={{ paddingTop: '160px', paddingBottom: '96px', background: heroGradient }}
      >
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-5rem] right-[-6rem] h-96 w-96 rounded-full bg-black/10 blur-3xl" />

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-white/70" data-aos="fade-up">
            <Link to="/" className="transition-colors hover:text-white">Início</Link>
            <span className="text-white/40">/</span>
            <span className="text-white">Sobre Nós</span>
          </nav>

          <div className="mt-8 max-w-4xl" data-aos="fade-up" data-aos-delay={80}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
              <MapPin size={14} />
              Mais de 15 anos em Vilhena - RO
            </span>
            <h1 className="mt-6 text-4xl font-black leading-[1.05] sm:text-5xl lg:text-6xl">
              Imobiliária Geane Paula
            </h1>
            <p className="mt-4 max-w-2xl text-lg font-medium text-white/90 sm:text-xl lg:text-2xl">
              A melhor imobiliária de Vilhena - RO: confiança, proximidade com o cliente e resultados que transformam sonhos em conquistas reais.
            </p>
          </div>
        </div>
      </section>

      {/* Nossa História + Foto da CEO */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div data-aos="fade-right">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">Nossa história</div>
              <h2 className="mt-3 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
                Uma trajetória sólida construída em Vilhena - RO
              </h2>

              <div className="mt-6 space-y-5 text-base leading-8 text-gray-600">
                <p>
                  Com mais de 15 anos de atuação, a Imobiliária Geane Paula construiu uma trajetória sólida em
                  Vilhena - RO, transformando projetos, investimentos e sonhos de moradia em conquistas reais.
                  Ao longo de mais de uma década e meia no mercado imobiliário local, a empresa se consolidou
                  como referência em confiança, proximidade com o cliente e resultados consistentes.
                </p>
                <p>
                  Cada etapa da jornada — da busca pelo imóvel ideal à segurança jurídica e ao fechamento do
                  negócio — é acompanhada de perto por uma equipe preparada para entregar clareza, agilidade e
                  comprometimento em cada decisão.
                </p>
              </div>

              <div className="mt-9 grid gap-6 border-t border-gray-200 pt-8 sm:grid-cols-3">
                <div>
                  <div className="text-3xl font-black text-gray-950">+15</div>
                  <div className="mt-1 text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Anos de mercado</div>
                </div>
                <div>
                  <div className="text-3xl font-black text-gray-950">100%</div>
                  <div className="mt-1 text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Foco no cliente</div>
                </div>
                <div>
                  <div className="text-3xl font-black text-gray-950">Vilhena</div>
                  <div className="mt-1 text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Conhecimento local</div>
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[420px]" data-aos="fade-left">
              <div
                className="absolute -right-5 -top-5 hidden h-40 w-40 rounded-[36px] sm:block"
                style={{ background: primaryGradient, opacity: 0.16 }}
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[36px] border border-white/60 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.20)]">
                <img
                  src={fotoGeanePaula}
                  alt="Geane Paula, corretora CEO da Imobiliária Geane Paula"
                  className="aspect-[4/5] w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-x-4 bottom-4 rounded-[24px] border border-white/60 bg-white/85 px-5 py-4 backdrop-blur-md">
                  <div className="text-lg font-bold text-gray-950">Geane Paula</div>
                  <div className="mt-0.5 text-sm font-semibold" style={{ color: theme.primaryColor }}>
                    Corretora & CEO
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Foco, Visão e Valores */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center" data-aos="fade-up">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">Nossos princípios</div>
            <h2 className="mt-3 text-3xl font-bold text-gray-950 sm:text-4xl">Foco, Visão e Valores</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
              O que orienta cada decisão e cada negócio que conduzimos ao seu lado.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div
              className="rounded-[32px] border border-gray-200/80 bg-[#f8fafc] p-8 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-10"
              data-aos="fade-up"
            >
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{ background: primaryGradient }}
              >
                <Target className="h-7 w-7 text-white" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-950">Foco</h3>
              <p className="mt-3 text-base leading-8 text-gray-600">
                Oferecer um atendimento consultivo e personalizado, conectando pessoas às melhores oportunidades
                imobiliárias de Vilhena - RO com agilidade, transparência e segurança em todas as etapas da negociação.
              </p>
            </div>

            <div
              className="rounded-[32px] border border-gray-200/80 bg-[#f8fafc] p-8 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-10"
              data-aos="fade-up"
              data-aos-delay={100}
            >
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{ background: primaryGradient }}
              >
                <Eye className="h-7 w-7 text-white" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-950">Visão</h3>
              <p className="mt-3 text-base leading-8 text-gray-600">
                Ser continuamente reconhecida como a imobiliária mais confiável e admirada de Vilhena - RO,
                destacando-se pela excelência no atendimento, inovação nos processos e geração de negócios de
                alto valor para clientes e parceiros.
              </p>
            </div>
          </div>

          <div className="mt-16" data-aos="fade-up">
            <h3 className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">
              Nossos valores
            </h3>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {valores.map((valor, index) => {
              const Icone = valor.Icone;
              return (
                <div
                  key={valor.titulo}
                  className="group h-full rounded-[28px] border border-gray-200/80 bg-white p-7 shadow-[0_16px_50px_rgba(15,23,42,0.06)] transition-transform duration-300 hover:-translate-y-1"
                  data-aos="fade-up"
                  data-aos-delay={index * 70}
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${theme.primaryColor}14`, color: theme.primaryColor }}
                  >
                    <Icone className="h-6 w-6" />
                  </div>
                  <h4 className="mt-5 text-lg font-bold text-gray-950">{valor.titulo}</h4>
                  <p className="mt-2 text-sm leading-7 text-gray-600">{valor.descricao}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="container mx-auto">
          <div
            className="relative overflow-hidden rounded-[40px] px-8 py-14 text-center shadow-[0_30px_120px_rgba(15,23,42,0.18)] sm:px-16 sm:py-20"
            style={{ background: heroGradient }}
            data-aos="zoom-in"
          >
            <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute bottom-[-6rem] right-[-4rem] h-80 w-80 rounded-full bg-black/10 blur-3xl" />

            <div className="relative">
              <h2 className="mx-auto max-w-3xl text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
                Encontre o imóvel dos seus sonhos em Vilhena - RO
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
                Explore nosso portfólio completo e conte com uma equipe que acompanha você em cada etapa da negociação.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  to="/imoveis"
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-base font-semibold text-gray-950 shadow-[0_18px_40px_rgba(15,23,42,0.25)] transition-transform duration-300 hover:scale-[1.03]"
                >
                  Ver todos os imóveis
                  <ArrowRight size={18} />
                </Link>
                <Link
                  to="/contato"
                  className="inline-flex items-center justify-center gap-3 rounded-full border border-white/25 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/20"
                >
                  Falar com um corretor
                </Link>
              </div>

              {googleReviewUrl && (
                <div className="mt-6 flex justify-center">
                  <a
                    href={googleReviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/20"
                  >
                    <Star size={16} className="text-[#FBBC04]" fill="#FBBC04" />
                    Avaliar a Geane Paula no Google
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
