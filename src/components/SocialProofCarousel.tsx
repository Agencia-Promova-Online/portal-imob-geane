import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Video as VideoIcon, Image as ImageIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { SocialProofItem } from '../hooks/useSocialProofs';

export function SocialProofCarousel({ items }: { items: SocialProofItem[] }) {
  const { theme } = useTheme();
  const [activePage, setActivePage] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [cardsPerView, setCardsPerView] = useState(3);

  const visibleItems = useMemo(() => items.filter(Boolean), [items]);

  useEffect(() => {
    const computeCards = () => {
      const width = window.innerWidth;
      const base = width >= 1024 ? 3 : width >= 640 ? 2 : 1;
      setCardsPerView(Math.min(3, Math.max(1, base)));
    };

    computeCards();
    window.addEventListener('resize', computeCards);
    return () => window.removeEventListener('resize', computeCards);
  }, []);

  const pages = useMemo(() => {
    const perView = Math.min(cardsPerView, visibleItems.length || 1);
    const result: SocialProofItem[][] = [];
    for (let i = 0; i < visibleItems.length; i += perView) {
      result.push(visibleItems.slice(i, i + perView));
    }
    return result;
  }, [cardsPerView, visibleItems]);

  useEffect(() => {
    if (activePage >= pages.length) setActivePage(0);
  }, [activePage, pages.length]);

  const effectiveCardsPerView = Math.min(cardsPerView, visibleItems.length || 1);
  const currentPage = pages[activePage] || [];
  const currentPageHasVideo = currentPage.some(item => item.mediaType === 'video');

  useEffect(() => {
    if (pages.length <= 1) return;
    if (isHovering) return;
    if (currentPageHasVideo) return;

    const id = window.setInterval(() => {
      setActivePage((prev) => (prev + 1) % pages.length);
    }, 6500);

    return () => window.clearInterval(id);
  }, [currentPageHasVideo, isHovering, pages.length]);

  if (!visibleItems.length) return null;

  const titleGradient = `linear-gradient(to right, ${theme.primaryColor}, ${theme.secondaryColor})`;

  const renderMedia = (item: SocialProofItem) => {
    if (item.mediaType === 'video') {
      return (
        <video
          src={item.url}
          className="w-full h-full object-cover"
          controls
          preload="metadata"
          playsInline
        />
      );
    }

    return (
      <img
        src={item.url}
        alt={item.description || 'Prova social'}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    );
  };

  const renderCard = (item: SocialProofItem) => (
    <div className="w-full max-w-md">
      <div className="rounded-3xl overflow-hidden shadow-xl border border-gray-200/60 bg-white">
        <div className="relative aspect-video bg-gray-100">
          {renderMedia(item)}
        </div>
        {item.description && (
          <div className="px-6 py-5 text-center bg-gradient-to-b from-white to-gray-50/80">
            <div className="text-lg sm:text-xl font-bold tracking-tight text-gray-900 leading-snug">
              {item.description}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section className="py-20 relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="backdrop-blur-xl bg-white/70 border border-gray-200/30 rounded-3xl p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900 text-white text-sm font-semibold">
                <Sparkles size={16} />
                <span>Provas Sociais</span>
              </div>
              <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-gray-900">
                Clientes que confiam
                <span className="block bg-clip-text text-transparent" style={{ backgroundImage: titleGradient }}>
                  no nosso trabalho
                </span>
              </h2>
              <p className="mt-3 text-gray-600 max-w-2xl">
                Registros reais de atendimentos e conquistas com nossos clientes.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 bg-white/70 border border-gray-200/40 shadow-lg">
              {visibleItems.some(i => i.mediaType === 'video') ? <VideoIcon size={18} className="text-gray-700" /> : <ImageIcon size={18} className="text-gray-700" />}
              <div className="text-sm text-gray-600">
                {visibleItems.length} ite{visibleItems.length > 1 ? 'ns' : 'm'}
              </div>
            </div>
          </div>

          {visibleItems.length === 1 ? (
            <div className="flex justify-center">
              <div className="w-full max-w-3xl">
                {renderCard(visibleItems[0])}
              </div>
            </div>
          ) : (
            <div
              className="relative"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              <div className="relative max-w-6xl mx-auto">
                <div className="overflow-hidden">
                  <div
                    className="flex transition-transform duration-700 ease-out"
                    style={{ transform: `translateX(-${activePage * 100}%)` }}
                  >
                    {pages.map((page, pageIdx) => (
                      <div
                        key={`page-${pageIdx}`}
                        className="min-w-full"
                      >
                        <div
                          className="grid gap-6 justify-items-center"
                          style={{ gridTemplateColumns: `repeat(${Math.min(effectiveCardsPerView, page.length)}, minmax(0, 1fr))` }}
                        >
                          {page.map(item => (
                            <div key={item.id} className="w-full flex justify-center">
                              {renderCard(item)}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {pages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActivePage((prev) => (prev - 1 + pages.length) % pages.length)}
                      className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105"
                      style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}
                      aria-label="Anterior"
                    >
                      <ChevronLeft size={20} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActivePage((prev) => (prev + 1) % pages.length)}
                      className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105"
                      style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}
                      aria-label="Próximo"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}

                {pages.length > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    {pages.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePage(idx)}
                        className="w-2.5 h-2.5 rounded-full transition-all"
                        style={{
                          background: idx === activePage ? titleGradient : undefined,
                          backgroundColor: idx === activePage ? undefined : '#D1D5DB',
                          transform: idx === activePage ? 'scale(1.25)' : 'scale(1)',
                        }}
                        aria-label={`Ir para página ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

