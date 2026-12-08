import React, { useState } from 'react';
import { Save, RefreshCw, Palette, Globe, Phone, Mail, MapPin, Building2, Lock, Eye, EyeOff, Upload, Edit3, Image, Plus, Trash2, ClipboardList, Images, Monitor, Smartphone, Sparkles } from 'lucide-react';
import { useTheme, ContactCustomFieldConfig, HeroBannerConfig } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { R2StorageService } from '../../lib/r2Storage';

type HeroBannerField = 'desktopUrl' | 'mobileUrl';

const createHeroBanner = (): HeroBannerConfig => ({
  id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  desktopUrl: '',
  mobileUrl: ''
});

const extractGtmContainerId = (value: string) => {
  const match = value.match(/GTM-[A-Z0-9]+/i);
  return match ? match[0].toUpperCase() : '';
};

const revokeObjectUrl = (url?: string) => {
  if (url?.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
};

const ensureImageUrlLoads = (url: string) =>
  new Promise<void>((resolve, reject) => {
    const image = new window.Image();
    const timeoutId = window.setTimeout(() => {
      reject(new Error('A imagem enviada ao R2 ainda nao ficou acessivel. Tente salvar novamente em instantes.'));
    }, 10000);

    image.onload = () => {
      window.clearTimeout(timeoutId);
      resolve();
    };

    image.onerror = () => {
      window.clearTimeout(timeoutId);
      reject(new Error('Nao foi possivel validar a URL publica da imagem enviada ao R2.'));
    };

    image.src = url;
  });

export function Configuracoes() {
  const { theme, updateTheme, resetTheme, isLoading } = useTheme();
  const { changePassword } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isUploadingLogos, setIsUploadingLogos] = useState({
    logoHorizontal: false,
    logoQuadrada: false,
    favicon: false
  });
  const [uploadingHeroBannerFields, setUploadingHeroBannerFields] = useState<Record<string, boolean>>({});
  const [pendingHeroBannerFiles, setPendingHeroBannerFiles] = useState<Record<string, File>>({});
  const [heroBannerPreviews, setHeroBannerPreviews] = useState<Record<string, string>>({});

  // Estado para alteração de senha
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [novoCampoFormulario, setNovoCampoFormulario] = useState({
    nome: '',
    tipo: 'text' as ContactCustomFieldConfig['tipo'],
    obrigatorio: false
  });

  const [formData, setFormData] = useState({
    siteName: theme.siteName,
    primaryColor: theme.primaryColor,
    secondaryColor: theme.secondaryColor,
    logo: theme.logo,
    logoHorizontal: theme.logoHorizontal,
    logoQuadrada: theme.logoQuadrada,
    favicon: theme.favicon,
    webhookUrl: theme.webhookUrl,
    googleTagManagerId: theme.googleTagManagerId,
    contactInfo: {
      email: theme.contactInfo.email,
      phone: theme.contactInfo.phone,
      cnpj: theme.contactInfo.cnpj,
      address: theme.contactInfo.address,
      razaoSocial: theme.contactInfo.razaoSocial,
      creci: theme.contactInfo.creci,
      facebook: theme.contactInfo.facebook || '',
      instagram: theme.contactInfo.instagram || '',
      mapsEmbedUrl: theme.contactInfo.mapsEmbedUrl || '',
      googleReviewUrl: theme.contactInfo.googleReviewUrl || ''
    },
    contactFormFields: theme.contactFormFields,
    heroBanners: theme.heroBanners
  });

  // Atualizar título da página
  React.useEffect(() => {
    document.title = `Configurações - ${theme.siteName}`;
    
    return () => {
      document.title = theme.siteName;
    };
  }, [theme.siteName]);

  // Sincronizar com mudanças do tema
  React.useEffect(() => {
    setFormData({
      siteName: theme.siteName,
      primaryColor: theme.primaryColor,
      secondaryColor: theme.secondaryColor,
      logo: theme.logo,
      logoHorizontal: theme.logoHorizontal,
      logoQuadrada: theme.logoQuadrada,
      favicon: theme.favicon,
      webhookUrl: theme.webhookUrl,
      googleTagManagerId: theme.googleTagManagerId,
      contactInfo: {
        email: theme.contactInfo.email,
        phone: theme.contactInfo.phone,
        cnpj: theme.contactInfo.cnpj,
        address: theme.contactInfo.address,
        razaoSocial: theme.contactInfo.razaoSocial,
        creci: theme.contactInfo.creci,
        facebook: theme.contactInfo.facebook || '',
        instagram: theme.contactInfo.instagram || ''
      },
      contactFormFields: theme.contactFormFields,
      heroBanners: theme.heroBanners
    });
  }, [theme]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('contactInfo.')) {
      const field = name.replace('contactInfo.', '');
      setFormData(prev => ({
        ...prev,
        contactInfo: {
          ...prev.contactInfo,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const adicionarCampoFormulario = () => {
    const nomeNormalizado = novoCampoFormulario.nome.trim();

    if (!nomeNormalizado) {
      setMessage({ type: 'error', text: 'Informe o nome do campo customizado.' });
      return;
    }

    const jaExiste = formData.contactFormFields.some(
      campo => campo.nome.toLowerCase() === nomeNormalizado.toLowerCase()
    );

    if (jaExiste) {
      setMessage({ type: 'error', text: 'Já existe um campo customizado com esse nome.' });
      return;
    }

    setFormData(prev => ({
      ...prev,
      contactFormFields: [
        ...prev.contactFormFields,
        {
          id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
          nome: nomeNormalizado,
          tipo: novoCampoFormulario.tipo,
          obrigatorio: novoCampoFormulario.obrigatorio
        }
      ]
    }));
    setNovoCampoFormulario({ nome: '', tipo: 'text', obrigatorio: false });
    setMessage(null);
  };

  const removerCampoFormulario = (campoId: string) => {
    setFormData(prev => ({
      ...prev,
      contactFormFields: prev.contactFormFields.filter(campo => campo.id !== campoId)
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, logoType: 'logoHorizontal' | 'logoQuadrada' | 'favicon') => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = R2StorageService.validateImageFile(file);
      if (!validation.valid) {
        setMessage({ type: 'error', text: validation.error || 'Por favor, selecione uma imagem válida.' });
        return;
      }

      setMessage(null);
      const previousValue = formData[logoType];
      const localPreviewUrl = URL.createObjectURL(file);

      setIsUploadingLogos(prev => ({ ...prev, [logoType]: true }));
      setFormData(prev => ({
        ...prev,
        [logoType]: localPreviewUrl
      }));

      try {
        const result = await R2StorageService.uploadOptimizedImage(file, 'logotipos');
        setFormData(prev => ({
          ...prev,
          [logoType]: result.url
        }));
      } catch {
        setFormData(prev => ({
          ...prev,
          [logoType]: previousValue
        }));
        setMessage({ type: 'error', text: 'Erro ao enviar imagem. Verifique a configuração do R2 (CORS) e tente novamente.' });
      } finally {
        URL.revokeObjectURL(localPreviewUrl);
        setIsUploadingLogos(prev => ({ ...prev, [logoType]: false }));
      }
    }
  };

  const triggerFileInput = (logoType: 'logoHorizontal' | 'logoQuadrada' | 'favicon') => {
    const input = document.getElementById(`${logoType}Input`) as HTMLInputElement;
    input?.click();
  };

  const triggerHeroBannerInput = (bannerId: string, field: HeroBannerField) => {
    const input = document.getElementById(`heroBanner-${bannerId}-${field}`) as HTMLInputElement;
    input?.click();
  };

  const clearHeroBannerPendingField = (uploadKey: string) => {
    setPendingHeroBannerFiles(prev => {
      const next = { ...prev };
      delete next[uploadKey];
      return next;
    });

    setHeroBannerPreviews(prev => {
      const next = { ...prev };
      revokeObjectUrl(next[uploadKey]);
      delete next[uploadKey];
      return next;
    });
  };

  const clearAllHeroBannerPendingState = () => {
    setPendingHeroBannerFiles({});
    setHeroBannerPreviews(prev => {
      Object.values(prev).forEach(revokeObjectUrl);
      return {};
    });
    setUploadingHeroBannerFields({});
  };

  const getHeroBannerPreviewSrc = (bannerId: string, field: HeroBannerField, savedUrl: string) =>
    heroBannerPreviews[`${bannerId}-${field}`] || savedUrl;

  const addHeroBanner = () => {
    if (formData.heroBanners.length >= 3) {
      setMessage({ type: 'error', text: 'Voce pode cadastrar no maximo 3 banners na Hero.' });
      return;
    }

    setFormData(prev => ({
      ...prev,
      heroBanners: [...prev.heroBanners, createHeroBanner()]
    }));
    setMessage(null);
  };

  const removeHeroBanner = (bannerId: string) => {
    setFormData(prev => ({
      ...prev,
      heroBanners: prev.heroBanners.filter((banner) => banner.id !== bannerId)
    }));

    clearHeroBannerPendingField(`${bannerId}-desktopUrl`);
    clearHeroBannerPendingField(`${bannerId}-mobileUrl`);

    setUploadingHeroBannerFields(prev => {
      const next = { ...prev };
      delete next[`${bannerId}-desktopUrl`];
      delete next[`${bannerId}-mobileUrl`];
      return next;
    });
  };

  const handleHeroBannerUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    bannerId: string,
    field: HeroBannerField
  ) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const validation = R2StorageService.validateImageFile(file);
    if (!validation.valid) {
      setMessage({ type: 'error', text: validation.error || 'Por favor, selecione uma imagem válida.' });
      e.target.value = '';
      return;
    }

    const uploadKey = `${bannerId}-${field}`;
    const localPreviewUrl = URL.createObjectURL(file);

    setMessage(null);
    setHeroBannerPreviews(prev => {
      const next = { ...prev };
      revokeObjectUrl(next[uploadKey]);
      next[uploadKey] = localPreviewUrl;
      return next;
    });
    setPendingHeroBannerFiles(prev => ({
      ...prev,
      [uploadKey]: file
    }));
    e.target.value = '';
  };

  const uploadPendingHeroBanners = async () => {
    let nextHeroBanners = [...formData.heroBanners];

    for (const banner of nextHeroBanners) {
      for (const field of ['desktopUrl', 'mobileUrl'] as HeroBannerField[]) {
        const uploadKey = `${banner.id}-${field}`;
        const file = pendingHeroBannerFiles[uploadKey];

        if (!file) {
          continue;
        }

        setUploadingHeroBannerFields(prev => ({ ...prev, [uploadKey]: true }));

        try {
          const result = await R2StorageService.uploadOptimizedImage(file, 'hero-banners', {
            maxWidthOrHeight: field === 'mobileUrl' ? 1440 : 2400
          });

          await ensureImageUrlLoads(result.url);

          nextHeroBanners = nextHeroBanners.map(currentBanner =>
            currentBanner.id === banner.id ? { ...currentBanner, [field]: result.url } : currentBanner
          );

          setFormData(prev => ({
            ...prev,
            heroBanners: nextHeroBanners
          }));
          clearHeroBannerPendingField(uploadKey);
        } catch (error) {
          throw error instanceof Error
            ? error
            : new Error('Erro ao enviar banner. Verifique a configuracao do R2 e tente novamente.');
        } finally {
          setUploadingHeroBannerFields(prev => ({ ...prev, [uploadKey]: false }));
        }
      }
    }

    return nextHeroBanners;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const googleTagManagerId = formData.googleTagManagerId.trim();
      const normalizedGtmId = googleTagManagerId ? extractGtmContainerId(googleTagManagerId) : '';

      if (googleTagManagerId && !normalizedGtmId) {
        throw new Error('Informe um ID válido do Google Tag Manager no formato GTM-XXXXXXX.');
      }

      const heroBanners = await uploadPendingHeroBanners();
      const payload = {
        ...formData,
        googleTagManagerId: normalizedGtmId,
        heroBanners
      };

      await updateTheme(payload);
      setFormData(payload);
      setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Erro ao salvar configurações. Tente novamente.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'Nova senha e confirmação não coincidem!' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Nova senha deve ter pelo menos 6 caracteres!' });
      return;
    }

    setIsChangingPassword(true);
    setMessage(null);

    try {
      const success = await changePassword(passwordData.currentPassword, passwordData.newPassword);
      
      if (success) {
        setMessage({ type: 'success', text: 'Senha alterada com sucesso!' });
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setShowPasswordSection(false);
      } else {
        setMessage({ type: 'error', text: 'Erro ao alterar senha. Verifique a senha atual.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro ao alterar senha. Tente novamente.' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleReset = () => {
    if (confirm('Tem certeza que deseja restaurar as configurações padrão?')) {
      clearAllHeroBannerPendingState();
      resetTheme();
      setMessage({ type: 'success', text: 'Configurações restauradas!' });
    }
  };

  const isUploadingHeroBanners = Object.values(uploadingHeroBannerFields).some(Boolean);
  const hasPendingHeroBannerFiles = Object.keys(pendingHeroBannerFiles).length > 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Configurações do Site</h1>
          <p className="text-gray-600 mt-2">
            Personalize a aparência e informações do seu site
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Informações Gerais */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center space-x-2 mb-6">
              <Globe className="text-blue-600" size={24} />
              <h2 className="text-xl font-semibold text-gray-900">Informações Gerais</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Site
                </label>
                <input
                  type="text"
                  name="siteName"
                  value={formData.siteName}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="ImóvelPro"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  <Image className="inline w-4 h-4 mr-1" />
                  Logotipos e Favicon
                </label>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Logo Horizontal */}
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Logo Horizontal
                    </label>
                    <div 
                      onClick={() => triggerFileInput('logoHorizontal')}
                      className="relative w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-gray-50 flex items-center justify-center group"
                    >
                      {formData.logoHorizontal ? (
                        <div className="relative w-full h-full">
                          <img 
                            src={formData.logoHorizontal} 
                            alt="Logo Horizontal" 
                            className="w-full h-full object-contain rounded-lg"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center">
                            <Edit3 className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
                          </div>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="mx-auto h-6 w-6 text-gray-400 mb-1" />
                          <p className="text-xs text-gray-500">Logo Header</p>
                          <p className="text-xs text-gray-400">JPG, PNG, WebP</p>
                        </div>
                      )}
                    </div>
                    <input
                      id="logoHorizontalInput"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'logoHorizontal')}
                      className="hidden"
                    />
                  </div>

                  {/* Logo Quadrada */}
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Logo Quadrada
                    </label>
                    <div 
                      onClick={() => triggerFileInput('logoQuadrada')}
                      className="relative w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-gray-50 flex items-center justify-center group"
                    >
                      {formData.logoQuadrada ? (
                        <div className="relative w-full h-full">
                          <img 
                            src={formData.logoQuadrada} 
                            alt="Logo Quadrada" 
                            className="w-full h-full object-contain rounded-lg"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center">
                            <Edit3 className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
                          </div>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="mx-auto h-6 w-6 text-gray-400 mb-1" />
                          <p className="text-xs text-gray-500">Logo Quadrada</p>
                          <p className="text-xs text-gray-400">JPG, PNG, WebP</p>
                        </div>
                      )}
                    </div>
                    <input
                      id="logoQuadradaInput"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'logoQuadrada')}
                      className="hidden"
                    />
                  </div>

                  {/* Favicon */}
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Favicon
                    </label>
                    <div 
                      onClick={() => triggerFileInput('favicon')}
                      className="relative w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-gray-50 flex items-center justify-center group"
                    >
                      {formData.favicon ? (
                        <div className="relative w-full h-full">
                          <img 
                            src={formData.favicon} 
                            alt="Favicon" 
                            className="w-full h-full object-contain rounded-lg"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center">
                            <Edit3 className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
                          </div>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="mx-auto h-6 w-6 text-gray-400 mb-1" />
                          <p className="text-xs text-gray-500">Ícone da Aba</p>
                          <p className="text-xs text-gray-400">JPG, PNG, WebP</p>
                        </div>
                      )}
                    </div>
                    <input
                      id="faviconInput"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={(e) => handleImageUpload(e, 'favicon')}
                      className="hidden"
                    />
                  </div>
                </div>
                
                <p className="text-sm text-gray-500 mt-3">
                  Logo horizontal para o header, logo quadrada para redes sociais e favicon para a aba do navegador. Todas as imagens são convertidas para WebP otimizado antes do envio.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL do Webhook (Formulários de Contato)
                </label>
                <input
                  type="url"
                  name="webhookUrl"
                  value={formData.webhookUrl}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://meu-n8n.com/webhook/imovel"
                />
                <p className="text-sm text-gray-500 mt-1">
                  URL para onde os formulários de contato serão enviados (n8n, Zapier, etc.)
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Tag Manager
                </label>
                <input
                  type="text"
                  name="googleTagManagerId"
                  value={formData.googleTagManagerId}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="GTM-XXXXXXX"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Informe o ID do container do GTM. O script será instalado automaticamente no head e o bloco de fallback no body do site.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_18px_80px_rgba(15,23,42,0.08)]">
            <div className="border-b border-slate-100 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.14),transparent_40%),linear-gradient(135deg,#ffffff,#f8fafc)] p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 backdrop-blur">
                    <Sparkles size={14} />
                    Hero do site
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg">
                      <Images size={22} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-950">Banners do carrossel principal</h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Configure ate 3 slides com versoes separadas para desktop e mobile. O upload vai para o R2 e apenas a URL fica salva no Supabase.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addHeroBanner}
                  disabled={formData.heroBanners.length >= 3}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:scale-[1.01] hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={18} />
                  Adicionar banner
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-6 grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Monitor size={16} />
                    Desktop
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Recomendado: 1920x860px ou superior, foco central e leitura limpa para navegacao.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Smartphone size={16} />
                    Mobile
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Recomendado: 1080x1350px, enquadramento mais fechado para telas verticais.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-semibold text-slate-900">Limite e fallback</div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Maximo de 3 banners. Se um formato nao for enviado, a Home usa a outra versao como fallback.
                  </p>
                </div>
              </div>

              {formData.heroBanners.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                  <Images className="mx-auto h-10 w-10 text-slate-400" />
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">Nenhum banner configurado</h3>
                  <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Adicione ate 3 slides para transformar a Hero em um carrossel mais premium, com artes dedicadas para desktop e mobile.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {formData.heroBanners.map((banner, index) => {
                    const desktopUploading = Boolean(uploadingHeroBannerFields[`${banner.id}-desktopUrl`]);
                    const mobileUploading = Boolean(uploadingHeroBannerFields[`${banner.id}-mobileUrl`]);
                    const desktopHasPendingFile = Boolean(pendingHeroBannerFiles[`${banner.id}-desktopUrl`]);
                    const mobileHasPendingFile = Boolean(pendingHeroBannerFiles[`${banner.id}-mobileUrl`]);
                    const desktopPreviewSrc = getHeroBannerPreviewSrc(banner.id, 'desktopUrl', banner.desktopUrl);
                    const mobilePreviewSrc = getHeroBannerPreviewSrc(banner.id, 'mobileUrl', banner.mobileUrl);

                    return (
                      <div key={banner.id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
                        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                          <div>
                            <div className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                              Slide {index + 1}
                            </div>
                            <p className="mt-3 text-sm text-slate-600">
                              Monte um visual forte para a primeira dobra do site, priorizando contraste, enquadramento e impacto comercial.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeHeroBanner(banner.id)}
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 size={16} />
                            Remover slide
                          </button>
                        </div>

                        <div className="grid gap-5 xl:grid-cols-2">
                          <div>
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                              <Monitor size={16} />
                              Banner desktop
                            </div>
                            <div
                              onClick={() => triggerHeroBannerInput(banner.id, 'desktopUrl')}
                              className="group relative flex aspect-[16/7] cursor-pointer items-center justify-center overflow-hidden rounded-[24px] border border-dashed border-slate-300 bg-slate-100 transition hover:border-blue-400"
                            >
                              {desktopPreviewSrc ? (
                                <>
                                  <img
                                    src={desktopPreviewSrc}
                                    alt={`Banner desktop ${index + 1}`}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.08),rgba(15,23,42,0.45))]" />
                                  <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                                    {desktopUploading ? 'Enviando...' : desktopHasPendingFile ? 'Previa pronta' : 'Trocar imagem'}
                                  </div>
                                </>
                              ) : (
                                <div className="px-6 text-center">
                                  <Upload className="mx-auto mb-3 h-8 w-8 text-slate-400" />
                                  <p className="text-sm font-semibold text-slate-700">Clique para anexar banner desktop</p>
                                  <p className="mt-1 text-xs text-slate-500">JPG, PNG ou WebP</p>
                                </div>
                              )}
                            </div>
                            <input
                              id={`heroBanner-${banner.id}-desktopUrl`}
                              type="file"
                              accept="image/jpeg,image/jpg,image/png,image/webp"
                              onChange={(e) => handleHeroBannerUpload(e, banner.id, 'desktopUrl')}
                              className="hidden"
                            />
                            <p className="mt-3 text-xs font-medium text-slate-500">
                              {desktopUploading
                                ? 'Enviando banner desktop para o R2 e validando a URL publica.'
                                : desktopHasPendingFile
                                  ? 'Previa local pronta. O envio para o R2 acontece ao salvar configuracoes.'
                                  : banner.desktopUrl
                                    ? 'Imagem desktop anexada ao carrossel.'
                                    : 'Nenhuma imagem desktop anexada ainda.'}
                            </p>
                          </div>

                          <div>
                            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                              <Smartphone size={16} />
                              Banner mobile
                            </div>
                            <div
                              onClick={() => triggerHeroBannerInput(banner.id, 'mobileUrl')}
                              className="group relative mx-auto flex aspect-[9/12] max-w-[320px] cursor-pointer items-center justify-center overflow-hidden rounded-[24px] border border-dashed border-slate-300 bg-slate-100 transition hover:border-blue-400"
                            >
                              {mobilePreviewSrc ? (
                                <>
                                  <img
                                    src={mobilePreviewSrc}
                                    alt={`Banner mobile ${index + 1}`}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.06),rgba(15,23,42,0.40))]" />
                                  <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                                    {mobileUploading ? 'Enviando...' : mobileHasPendingFile ? 'Previa pronta' : 'Trocar imagem'}
                                  </div>
                                </>
                              ) : (
                                <div className="px-6 text-center">
                                  <Upload className="mx-auto mb-3 h-8 w-8 text-slate-400" />
                                  <p className="text-sm font-semibold text-slate-700">Clique para anexar banner mobile</p>
                                  <p className="mt-1 text-xs text-slate-500">JPG, PNG ou WebP</p>
                                </div>
                              )}
                            </div>
                            <input
                              id={`heroBanner-${banner.id}-mobileUrl`}
                              type="file"
                              accept="image/jpeg,image/jpg,image/png,image/webp"
                              onChange={(e) => handleHeroBannerUpload(e, banner.id, 'mobileUrl')}
                              className="hidden"
                            />
                            <p className="mt-3 text-center text-xs font-medium text-slate-500">
                              {mobileUploading
                                ? 'Enviando banner mobile para o R2 e validando a URL publica.'
                                : mobileHasPendingFile
                                  ? 'Previa local pronta. O envio para o R2 acontece ao salvar configuracoes.'
                                  : banner.mobileUrl
                                    ? 'Imagem mobile anexada ao carrossel.'
                                    : 'Nenhuma imagem mobile anexada ainda.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center space-x-2 mb-6">
              <ClipboardList className="text-blue-600" size={24} />
              <h2 className="text-xl font-semibold text-gray-900">Campos do Formulário</h2>
            </div>

            <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-medium text-gray-700 mb-3">Campos fixos do formulário</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 text-sm rounded-full bg-white border border-gray-200 text-gray-700">Nome Completo</span>
                <span className="px-3 py-1 text-sm rounded-full bg-white border border-gray-200 text-gray-700">Telefone</span>
                <span className="px-3 py-1 text-sm rounded-full bg-white border border-gray-200 text-gray-700">E-mail</span>
              </div>
              <p className="text-sm text-gray-500 mt-3">
                Esses 3 campos são obrigatórios e fixos. Abaixo você pode adicionar campos extras, que também serão enviados no webhook.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px_180px_auto] gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Campo
                </label>
                <input
                  type="text"
                  value={novoCampoFormulario.nome}
                  onChange={(e) => setNovoCampoFormulario(prev => ({ ...prev, nome: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ex.: CPF, Cidade, Melhor horário"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo do Valor
                </label>
                <select
                  value={novoCampoFormulario.tipo}
                  onChange={(e) => setNovoCampoFormulario(prev => ({ ...prev, tipo: e.target.value as ContactCustomFieldConfig['tipo'] }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="text">Texto</option>
                  <option value="number">Números</option>
                  <option value="date">Data</option>
                  <option value="textarea">Textarea</option>
                  <option value="currency_brl">Moeda Brasileira</option>
                </select>
              </div>

              <label className="flex items-center gap-3 rounded-lg border border-gray-300 p-3 h-[50px]">
                <input
                  type="checkbox"
                  checked={novoCampoFormulario.obrigatorio}
                  onChange={(e) => setNovoCampoFormulario(prev => ({ ...prev, obrigatorio: e.target.checked }))}
                  className="h-4 w-4"
                />
                <span className="text-sm font-medium text-gray-700">Obrigatório</span>
              </label>

              <button
                type="button"
                onClick={adicionarCampoFormulario}
                className="flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus size={18} />
                <span>Adicionar</span>
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {formData.contactFormFields.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
                  Nenhum campo customizado configurado.
                </div>
              ) : (
                formData.contactFormFields.map((campo) => (
                  <div key={campo.id} className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-4">
                    <div>
                      <p className="font-medium text-gray-900">{campo.nome}</p>
                      <p className="text-sm text-gray-500">
                        Tipo: {campo.tipo === 'text' ? 'Texto' : campo.tipo === 'number' ? 'Números' : campo.tipo === 'date' ? 'Data' : campo.tipo === 'currency_brl' ? 'Moeda Brasileira' : 'Textarea'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {campo.obrigatorio ? 'Obrigatório' : 'Opcional'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removerCampoFormulario(campo.id)}
                      className="flex items-center space-x-2 px-3 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <Trash2 size={16} />
                      <span>Remover</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Cores do Tema */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center space-x-2 mb-6">
              <Palette className="text-blue-600" size={24} />
              <h2 className="text-xl font-semibold text-gray-900">Cores do Tema</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cor Primária
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    name="primaryColor"
                    value={formData.primaryColor}
                    onChange={handleChange}
                    className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    name="primaryColor"
                    value={formData.primaryColor}
                    onChange={handleChange}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="#3B82F6"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cor Secundária
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    name="secondaryColor"
                    value={formData.secondaryColor}
                    onChange={handleChange}
                    className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    name="secondaryColor"
                    value={formData.secondaryColor}
                    onChange={handleChange}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="#10B981"
                  />
                </div>
              </div>
            </div>

            {/* Preview das Cores */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Preview das Cores</h3>
              <div className="flex space-x-4">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-8 h-8 rounded-full border-2 border-gray-300"
                    style={{ backgroundColor: formData.primaryColor }}
                  ></div>
                  <span className="text-sm text-gray-600">Primária</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-8 h-8 rounded-full border-2 border-gray-300"
                    style={{ backgroundColor: formData.secondaryColor }}
                  ></div>
                  <span className="text-sm text-gray-600">Secundária</span>
                </div>
              </div>
            </div>
          </div>

          {/* Informações de Contato */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center space-x-2 mb-6">
              <Phone className="text-blue-600" size={24} />
              <h2 className="text-xl font-semibold text-gray-900">Informações de Contato</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="inline w-4 h-4 mr-1" />
                  E-mail
                </label>
                <input
                  type="email"
                  name="contactInfo.email"
                  value={formData.contactInfo.email}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="contato@imovelpro.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="inline w-4 h-4 mr-1" />
                  Telefone
                </label>
                <input
                  type="tel"
                  name="contactInfo.phone"
                  value={formData.contactInfo.phone}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="(11) 99999-9999"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Building2 className="inline w-4 h-4 mr-1" />
                  CNPJ
                </label>
                <input
                  type="text"
                  name="contactInfo.cnpj"
                  value={formData.contactInfo.cnpj}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="12.345.678/0001-90"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="inline w-4 h-4 mr-1" />
                  Endereço
                </label>
                <input
                  type="text"
                  name="contactInfo.address"
                  value={formData.contactInfo.address}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="São Paulo, SP - Brasil"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Building2 className="inline w-4 h-4 mr-1" />
                  Razão Social Completa
                </label>
                <input
                  type="text"
                  name="contactInfo.razaoSocial"
                  value={formData.contactInfo.razaoSocial}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="ImóvelPro Corretora de Imóveis Ltda"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Nome completo da empresa que aparecerá no rodapé do site
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Building2 className="inline w-4 h-4 mr-1" />
                  CRECI
                </label>
                <input
                  type="text"
                  name="contactInfo.creci"
                  value={formData.contactInfo.creci}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="CRECI/SP 12345-J"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Número do registro no Conselho Regional de Corretores de Imóveis
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook
                </label>
                <input
                  type="url"
                  name="contactInfo.facebook"
                  value={formData.contactInfo.facebook}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://facebook.com/suaempresa"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram
                </label>
                <input
                  type="url"
                  name="contactInfo.instagram"
                  value={formData.contactInfo.instagram}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://instagram.com/suaempresa"
                />
              </div>

              <div className="md:col-span-2">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <MapPin className="text-blue-600" size={18} />
                    <h3 className="text-sm font-semibold text-gray-900">Google Maps</h3>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Link de incorporação do Google Maps
                      </label>
                      <input
                        type="url"
                        name="contactInfo.mapsEmbedUrl"
                        value={formData.contactInfo.mapsEmbedUrl}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="https://www.google.com/maps/embed?pb=..."
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Cole o link do iframe gerado em "Compartilhar &gt; Incorporar um mapa". Ele é exibido na seção
                        "Localização e contato" da Home. Se ficar vazio, o site usa o endereço cadastrado acima.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Link de avaliação no Google
                      </label>
                      <input
                        type="url"
                        name="contactInfo.googleReviewUrl"
                        value={formData.contactInfo.googleReviewUrl}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="https://g.page/r/.../review"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Link para o cliente avaliar a empresa no Google. Exibido como botão no rodapé do site e na página Sobre Nós.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Alterar Senha */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <Lock className="text-blue-600" size={24} />
                <h2 className="text-xl font-semibold text-gray-900">Segurança</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordSection(!showPasswordSection)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {showPasswordSection ? 'Cancelar' : 'Alterar Senha'}
              </button>
            </div>

            {showPasswordSection && (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Senha Atual *
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.current ? 'text' : 'password'}
                      name="currentPassword"
                      required
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Digite sua senha atual"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.current ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nova Senha *
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.new ? 'text' : 'password'}
                        name="newPassword"
                        required
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Digite a nova senha"
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPasswords.new ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirmar Nova Senha *
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.confirm ? 'text' : 'password'}
                        name="confirmPassword"
                        required
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Confirme a nova senha"
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPasswords.confirm ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isChangingPassword}
                    className="flex items-center space-x-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Lock size={20} />
                    <span>{isChangingPassword ? 'Alterando...' : 'Alterar Senha'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Mensagem de Status */}
          {message && (
            <div className={`p-4 rounded-lg ${
              message.type === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-700' 
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {message.text}
            </div>
          )}

          {/* Botões */}
          <div className="flex justify-between">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center space-x-2 px-6 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              <RefreshCw size={20} />
              <span>Restaurar Padrão</span>
            </button>

            <button
              type="submit"
              disabled={isSaving || isUploadingLogos.logoHorizontal || isUploadingLogos.logoQuadrada || isUploadingLogos.favicon || isUploadingHeroBanners}
              className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={20} />
              <span>
                {isSaving
                  ? 'Salvando...'
                  : (isUploadingLogos.logoHorizontal || isUploadingLogos.logoQuadrada || isUploadingLogos.favicon || isUploadingHeroBanners)
                    ? 'Enviando imagens...'
                    : hasPendingHeroBannerFiles
                      ? 'Salvar Configuracoes e enviar banners'
                      : 'Salvar Configurações'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
