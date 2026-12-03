import React from 'react';
import { Radio, Phone, MessageCircle, ArrowUp, Lock } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatPhoneLink, formatWhatsAppLink, safeUrl } from '../utils/urlSafety';

export const Footer: React.FC = () => {
  const { siteData, openAdminPanel, isAdminAuthenticated } = useSiteContent();
  const { management, contact } = siteData;
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full border-t border-white/10 bg-slate-950 pt-14 pb-10 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Brand & Emisora Contact */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-red-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-rose-600/30">
                <Radio className="w-5 h-5" />
              </div>
              <div className="text-lg font-black tracking-tight text-white font-['Unbounded',sans-serif]">
                {contact.brandTitle}<span className="text-rose-500">{contact.brandAccent}</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Ecosistema integral de medios digitales, transmisión radial 24/7 de música clasificación A, producción de eventos, televisión en directo y directorio de artistas.
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-rose-500/25 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                EMISORA & PRODUCCIONES
              </div>
              <div className="text-xs text-slate-200">
                Para cualquier cosa en la emisora llamar a <b className="text-white">Seballo Productions</b>:
              </div>
              <a
                href={formatPhoneLink(contact.radioPhone)}
                className="inline-flex items-center gap-1.5 text-sm font-mono font-extrabold text-rose-300 hover:text-rose-200"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{contact.radioPhoneDisplay}</span>
              </a>
            </div>

            <div className="text-xs text-slate-500">Sede Central: {contact.address}</div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-white font-['Unbounded',sans-serif]">
              Navegación Rápida
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#radio" className="hover:text-white transition-colors">Emisora en Vivo 24/7</a></li>
              <li><a href="#carrusel" className="hover:text-white transition-colors">Galería Multimedia 8K</a></li>
              <li><a href="#artistas" className="hover:text-white transition-colors">Directorio de Artistas</a></li>
              <li><a href="#gs-radio" className="hover:text-white transition-colors">G&S Radio TV</a></li>
              <li><a href="#servicios" className="hover:text-white transition-colors">Servicios & Tarifas RD$</a></li>
              <li><a href="#noticias-multimedios" className="hover:text-white transition-colors">Noticias & TV en Vivo</a></li>
              <li><a href="#mundo" className="hover:text-white transition-colors">Globo Google Earth 4D</a></li>
              <li><a href="#contacto" className="hover:text-white transition-colors">Contacto & Cotizaciones</a></li>
            </ul>
          </div>

          {/* MANAGEMENT TECH GEO CREDIT CARD */}
          <div className="md:col-span-5 bg-gradient-to-br from-slate-900 via-slate-950 to-[#181f33] border-2 border-amber-400/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="border-b border-amber-400/20 pb-3">
              <span className="text-[11px] font-black uppercase tracking-widest text-amber-400 block">
                {management.label}
              </span>
              <span className="text-xl font-extrabold text-white block mt-0.5 tracking-wide">
                {management.company}
              </span>
              <div className="text-xs text-slate-400 mt-0.5">{management.roleLabel}</div>
              <div className="text-xs font-bold text-amber-300 mt-2 flex items-center gap-2">
                <span className="text-slate-400 font-normal">NÚMERO:</span>
                <a
                  href={formatPhoneLink(management.phoneRaw)}
                  className="hover:underline font-mono text-base tracking-wider text-amber-300"
                >
                  {management.phoneDisplay}
                </a>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{management.description}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={safeUrl(formatWhatsAppLink(management.phoneRaw, 'Hola Management Tech Geo, me comunico desde el portal web.'))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Tech Geo</span>
              </a>

              <a
                href={formatPhoneLink(management.phoneRaw)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-bold transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Llamar</span>
              </a>

              <button
                type="button"
                onClick={openAdminPanel}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-400/30 text-xs font-bold transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isAdminAuthenticated ? 'Editar Sitio' : 'Panel Control'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Social Links Row */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-6 border-t border-white/10 text-xs">
          <a
            href={safeUrl(contact.social.youtube)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-red-600 hover:text-white border border-white/10 transition-colors font-semibold"
          >
            YouTube Oficial
          </a>
          <a
            href={safeUrl(contact.social.facebook)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-blue-600 hover:text-white border border-white/10 transition-colors font-semibold"
          >
            Facebook G&S Radio
          </a>
          <a
            href={safeUrl(contact.social.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-pink-600 hover:text-white border border-white/10 transition-colors font-semibold"
          >
            Instagram Producciones
          </a>
          <a
            href={safeUrl(contact.social.portalNews)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-amber-600 hover:text-white border border-white/10 transition-colors font-semibold"
          >
            Portal Publicidad & Noticias
          </a>
          <a
            href={safeUrl(contact.radioWhatsAppUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-emerald-600 hover:text-white border border-white/10 transition-colors font-semibold"
          >
            WhatsApp Cabina ({contact.radioPhoneDisplay})
          </a>
        </div>

        {/* Bottom Legal & Back to Top */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-slate-500">
          <div>
            <p>
              © {currentYear} <b>Seballo Productions</b> ({contact.radioPhoneDisplay}) &amp; <b>G&S Radio TV</b>. Todos los derechos reservados.
            </p>
            <p className="mt-1 text-[11px] text-slate-500 max-w-2xl">
              Desarrollador &amp; Gestión Tecnológica: <b>MANAGEMENT TECH GEO</b> — Teléfono: <b>{management.phoneDisplay}</b>.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-white/10 px-4 py-2 rounded-full transition-colors shrink-0"
          >
            <span>Volver arriba</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
