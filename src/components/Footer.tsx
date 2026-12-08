import React from 'react';
import { Building2, Phone, Mail, MapPin, Settings, Briefcase, MessageCircle, Facebook, Instagram, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

export function Footer() {
  const { theme } = useTheme();
  const logoUrl = theme.logoHorizontal || theme.logoQuadrada || theme.logo;
  const rawWhatsappPhone = (theme.contactInfo.phone || '').replace(/\D/g, '');
  const whatsappPhone = rawWhatsappPhone.startsWith('55') ? rawWhatsappPhone : `55${rawWhatsappPhone}`;
  const whatsappHref = rawWhatsappPhone ? `https://wa.me/${whatsappPhone}` : '#';
  const facebookHref = theme.contactInfo.facebook || '#';
  const instagramHref = theme.contactInfo.instagram || '#';
  const googleReviewUrl = (theme.contactInfo.googleReviewUrl || '').trim();

  const socialButtons = [
    {
      label: 'WhatsApp',
      href: whatsappHref,
      icon: MessageCircle,
      bgClass: 'bg-[#25D366] text-white hover:bg-[#1fb95a]',
      disabled: !rawWhatsappPhone
    },
    {
      label: 'Facebook',
      href: facebookHref,
      icon: Facebook,
      bgClass: 'bg-[#1877F2] text-white hover:bg-[#1265d1]',
      disabled: !theme.contactInfo.facebook
    },
    {
      label: 'Instagram',
      href: instagramHref,
      icon: Instagram,
      bgClass: 'bg-[linear-gradient(135deg,#fd1d1d,#e1306c,#833ab4)] text-white hover:opacity-90',
      disabled: !theme.contactInfo.instagram
    }
  ];

  return (
    <footer className="px-2 pb-2 pt-8">
      <div className="overflow-hidden rounded-[32px] border border-white/10 text-white shadow-[0_24px_120px_rgba(15,23,42,0.35)]" style={{ backgroundColor: `${theme.secondaryColor}` }}>
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.7fr_0.9fr]">
            <div className="max-w-xl">
              <div className="mt-6 flex items-center gap-3">
                {logoUrl ? (
                  <img src={logoUrl} alt={theme.siteName} className="h-10 object-contain sm:h-12" />
                ) : (
                  <Building2 className="h-9 w-9" style={{ color: theme.primaryColor }} />
                )}
              </div>

              <h2 className="mt-6 text-3xl font-black leading-tight sm:text-4xl">
                <span style={{ color: theme.primaryColor }}>Siga Nossas Redes</span>
              </h2>
              <div className="mt-6 flex flex-wrap gap-3">
                {socialButtons.map((button) => {
                  const Icon = button.icon;

                  return (
                    <a
                      key={button.label}
                      href={button.disabled ? undefined : button.href}
                      target={button.disabled ? undefined : '_blank'}
                      rel={button.disabled ? undefined : 'noreferrer'}
                      aria-disabled={button.disabled}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-[0_14px_35px_rgba(15,23,42,0.18)] transition-transform hover:scale-[1.02] ${button.bgClass} ${button.disabled ? 'pointer-events-none opacity-45' : ''}`}
                    >
                      <Icon size={17} />
                      <span>{button.label}</span>
                    </a>
                  );
                })}

                {googleReviewUrl && (
                  <a
                    href={googleReviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold text-gray-900 shadow-[0_14px_35px_rgba(15,23,42,0.18)] transition-transform hover:scale-[1.02]"
                  >
                    <Star size={17} className="text-[#FBBC04]" fill="#FBBC04" />
                    <span>Avaliar no Google</span>
                  </a>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-white/50">Navegação</h3>
              <ul className="mt-6 space-y-4 text-sm text-white/72">
                <li><Link to="/" className="transition-colors hover:text-white">Início</Link></li>
                <li><Link to="/imoveis" className="transition-colors hover:text-white">Imóveis</Link></li>
                <li><Link to="/blog" className="transition-colors hover:text-white">Blog</Link></li>
                <li><Link to="/sobre-nos" className="transition-colors hover:text-white">Sobre Nós</Link></li>
                <li><Link to="/contato" className="transition-colors hover:text-white">Contato</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-white/50">Contato</h3>
              <div className="mt-6 space-y-4 text-sm text-white/72">
                <div className="flex items-start gap-3">
                  <Phone size={18} style={{ color: theme.primaryColor }} className="mt-0.5" />
                  <span>{theme.contactInfo.phone}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Mail size={18} style={{ color: theme.primaryColor }} className="mt-0.5" />
                  <span className="break-all">{theme.contactInfo.email}</span>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin size={18} style={{ color: theme.primaryColor }} className="mt-0.5" />
                  <span>{theme.contactInfo.address}</span>
                </div>
                {theme.contactInfo.creci && (
                  <div className="flex items-start gap-3">
                    <Briefcase size={18} style={{ color: theme.primaryColor }} className="mt-0.5" />
                    <span>{theme.contactInfo.creci}</span>
                  </div>
                )}
               
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; 2025 {theme.contactInfo.razaoSocial || theme.siteName}; CNPJ: {theme.contactInfo.cnpj} . Todos os direitos reservados.</p>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 transition-colors hover:text-white/70"
              title="Painel Administrativo"
            >
              <Settings size={16} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
