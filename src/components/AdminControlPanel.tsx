import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Save,
  RotateCcw,
  LogOut,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal,
  DollarSign,
  Film,
  Newspaper,
  Music,
  Globe2,
  MessageSquare,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import type { SiteContentData, CommentItem } from '../types';

type AdminTab =
  | 'general'
  | 'servicios'
  | 'galeria'
  | 'noticias_tv'
  | 'artistas'
  | 'mundo_portafolio'
  | 'comunidad';

interface InquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

export const AdminControlPanel: React.FC = () => {
  const {
    siteData,
    isAdminAuthenticated,
    isAdminModalOpen,
    closeAdminPanel,
    loginAdmin,
    logoutAdmin,
    saveSiteData,
    resetSiteData,
    uploadImageFile,
    adminToken,
  } = useSiteContent();

  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [draft, setDraft] = useState<SiteContentData>(siteData);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Live Comments & Inquiries fetched for moderation
  const [adminComments, setAdminComments] = useState<CommentItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);

  useEffect(() => {
    setDraft(structuredClone(siteData));
  }, [siteData, isAdminModalOpen]);

  useEffect(() => {
    if (!isAdminModalOpen || !isAdminAuthenticated || !adminToken) return;
    const headers = { Authorization: `Bearer ${adminToken}` };

    fetch('/api/admin/comments', { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => setAdminComments(Array.isArray(list) ? list : []))
      .catch(() => {});

    fetch('/api/admin/inquiries', { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => setInquiries(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, [isAdminModalOpen, isAdminAuthenticated, adminToken, activeTab]);

  if (!isAdminModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setLoginError('Ingresa la contraseña.');
      return;
    }
    setIsLoggingIn(true);
    setLoginError('');
    const res = await loginAdmin(password);
    setIsLoggingIn(false);
    if (!res.ok) {
      setLoginError(res.error || 'Contraseña incorrecta.');
      return;
    }
    setPassword('');
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    setSaveFeedback(null);
    const res = await saveSiteData(draft);
    setIsSaving(false);
    if (res.ok) {
      setSaveFeedback({ type: 'ok', msg: 'Todos los cambios se guardaron y publicaron en vivo.' });
    } else {
      setSaveFeedback({ type: 'err', msg: res.error || 'Error al guardar.' });
    }
  };

  const handleResetAll = async () => {
    setIsSaving(true);
    setSaveFeedback(null);
    const res = await resetSiteData();
    setIsSaving(false);
    setConfirmReset(false);
    if (res.ok) {
      setSaveFeedback({ type: 'ok', msg: 'Portal restablecido a los valores originales.' });
    } else {
      setSaveFeedback({ type: 'err', msg: res.error || 'No se pudo restablecer.' });
    }
  };

  const handleImageUpload = async (
    key: string,
    file: File | undefined,
    onUrlReady: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingKey(key);
    setSaveFeedback(null);
    const res = await uploadImageFile(file);
    setUploadingKey(null);
    if (res.url) {
      onUrlReady(res.url);
      setSaveFeedback({ type: 'ok', msg: 'Imagen subida correctamente. Recuerda guardar los cambios.' });
    } else {
      setSaveFeedback({ type: 'err', msg: res.error || 'No se pudo subir la imagen.' });
    }
  };

  const toggleCommentApproval = async (id: string, approved: boolean) => {
    if (!adminToken) return;
    const resp = await fetch(`/api/admin/comments/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ approved }),
    });
    if (resp.ok) {
      setAdminComments(await resp.json());
    }
  };

  const deleteComment = async (id: string) => {
    if (!adminToken) return;
    const resp = await fetch(`/api/admin/comments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (resp.ok) {
      setAdminComments(await resp.json());
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!adminToken) return;
    const resp = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (resp.ok) {
      setInquiries(await resp.json());
    }
  };

  // LOCKED VAULT MODAL (Zero password hints or examples)
  if (!isAdminAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-950 border border-white/15 rounded-3xl p-7 shadow-[0_30px_90px_rgba(0,0,0,0.85)] space-y-6 relative">
          <button
            type="button"
            onClick={closeAdminPanel}
            className="absolute top-5 right-5 p-2 rounded-full bg-slate-900 text-slate-400 hover:text-white border border-white/10"
            aria-label="Cerrar ventana"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center text-center space-y-3 pt-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-600 to-rose-600 flex items-center justify-center text-white shadow-xl">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-black text-white font-['Unbounded',sans-serif]">
              Panel de Control
            </h2>
            <p className="text-xs text-slate-400">
              Acceso exclusivo para administración y edición total del portal.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-vault-pass" className="block text-xs font-bold text-slate-300 mb-1.5">
                Contraseña de acceso
              </label>
              <input
                id="admin-vault-pass"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa la contraseña"
                className="w-full bg-slate-900 border border-white/15 focus:border-sky-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold text-xs py-3.5 rounded-xl shadow-lg transition-colors disabled:opacity-50"
            >
              {isLoggingIn ? 'Verificando...' : 'Desbloquear Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'general', label: 'General & Teléfonos', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'servicios', label: 'Servicios & Precios', icon: <DollarSign className="w-3.5 h-3.5" /> },
    { id: 'galeria', label: 'Galería 8K (Fotos/Videos)', icon: <Film className="w-3.5 h-3.5" /> },
    { id: 'noticias_tv', label: 'Noticias, TV & Radio', icon: <Newspaper className="w-3.5 h-3.5" /> },
    { id: 'artistas', label: 'Artistas', icon: <Music className="w-3.5 h-3.5" /> },
    { id: 'mundo_portafolio', label: 'Globo 3D, Portafolio & FAQ', icon: <Globe2 className="w-3.5 h-3.5" /> },
    { id: 'comunidad', label: 'Comentarios & Mensajes', icon: <MessageSquare className="w-3.5 h-3.5" /> },
  ];

  const inputCls =
    'w-full bg-slate-950 border border-white/15 focus:border-sky-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none';
  const labelCls = 'block text-[11px] font-bold text-slate-300 mb-1';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5">
      <div className="w-full max-w-6xl h-[92vh] bg-slate-950 border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Top Admin Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-black text-white font-['Unbounded',sans-serif]">
              Panel de Control Total · CMS 4D
            </h2>
            <p className="text-[11px] text-slate-400">
              Edita textos, teléfonos, precios, noticias, canales TV, fotos, videos, artistas y ubicaciones del globo en vivo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Guardando...' : 'Guardar Todo'}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl border border-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Restablecer</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3 py-2 rounded-xl"
              >
                <span>Confirmar Restablecer</span>
              </button>
            )}

            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-300 text-xs font-bold px-3 py-2 rounded-xl border border-white/10"
              title="Cerrar sesión"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>

            <button
              type="button"
              onClick={closeAdminPanel}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10"
              aria-label="Cerrar panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Save Feedback Banner */}
        {saveFeedback && (
          <div
            className={`px-5 py-2.5 text-xs font-bold flex items-center gap-2 shrink-0 ${
              saveFeedback.type === 'ok'
                ? 'bg-emerald-500/15 text-emerald-300 border-b border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-300 border-b border-rose-500/30'
            }`}
          >
            {saveFeedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{saveFeedback.msg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="px-5 py-2.5 border-b border-white/10 bg-slate-950 flex gap-2 overflow-x-auto shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-sky-600 text-white shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Tab Workspace */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-8">
          
          {/* TAB 1: GENERAL, TELÉFONOS, HERO, TICKER */}
          {activeTab === 'general' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Emisora & Seballo Productions */}
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3.5">
                  <h3 className="text-sm font-black text-rose-400 uppercase tracking-wider">
                    Emisora & Seballo Productions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Marca Parte 1</label>
                      <input
                        className={inputCls}
                        value={draft.contact.brandTitle}
                        onChange={(e) =>
                          setDraft({ ...draft, contact: { ...draft.contact, brandTitle: e.target.value } })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Marca Acento</label>
                      <input
                        className={inputCls}
                        value={draft.contact.brandAccent}
                        onChange={(e) =>
                          setDraft({ ...draft, contact: { ...draft.contact, brandAccent: e.target.value } })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Nombre de la Estación</label>
                    <input
                      className={inputCls}
                      value={draft.contact.stationName}
                      onChange={(e) =>
                        setDraft({ ...draft, contact: { ...draft.contact, stationName: e.target.value } })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Teléfono Emisora (Display)</label>
                      <input
                        className={inputCls}
                        value={draft.contact.radioPhoneDisplay}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: { ...draft.contact, radioPhoneDisplay: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Teléfono Emisora (WhatsApp dígitos)</label>
                      <input
                        className={inputCls}
                        value={draft.contact.radioPhone}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: {
                              ...draft.contact,
                              radioPhone: e.target.value,
                              radioWhatsAppUrl: `https://wa.me/${e.target.value.replace(/\D/g, '')}`,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>URL Stream Audio 24/7</label>
                    <input
                      className={inputCls}
                      value={draft.contact.streamUrl}
                      onChange={(e) =>
                        setDraft({ ...draft, contact: { ...draft.contact, streamUrl: e.target.value } })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Correo Electrónico</label>
                      <input
                        className={inputCls}
                        value={draft.contact.email}
                        onChange={(e) =>
                          setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Tema Predeterminado</label>
                      <select
                        className={inputCls}
                        value={draft.defaultTheme}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            defaultTheme: e.target.value as SiteContentData['defaultTheme'],
                          })
                        }
                      >
                        <option value="neon">Neón 4D</option>
                        <option value="oro">Dorado Lujo</option>
                        <option value="caribe">Caribe Tropical</option>
                        <option value="claro">Claro Moderno</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Aviso de Cabina</label>
                    <input
                      className={inputCls}
                      value={draft.contact.stationNotice}
                      onChange={(e) =>
                        setDraft({ ...draft, contact: { ...draft.contact, stationNotice: e.target.value } })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Dirección Física</label>
                    <input
                      className={inputCls}
                      value={draft.contact.address}
                      onChange={(e) =>
                        setDraft({ ...draft, contact: { ...draft.contact, address: e.target.value } })
                      }
                    />
                  </div>
                </div>

                {/* Management Tech Geo */}
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-amber-400/25 space-y-3.5">
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                    Desarrollador & Management
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Etiqueta</label>
                      <input
                        className={inputCls}
                        value={draft.management.label}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            management: { ...draft.management, label: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Empresa</label>
                      <input
                        className={inputCls}
                        value={draft.management.company}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            management: { ...draft.management, company: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Rol / Crédito</label>
                    <input
                      className={inputCls}
                      value={draft.management.roleLabel}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          management: { ...draft.management, roleLabel: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Teléfono (Display)</label>
                      <input
                        className={inputCls}
                        value={draft.management.phoneDisplay}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            management: { ...draft.management, phoneDisplay: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Teléfono (Dígitos)</label>
                      <input
                        className={inputCls}
                        value={draft.management.phoneRaw}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, '');
                          setDraft({
                            ...draft,
                            management: {
                              ...draft.management,
                              phoneRaw: raw,
                              telUrl: `tel:${raw}`,
                              whatsappUrl: `https://wa.me/1${raw}`,
                            },
                          });
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Descripción</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={draft.management.description}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          management: { ...draft.management, description: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                    <div>
                      <label className={labelCls}>YouTube URL</label>
                      <input
                        className={inputCls}
                        value={draft.contact.social.youtube}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: {
                              ...draft.contact,
                              social: { ...draft.contact.social, youtube: e.target.value },
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Instagram URL</label>
                      <input
                        className={inputCls}
                        value={draft.contact.social.instagram}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: {
                              ...draft.contact,
                              social: { ...draft.contact.social, instagram: e.target.value },
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Facebook URL</label>
                      <input
                        className={inputCls}
                        value={draft.contact.social.facebook}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: {
                              ...draft.contact,
                              social: { ...draft.contact.social, facebook: e.target.value },
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Portal Publicidad URL</label>
                      <input
                        className={inputCls}
                        value={draft.contact.social.portalNews}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: {
                              ...draft.contact,
                              social: { ...draft.contact.social, portalNews: e.target.value },
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero Section & Ticker */}
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4">
                <h3 className="text-sm font-black text-sky-400 uppercase tracking-wider">
                  Portada Principal (Hero) & Cinta En Vivo
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Subtítulo Superior</label>
                    <input
                      className={inputCls}
                      value={draft.hero.badge}
                      onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, badge: e.target.value } })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Título Principal</label>
                    <input
                      className={inputCls}
                      value={draft.hero.titleLine1}
                      onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, titleLine1: e.target.value } })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Título Acento</label>
                    <input
                      className={inputCls}
                      value={draft.hero.titleAccent}
                      onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, titleAccent: e.target.value } })}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Descripción del Hero</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={draft.hero.description}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, description: e.target.value } })}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Botón Principal (CTA)</label>
                    <input
                      className={inputCls}
                      value={draft.hero.primaryCtaLabel}
                      onChange={(e) =>
                        setDraft({ ...draft, hero: { ...draft.hero, primaryCtaLabel: e.target.value } })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Botón Secundario (CTA)</label>
                    <input
                      className={inputCls}
                      value={draft.hero.secondaryCtaLabel}
                      onChange={(e) =>
                        setDraft({ ...draft, hero: { ...draft.hero, secondaryCtaLabel: e.target.value } })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Insignias Destacadas del Hero (separadas por línea)</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={draft.hero.highlights.join('\n')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: {
                          ...draft.hero,
                          highlights: e.target.value.split('\n').filter((line) => line.trim().length > 0),
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className={labelCls}>Cinta de Noticias En Vivo (1 por línea)</label>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, tickerItems: [...draft.tickerItems, 'Nuevo anuncio en vivo'] })}
                      className="text-xs font-bold text-sky-400 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Añadir aviso
                    </button>
                  </div>
                  <div className="space-y-2">
                    {draft.tickerItems.map((item, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          className={inputCls}
                          value={item}
                          onChange={(e) => {
                            const next = [...draft.tickerItems];
                            next[idx] = e.target.value;
                            setDraft({ ...draft, tickerItems: next });
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              tickerItems: draft.tickerItems.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white"
                          aria-label="Eliminar aviso"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Weather Cities */}
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3">
                <h3 className="text-sm font-black text-emerald-400 uppercase tracking-wider">
                  Ciudades del Clima en Tiempo Real
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {draft.weatherDefaults.map((w, idx) => (
                    <div key={`${w.city}-${idx}`} className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                      <input
                        className={inputCls}
                        value={w.city}
                        placeholder="Ciudad"
                        onChange={(e) => {
                          const next = [...draft.weatherDefaults];
                          next[idx] = { ...w, city: e.target.value };
                          setDraft({ ...draft, weatherDefaults: next });
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          step="0.0001"
                          className={inputCls}
                          value={w.lat}
                          placeholder="Lat"
                          onChange={(e) => {
                            const next = [...draft.weatherDefaults];
                            next[idx] = { ...w, lat: Number(e.target.value) || 0 };
                            setDraft({ ...draft, weatherDefaults: next });
                          }}
                        />
                        <input
                          type="number"
                          step="0.0001"
                          className={inputCls}
                          value={w.lng}
                          placeholder="Lng"
                          onChange={(e) => {
                            const next = [...draft.weatherDefaults];
                            next[idx] = { ...w, lng: Number(e.target.value) || 0 };
                            setDraft({ ...draft, weatherDefaults: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SERVICIOS & PRECIOS */}
          {activeTab === 'servicios' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-emerald-400 uppercase tracking-wider">
                  Servicios Y Tarifas (RD$)
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      services: [
                        ...draft.services,
                        {
                          id: `srv_${Date.now()}`,
                          title: 'Nuevo Servicio',
                          description: 'Descripción del servicio.',
                          price: 'RD$ 5,000',
                          icon: '✨',
                          whatsappMessage: 'Hola, quiero cotizar este servicio.',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Servicio</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draft.services.map((srv, idx) => (
                  <div key={srv.id} className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-sky-400 font-bold">Servicio #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({ ...draft, services: draft.services.filter((s) => s.id !== srv.id) })
                        }
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      <div className="col-span-3">
                        <label className={labelCls}>Título</label>
                        <input
                          className={inputCls}
                          value={srv.title}
                          onChange={(e) => {
                            const next = [...draft.services];
                            next[idx] = { ...srv, title: e.target.value };
                            setDraft({ ...draft, services: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Icono</label>
                        <input
                          className={inputCls}
                          value={srv.icon}
                          onChange={(e) => {
                            const next = [...draft.services];
                            next[idx] = { ...srv, icon: e.target.value };
                            setDraft({ ...draft, services: next });
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelCls}>Precio Desde</label>
                        <input
                          className={inputCls}
                          value={srv.price}
                          onChange={(e) => {
                            const next = [...draft.services];
                            next[idx] = { ...srv, price: e.target.value };
                            setDraft({ ...draft, services: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Hasta (Opcional)</label>
                        <input
                          className={inputCls}
                          value={srv.untilPrice || ''}
                          placeholder="Ej: RD$ 10,000"
                          onChange={(e) => {
                            const next = [...draft.services];
                            next[idx] = { ...srv, untilPrice: e.target.value || undefined };
                            setDraft({ ...draft, services: next });
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Descripción</label>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={srv.description}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...srv, description: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>Mensaje Predeterminado WhatsApp</label>
                      <input
                        className={inputCls}
                        value={srv.whatsappMessage}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...srv, whatsappMessage: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: GALERÍA 8K (FOTOS Y VIDEOS) */}
          {activeTab === 'galeria' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-rose-400 uppercase tracking-wider">
                  Diapositivas Del Carrusel Multimedia (Fotos, Videos & Reels)
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      carouselSlides: [
                        ...draft.carouselSlides,
                        {
                          id: `slide_${Date.now()}`,
                          type: 'image',
                          src: '',
                          badge: 'NUEVO DESTACADO',
                          badgeBg: '#1d6be8',
                          title: 'Nuevo Contenido Multimedia',
                          description: 'Descripción del video o fotografía.',
                          thumbIcon: '📸',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir Foto o Video</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.carouselSlides.map((slide, idx) => (
                  <div key={slide.id} className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-amber-400">
                        Slide #{idx + 1} ({slide.type.toUpperCase()})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const next = [...draft.carouselSlides];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            setDraft({ ...draft, carouselSlides: next });
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-30"
                          title="Subir"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.carouselSlides.length - 1}
                          onClick={() => {
                            const next = [...draft.carouselSlides];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            setDraft({ ...draft, carouselSlides: next });
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-30"
                          title="Bajar"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              carouselSlides: draft.carouselSlides.filter((s) => s.id !== slide.id),
                            })
                          }
                          className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-600 hover:text-white"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>Tipo de Medio</label>
                        <select
                          className={inputCls}
                          value={slide.type}
                          onChange={(e) => {
                            const next = [...draft.carouselSlides];
                            next[idx] = { ...slide, type: e.target.value as 'video' | 'image' | 'reel' };
                            setDraft({ ...draft, carouselSlides: next });
                          }}
                        >
                          <option value="video">Video (Drive / Embed)</option>
                          <option value="image">Fotografía (URL o Subida)</option>
                          <option value="reel">Reel Vertical (Instagram)</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Etiqueta (Badge)</label>
                        <input
                          className={inputCls}
                          value={slide.badge}
                          onChange={(e) => {
                            const next = [...draft.carouselSlides];
                            next[idx] = { ...slide, badge: e.target.value };
                            setDraft({ ...draft, carouselSlides: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Título</label>
                        <input
                          className={inputCls}
                          value={slide.title}
                          onChange={(e) => {
                            const next = [...draft.carouselSlides];
                            next[idx] = { ...slide, title: e.target.value };
                            setDraft({ ...draft, carouselSlides: next });
                          }}
                        />
                      </div>
                    </div>

                    {slide.type === 'image' ? (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div className="md:col-span-2">
                          <label className={labelCls}>URL de Imagen o Archivo Subido</label>
                          <input
                            className={inputCls}
                            value={slide.src || ''}
                            placeholder="https://... o sube una foto"
                            onChange={(e) => {
                              const next = [...draft.carouselSlides];
                              next[idx] = { ...slide, src: e.target.value };
                              setDraft({ ...draft, carouselSlides: next });
                            }}
                          />
                        </div>
                        <label className="cursor-pointer inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-2 px-3 rounded-xl">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingKey === slide.id ? 'Subiendo...' : 'Subir Foto'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(slide.id, e.target.files?.[0], (url) => {
                                const next = [...draft.carouselSlides];
                                next[idx] = { ...slide, src: url };
                                setDraft({ ...draft, carouselSlides: next });
                              })
                            }
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>URL Reproductor / Embed</label>
                          <input
                            className={inputCls}
                            value={slide.previewUrl || ''}
                            onChange={(e) => {
                              const next = [...draft.carouselSlides];
                              next[idx] = { ...slide, previewUrl: e.target.value };
                              setDraft({ ...draft, carouselSlides: next });
                            }}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Enlace Directo (Opcional)</label>
                          <input
                            className={inputCls}
                            value={slide.directUrl || ''}
                            onChange={(e) => {
                              const next = [...draft.carouselSlides];
                              next[idx] = { ...slide, directUrl: e.target.value };
                              setDraft({ ...draft, carouselSlides: next });
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className={labelCls}>Descripción</label>
                      <input
                        className={inputCls}
                        value={slide.description}
                        onChange={(e) => {
                          const next = [...draft.carouselSlides];
                          next[idx] = { ...slide, description: e.target.value };
                          setDraft({ ...draft, carouselSlides: next });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: NOTICIAS, TV EN VIVO, G&S RADIO & HISTORIAS */}
          {activeTab === 'noticias_tv' && (
            <div className="space-y-8">
              {/* G&S Radio Studio */}
              <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3">
                <h3 className="text-sm font-black text-rose-400 uppercase tracking-wider">
                  Cabina G&S Radio TV
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Título</label>
                    <input
                      className={inputCls}
                      value={draft.gsRadio.title}
                      onChange={(e) => setDraft({ ...draft, gsRadio: { ...draft.gsRadio, title: e.target.value } })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Foto de Cabina (URL o Subir)</label>
                    <div className="flex gap-2">
                      <input
                        className={inputCls}
                        value={draft.gsRadio.studioImageUrl}
                        onChange={(e) =>
                          setDraft({ ...draft, gsRadio: { ...draft.gsRadio, studioImageUrl: e.target.value } })
                        }
                      />
                      <label className="cursor-pointer inline-flex items-center gap-1 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3 rounded-xl shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload('studio', e.target.files?.[0], (url) =>
                              setDraft({ ...draft, gsRadio: { ...draft.gsRadio, studioImageUrl: url } })
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Descripción de Cabina</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={draft.gsRadio.description}
                    onChange={(e) => setDraft({ ...draft, gsRadio: { ...draft.gsRadio, description: e.target.value } })}
                  />
                </div>
              </div>

              {/* News Portals */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-sky-400 uppercase tracking-wider">
                    Portales de Noticias
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        newsPortals: [
                          ...draft.newsPortals,
                          {
                            id: `news_${Date.now()}`,
                            title: 'Nueva Noticia / Portal',
                            category: '🇩🇴 Actualidad',
                            description: 'Resumen de la noticia.',
                            url: 'https://listindiario.com/',
                            imageUrl: '',
                            ctaText: 'Leer más',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Noticia
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.newsPortals.map((news, idx) => (
                    <div key={news.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono text-sky-400">Noticia #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              newsPortals: draft.newsPortals.filter((n) => n.id !== news.id),
                            })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <input
                        className={inputCls}
                        value={news.title}
                        placeholder="Título"
                        onChange={(e) => {
                          const next = [...draft.newsPortals];
                          next[idx] = { ...news, title: e.target.value };
                          setDraft({ ...draft, newsPortals: next });
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          className={inputCls}
                          value={news.category}
                          placeholder="Categoría"
                          onChange={(e) => {
                            const next = [...draft.newsPortals];
                            next[idx] = { ...news, category: e.target.value };
                            setDraft({ ...draft, newsPortals: next });
                          }}
                        />
                        <input
                          className={inputCls}
                          value={news.url}
                          placeholder="Enlace URL"
                          onChange={(e) => {
                            const next = [...draft.newsPortals];
                            next[idx] = { ...news, url: e.target.value };
                            setDraft({ ...draft, newsPortals: next });
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          className={inputCls}
                          value={news.imageUrl}
                          placeholder="Imagen URL"
                          onChange={(e) => {
                            const next = [...draft.newsPortals];
                            next[idx] = { ...news, imageUrl: e.target.value };
                            setDraft({ ...draft, newsPortals: next });
                          }}
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1 bg-sky-600 text-white text-xs font-bold px-3 rounded-xl shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(news.id, e.target.files?.[0], (url) => {
                                const next = [...draft.newsPortals];
                                next[idx] = { ...news, imageUrl: url };
                                setDraft({ ...draft, newsPortals: next });
                              })
                            }
                          />
                        </label>
                      </div>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={news.description}
                        onChange={(e) => {
                          const next = [...draft.newsPortals];
                          next[idx] = { ...news, description: e.target.value };
                          setDraft({ ...draft, newsPortals: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* TV Channels */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-emerald-400 uppercase tracking-wider">
                    Canales de TV en Vivo
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        tvChannels: [
                          ...draft.tvChannels,
                          {
                            id: `tv_${Date.now()}`,
                            name: 'Nuevo Canal TV',
                            channel: 'Canal HD',
                            description: 'Transmisión en directo.',
                            url: 'https://',
                            imageUrl: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Canal
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {draft.tvChannels.map((ch, idx) => (
                    <div key={ch.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2.5">
                      <div className="flex justify-between">
                        <span className="text-xs font-mono text-emerald-400">TV #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, tvChannels: draft.tvChannels.filter((c) => c.id !== ch.id) })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <input
                        className={inputCls}
                        value={ch.name}
                        placeholder="Nombre del Canal"
                        onChange={(e) => {
                          const next = [...draft.tvChannels];
                          next[idx] = { ...ch, name: e.target.value };
                          setDraft({ ...draft, tvChannels: next });
                        }}
                      />
                      <input
                        className={inputCls}
                        value={ch.channel}
                        placeholder="Frecuencia / Canal"
                        onChange={(e) => {
                          const next = [...draft.tvChannels];
                          next[idx] = { ...ch, channel: e.target.value };
                          setDraft({ ...draft, tvChannels: next });
                        }}
                      />
                      <input
                        className={inputCls}
                        value={ch.url}
                        placeholder="URL Señal en Vivo"
                        onChange={(e) => {
                          const next = [...draft.tvChannels];
                          next[idx] = { ...ch, url: e.target.value };
                          setDraft({ ...draft, tvChannels: next });
                        }}
                      />
                      <div className="flex gap-2">
                        <input
                          className={inputCls}
                          value={ch.imageUrl}
                          placeholder="Imagen URL"
                          onChange={(e) => {
                            const next = [...draft.tvChannels];
                            next[idx] = { ...ch, imageUrl: e.target.value };
                            setDraft({ ...draft, tvChannels: next });
                          }}
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1 bg-sky-600 text-white text-xs font-bold px-2.5 rounded-xl shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(ch.id, e.target.files?.[0], (url) => {
                                const next = [...draft.tvChannels];
                                next[idx] = { ...ch, imageUrl: url };
                                setDraft({ ...draft, tvChannels: next });
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stories & Special Programs */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-rose-400 uppercase tracking-wider">
                    Historias & Programas Especiales
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        stories: [
                          ...draft.stories,
                          {
                            id: `story_${Date.now()}`,
                            badge: 'PROGRAMA ESPECIAL',
                            title: 'Nuevo Segmento',
                            description: 'Descripción del programa especial.',
                            highlightQuote: '',
                            bullets: [],
                            ctaText: 'Ver Ahora',
                            ctaUrl: 'https://www.youtube.com/@gysradiotv2027',
                            imageUrl: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Segmento
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.stories.map((st, idx) => (
                    <div key={st.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2.5">
                      <div className="flex justify-between">
                        <span className="text-xs font-mono text-rose-400">Segmento #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, stories: draft.stories.filter((item) => item.id !== st.id) })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <input
                        className={inputCls}
                        value={st.title}
                        placeholder="Título"
                        onChange={(e) => {
                          const next = [...draft.stories];
                          next[idx] = { ...st, title: e.target.value };
                          setDraft({ ...draft, stories: next });
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          className={inputCls}
                          value={st.badge}
                          placeholder="Badge"
                          onChange={(e) => {
                            const next = [...draft.stories];
                            next[idx] = { ...st, badge: e.target.value };
                            setDraft({ ...draft, stories: next });
                          }}
                        />
                        <input
                          className={inputCls}
                          value={st.ctaUrl}
                          placeholder="URL Enlace"
                          onChange={(e) => {
                            const next = [...draft.stories];
                            next[idx] = { ...st, ctaUrl: e.target.value };
                            setDraft({ ...draft, stories: next });
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          className={inputCls}
                          value={st.imageUrl}
                          placeholder="Imagen URL"
                          onChange={(e) => {
                            const next = [...draft.stories];
                            next[idx] = { ...st, imageUrl: e.target.value };
                            setDraft({ ...draft, stories: next });
                          }}
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1 bg-sky-600 text-white text-xs font-bold px-2.5 rounded-xl shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(st.id, e.target.files?.[0], (url) => {
                                const next = [...draft.stories];
                                next[idx] = { ...st, imageUrl: url };
                                setDraft({ ...draft, stories: next });
                              })
                            }
                          />
                        </label>
                      </div>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={st.description}
                        onChange={(e) => {
                          const next = [...draft.stories];
                          next[idx] = { ...st, description: e.target.value };
                          setDraft({ ...draft, stories: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Articles */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-cyan-400 uppercase tracking-wider">
                    Artículos de Tecnología & Zona Tech
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        techArticles: [
                          ...draft.techArticles,
                          {
                            id: `tech_${Date.now()}`,
                            tag: 'Innovación',
                            title: 'Nuevo Artículo Tech',
                            desc: 'Descripción breve del artículo.',
                            link: 'https://',
                            imageUrl: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-cyan-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Artículo
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {draft.techArticles.map((art, idx) => (
                    <div key={art.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-mono text-cyan-400">{art.tag}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, techArticles: draft.techArticles.filter((a) => a.id !== art.id) })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <input
                        className={inputCls}
                        value={art.title}
                        placeholder="Título"
                        onChange={(e) => {
                          const next = [...draft.techArticles];
                          next[idx] = { ...art, title: e.target.value };
                          setDraft({ ...draft, techArticles: next });
                        }}
                      />
                      <input
                        className={inputCls}
                        value={art.link}
                        placeholder="URL"
                        onChange={(e) => {
                          const next = [...draft.techArticles];
                          next[idx] = { ...art, link: e.target.value };
                          setDraft({ ...draft, techArticles: next });
                        }}
                      />
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={art.desc}
                        onChange={(e) => {
                          const next = [...draft.techArticles];
                          next[idx] = { ...art, desc: e.target.value };
                          setDraft({ ...draft, techArticles: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Faith Reflections */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-amber-300 uppercase tracking-wider">
                    Reflexiones y Fe
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        faithReflections: [
                          ...draft.faithReflections,
                          {
                            id: `faith_${Date.now()}`,
                            verse: 'Salmos 121:1-2',
                            theme: 'Protección y Fe',
                            quote: 'Alzaré mis ojos a los montes; ¿de dónde vendrá mi socorro?',
                            imageUrl: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-amber-500 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Reflexión
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {draft.faithReflections.map((f, idx) => (
                    <div key={f.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-mono text-amber-300">{f.verse}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              faithReflections: draft.faithReflections.filter((item) => item.id !== f.id),
                            })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <input
                        className={inputCls}
                        value={f.verse}
                        placeholder="Versículo"
                        onChange={(e) => {
                          const next = [...draft.faithReflections];
                          next[idx] = { ...f, verse: e.target.value };
                          setDraft({ ...draft, faithReflections: next });
                        }}
                      />
                      <input
                        className={inputCls}
                        value={f.theme}
                        placeholder="Tema"
                        onChange={(e) => {
                          const next = [...draft.faithReflections];
                          next[idx] = { ...f, theme: e.target.value };
                          setDraft({ ...draft, faithReflections: next });
                        }}
                      />
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={f.quote}
                        onChange={(e) => {
                          const next = [...draft.faithReflections];
                          next[idx] = { ...f, quote: e.target.value };
                          setDraft({ ...draft, faithReflections: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: DIRECTORIO DE ARTISTAS */}
          {activeTab === 'artistas' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                  Directorio de Artistas ({draft.artists.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      artists: [
                        {
                          id: `art_${Date.now()}`,
                          name: 'Nuevo Artista',
                          countryCode: 'RD',
                          genreId: 'urbano',
                          genreName: 'Urbano / DemBow',
                          link: 'https://www.ouvir-musica.com/web/enladisco.com/',
                        },
                        ...draft.artists,
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  <Plus className="w-3.5 h-3.5" /> Añadir Artista
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {draft.artists.map((art, idx) => (
                  <div key={art.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{art.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({ ...draft, artists: draft.artists.filter((a) => a.id !== art.id) })
                        }
                        className="text-xs text-rose-400 hover:underline"
                      >
                        Eliminar
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        className={inputCls}
                        value={art.name}
                        placeholder="Nombre"
                        onChange={(e) => {
                          const next = [...draft.artists];
                          next[idx] = { ...art, name: e.target.value };
                          setDraft({ ...draft, artists: next });
                        }}
                      />
                      <input
                        className={inputCls}
                        value={art.countryCode}
                        placeholder="País (RD, PR...)"
                        onChange={(e) => {
                          const next = [...draft.artists];
                          next[idx] = { ...art, countryCode: e.target.value };
                          setDraft({ ...draft, artists: next });
                        }}
                      />
                      <select
                        className={inputCls}
                        value={art.genreId}
                        onChange={(e) => {
                          const next = [...draft.artists];
                          next[idx] = {
                            ...art,
                            genreId: e.target.value as 'urbano' | 'bachata' | 'salsa',
                          };
                          setDraft({ ...draft, artists: next });
                        }}
                      >
                        <option value="urbano">Urbano</option>
                        <option value="bachata">Bachata / Merengue</option>
                        <option value="salsa">Salsa / Pop</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        className={inputCls}
                        value={art.genreName}
                        placeholder="Etiqueta de género"
                        onChange={(e) => {
                          const next = [...draft.artists];
                          next[idx] = { ...art, genreName: e.target.value };
                          setDraft({ ...draft, artists: next });
                        }}
                      />
                      <input
                        className={inputCls}
                        value={art.link}
                        placeholder="URL Musical"
                        onChange={(e) => {
                          const next = [...draft.artists];
                          next[idx] = { ...art, link: e.target.value };
                          setDraft({ ...draft, artists: next });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: GLOBO 3D, PORTAFOLIO & FAQ */}
          {activeTab === 'mundo_portafolio' && (
            <div className="space-y-8">
              {/* Globe Locations */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-sky-400 uppercase tracking-wider">
                    Marcadores En Vivo Del Globo Google Earth
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        globeLocations: [
                          ...draft.globeLocations,
                          {
                            id: `loc_${Date.now()}`,
                            name: 'Nueva Ciudad / País',
                            code: 'RD',
                            lat: 18.5,
                            lng: -69.9,
                            desc: 'Cobertura internacional en vivo.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-sky-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Marcador
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {draft.globeLocations.map((loc, idx) => (
                    <div key={loc.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white">{loc.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              globeLocations: draft.globeLocations.filter((l) => l.id !== loc.id),
                            })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        <input
                          className={`${inputCls} col-span-2`}
                          value={loc.name}
                          placeholder="Nombre"
                          onChange={(e) => {
                            const next = [...draft.globeLocations];
                            next[idx] = { ...loc, name: e.target.value };
                            setDraft({ ...draft, globeLocations: next });
                          }}
                        />
                        <input
                          type="number"
                          step="0.01"
                          className={inputCls}
                          value={loc.lat}
                          placeholder="Lat"
                          onChange={(e) => {
                            const next = [...draft.globeLocations];
                            next[idx] = { ...loc, lat: Number(e.target.value) || 0 };
                            setDraft({ ...draft, globeLocations: next });
                          }}
                        />
                        <input
                          type="number"
                          step="0.01"
                          className={inputCls}
                          value={loc.lng}
                          placeholder="Lng"
                          onChange={(e) => {
                            const next = [...draft.globeLocations];
                            next[idx] = { ...loc, lng: Number(e.target.value) || 0 };
                            setDraft({ ...draft, globeLocations: next });
                          }}
                        />
                      </div>
                      <input
                        className={inputCls}
                        value={loc.desc}
                        onChange={(e) => {
                          const next = [...draft.globeLocations];
                          next[idx] = { ...loc, desc: e.target.value };
                          setDraft({ ...draft, globeLocations: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Portfolio Works */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                    Portafolio De Trabajos
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        portfolioWorks: [
                          ...draft.portfolioWorks,
                          {
                            id: `port_${Date.now()}`,
                            title: 'Nuevo Proyecto',
                            category: 'eventos',
                            categoryLabel: 'Eventos',
                            description: 'Descripción del trabajo realizado.',
                            gradient: 'from-rose-600 to-amber-500',
                            icon: '🎬',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-amber-500 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Proyecto
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {draft.portfolioWorks.map((p, idx) => (
                    <div key={p.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-bold text-white">{p.title}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              portfolioWorks: draft.portfolioWorks.filter((item) => item.id !== p.id),
                            })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          className={inputCls}
                          value={p.title}
                          onChange={(e) => {
                            const next = [...draft.portfolioWorks];
                            next[idx] = { ...p, title: e.target.value };
                            setDraft({ ...draft, portfolioWorks: next });
                          }}
                        />
                        <input
                          className={inputCls}
                          value={p.categoryLabel}
                          onChange={(e) => {
                            const next = [...draft.portfolioWorks];
                            next[idx] = { ...p, categoryLabel: e.target.value };
                            setDraft({ ...draft, portfolioWorks: next });
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          className={inputCls}
                          value={p.imgUrl || ''}
                          placeholder="Foto del proyecto (opcional)"
                          onChange={(e) => {
                            const next = [...draft.portfolioWorks];
                            next[idx] = { ...p, imgUrl: e.target.value || undefined };
                            setDraft({ ...draft, portfolioWorks: next });
                          }}
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1 bg-sky-600 text-white text-xs font-bold px-2.5 rounded-xl shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(p.id, e.target.files?.[0], (url) => {
                                const next = [...draft.portfolioWorks];
                                next[idx] = { ...p, imgUrl: url };
                                setDraft({ ...draft, portfolioWorks: next });
                              })
                            }
                          />
                        </label>
                      </div>
                      <input
                        className={inputCls}
                        value={p.description}
                        onChange={(e) => {
                          const next = [...draft.portfolioWorks];
                          next[idx] = { ...p, description: e.target.value };
                          setDraft({ ...draft, portfolioWorks: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Allies */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-cyan-400 uppercase tracking-wider">
                    Aliados Comerciales Recomendados
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        allies: [
                          ...draft.allies,
                          {
                            id: `ally_${Date.now()}`,
                            title: 'Nuevo Aliado',
                            desc: 'Descripción del servicio aliado.',
                            icon: '🤝',
                            tag: 'Alianza',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-cyan-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir Aliado
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {draft.allies.map((al, idx) => (
                    <div key={al.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-bold text-white">{al.title}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, allies: draft.allies.filter((item) => item.id !== al.id) })
                          }
                          className="text-xs text-rose-400"
                        >
                          Eliminar
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          className={`${inputCls} col-span-2`}
                          value={al.title}
                          onChange={(e) => {
                            const next = [...draft.allies];
                            next[idx] = { ...al, title: e.target.value };
                            setDraft({ ...draft, allies: next });
                          }}
                        />
                        <input
                          className={inputCls}
                          value={al.tag}
                          onChange={(e) => {
                            const next = [...draft.allies];
                            next[idx] = { ...al, tag: e.target.value };
                            setDraft({ ...draft, allies: next });
                          }}
                        />
                      </div>
                      <input
                        className={inputCls}
                        value={al.desc}
                        onChange={(e) => {
                          const next = [...draft.allies];
                          next[idx] = { ...al, desc: e.target.value };
                          setDraft({ ...draft, allies: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQs */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-emerald-400 uppercase tracking-wider">
                    Preguntas Frecuentes (FAQ)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        faqs: [
                          ...draft.faqs,
                          {
                            id: `faq_${Date.now()}`,
                            question: '¿Nueva pregunta frecuente?',
                            answer: 'Respuesta detallada.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir FAQ
                  </button>
                </div>

                <div className="space-y-2.5">
                  {draft.faqs.map((f, idx) => (
                    <div key={f.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex justify-between gap-2">
                        <input
                          className={inputCls}
                          value={f.question}
                          onChange={(e) => {
                            const next = [...draft.faqs];
                            next[idx] = { ...f, question: e.target.value };
                            setDraft({ ...draft, faqs: next });
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, faqs: draft.faqs.filter((item) => item.id !== f.id) })
                          }
                          className="p-2 rounded-xl bg-rose-500/20 text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={f.answer}
                        onChange={(e) => {
                          const next = [...draft.faqs];
                          next[idx] = { ...f, answer: e.target.value };
                          setDraft({ ...draft, faqs: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: COMENTARIOS Y MENSAJES RECIBIDOS */}
          {activeTab === 'comunidad' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Comments Moderation */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                  Comentarios Publicados ({adminComments.length})
                </h3>
                {adminComments.length === 0 && (
                  <p className="text-xs text-slate-500">No hay comentarios registrados todavía.</p>
                )}
                <div className="space-y-2.5">
                  {adminComments.map((c) => (
                    <div key={c.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">{c.name}</div>
                          <div className="text-[11px] text-slate-400">{c.role} · {c.date}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCommentApproval(c.id, !c.approved)}
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                              c.approved
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {c.approved ? 'Visible' : 'Oculto'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteComment(c.id)}
                            className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400"
                            aria-label="Eliminar comentario"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300">{c.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inquiries Inbox */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-sky-400 uppercase tracking-wider">
                  Mensajes Recibidos Del Formulario ({inquiries.length})
                </h3>
                {inquiries.length === 0 && (
                  <p className="text-xs text-slate-500">Bandeja vacía. Los mensajes del formulario aparecerán aquí.</p>
                )}
                <div className="space-y-2.5">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">{inq.name}</div>
                          <div className="text-[11px] text-sky-400">
                            {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteInquiry(inq.id)}
                          className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400"
                          aria-label="Eliminar mensaje"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-300">{inq.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
