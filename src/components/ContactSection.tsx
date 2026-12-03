import React, { useState, useMemo } from 'react';
import { Mail, MessageCircle, Send, CheckCircle2, PhoneCall, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatPhoneLink, formatWhatsAppLink, safeUrl } from '../utils/urlSafety';
import { Card4D } from './Card4D';

export const ContactSection: React.FC = () => {
  const { siteData } = useSiteContent();
  const { contact, management } = siteData;

  const [waName, setWaName] = useState('');
  const [waService, setWaService] = useState('Publicidad en la emisora');
  const [waMessage, setWaMessage] = useState('');
  const [waNotice, setWaNotice] = useState('');

  const [emailName, setEmailName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [emailPhone, setEmailPhone] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);

  const liveWhatsAppUrl = useMemo(() => {
    const cleanName = waName.trim() || 'Visitante';
    const message = `Hola Seballo Productions, mi nombre es ${cleanName}. Me interesa: ${waService}.${waMessage.trim() ? ` Detalles: ${waMessage.trim()}` : ''}`;
    return formatWhatsAppLink(contact.radioPhone, message);
  }, [waName, waService, waMessage, contact.radioPhone]);

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waName.trim()) {
      setWaNotice('Por favor escribe tu nombre para preparar el mensaje.');
      return;
    }
    setWaNotice('Tu enlace directo de WhatsApp está listo. Haz clic abajo para enviarlo a cabina.');
    const anchor = document.createElement('a');
    anchor.href = safeUrl(liveWhatsAppUrl);
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailName.trim() || !emailAddress.trim() || !emailMessage.trim()) {
      setEmailError('Por favor completa tu nombre, correo válido y el mensaje.');
      return;
    }

    setIsSubmittingEmail(true);
    setEmailError('');

    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: emailName.trim(),
          email: emailAddress.trim(),
          phone: emailPhone.trim(),
          message: emailMessage.trim(),
        }),
      });

      if (!resp.ok) {
        const err = (await resp.json()) as { error?: string };
        setEmailError(err.error || 'No se pudo enviar el mensaje.');
        return;
      }

      setEmailSent(true);
      setEmailName('');
      setEmailAddress('');
      setEmailPhone('');
      setEmailMessage('');
    } catch {
      setEmailError('Error de conexión al enviar tu mensaje.');
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  return (
    <section id="contacto" className="w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-rose-400 mb-1">
            <PhoneCall className="w-4 h-4" />
            <span>CANALES DE COMUNICACIÓN</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
            Escríbenos O Llama Directamente
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Emisora Seballo Productions: <b className="text-white">{contact.radioPhoneDisplay}</b> · Desarrollador {management.company}: <b className="text-amber-300">{management.phoneDisplay}</b>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={formatPhoneLink(contact.radioPhone)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Emisora: {contact.radioPhoneDisplay}</span>
          </a>
          <a
            href={formatPhoneLink(management.phoneRaw)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-400/30 text-xs font-bold transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{management.company}: {management.phoneDisplay}</span>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form 1: WhatsApp */}
        <Card4D
          intensity={3}
          glowColor="rgba(16, 185, 129, 0.22)"
          className="bg-gradient-to-br from-slate-900 to-[#0e271e] border border-emerald-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-['Unbounded',sans-serif]">
                  Contacto Por WhatsApp
                </h3>
                <div className="text-xs text-emerald-300 font-medium">
                  Seballo Productions ({contact.radioPhoneDisplay})
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Para cualquier consulta de la emisora, pautas o eventos, completa los datos y envía directo a nuestra cabina.
            </p>

            {waNotice && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold space-y-2">
                <div>{waNotice}</div>
                <a
                  href={safeUrl(liveWhatsAppUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline font-bold text-white"
                >
                  Abrir chat de WhatsApp ahora
                </a>
              </div>
            )}

            <form onSubmit={handleWhatsAppSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Tu Nombre *</label>
                <input
                  type="text"
                  required
                  value={waName}
                  onChange={(e) => setWaName(e.target.value)}
                  placeholder="Ej: María Rodríguez"
                  className="w-full bg-slate-950 border border-white/15 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">¿Qué necesitas?</label>
                <select
                  value={waService}
                  onChange={(e) => setWaService(e.target.value)}
                  className="w-full bg-slate-950 border border-white/15 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                >
                  <option value="Publicidad en la emisora">Publicidad en la emisora</option>
                  <option value="Producción de eventos">Producción de eventos</option>
                  <option value="Transmisión en vivo">Transmisión en vivo</option>
                  <option value="Cobertura de foto y video">Cobertura de foto y video</option>
                  <option value="Promoción de tema musical">Promoción de tema musical</option>
                  <option value="Consulta de programación">Consulta de programación</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Mensaje o Detalles (Opcional)</label>
                <textarea
                  rows={3}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Cuéntanos fecha, lugar o lo que tengas en mente..."
                  className="w-full bg-slate-950 border border-white/15 focus:border-emerald-500 rounded-xl p-3 text-xs text-white placeholder-slate-500 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-emerald-600/30 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar Directo por WhatsApp</span>
              </button>
            </form>
          </div>

          <div className="mt-5 pt-4 border-t border-emerald-500/20 text-[11px] text-emerald-400/90 flex items-center justify-between">
            <span>Emisora: {contact.radioPhoneDisplay}</span>
            <span>Atención 24/7</span>
          </div>
        </Card4D>

        {/* Form 2: Direct Server Inquiry */}
        <Card4D
          intensity={3}
          glowColor="rgba(56, 189, 248, 0.22)"
          className="bg-gradient-to-br from-slate-900 to-[#121c38] border border-sky-400/30 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-sky-500/25">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-['Unbounded',sans-serif]">
                  Mensaje Directo Al Portal
                </h3>
                <div className="text-xs text-sky-300 font-medium">Cotizaciones formales y propuestas</div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Tu mensaje se guarda directamente en la bandeja del panel de administración para darte seguimiento personalizado.
            </p>

            {emailSent && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>¡Mensaje recibido y guardado! Te responderemos muy pronto.</span>
              </div>
            )}

            {emailError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                {emailError}
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Tu Nombre *</label>
                <input
                  type="text"
                  required
                  value={emailName}
                  onChange={(e) => setEmailName(e.target.value)}
                  placeholder="Ej: Juan Pérez"
                  className="w-full bg-slate-950 border border-white/15 focus:border-sky-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Tu Correo *</label>
                  <input
                    type="email"
                    required
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="tucorreo@ejemplo.com"
                    className="w-full bg-slate-950 border border-white/15 focus:border-sky-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Teléfono (Opcional)</label>
                  <input
                    type="tel"
                    value={emailPhone}
                    onChange={(e) => setEmailPhone(e.target.value)}
                    placeholder="809-000-0000"
                    className="w-full bg-slate-950 border border-white/15 focus:border-sky-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Mensaje *</label>
                <textarea
                  rows={3}
                  required
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="¿En qué te podemos ayudar?"
                  className="w-full bg-slate-950 border border-white/15 focus:border-sky-500 rounded-xl p-3 text-xs text-white placeholder-slate-500 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingEmail}
                className="w-full inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-sky-600/30 transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmittingEmail ? 'Enviando...' : 'Enviar Mensaje'}</span>
              </button>
            </form>
          </div>

          <div className="mt-5 pt-4 border-t border-sky-500/20 text-[11px] text-sky-400/90 flex items-center justify-between">
            <span>Correo: {contact.email}</span>
            <span>Respuesta en &lt; 24h</span>
          </div>
        </Card4D>
      </div>
    </section>
  );
};
