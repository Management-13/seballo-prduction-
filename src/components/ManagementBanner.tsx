import React from 'react';
import { Phone, ShieldCheck, MessageCircle, SlidersHorizontal, Radio } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatPhoneLink, formatWhatsAppLink, safeUrl } from '../utils/urlSafety';

export const ManagementBanner: React.FC = () => {
  const { siteData, openAdminPanel, isAdminAuthenticated } = useSiteContent();
  const { management, contact } = siteData;

  return (
    <div className="w-full bg-gradient-to-r from-amber-500/12 via-slate-950/90 to-sky-500/12 border-b border-amber-400/25 py-2.5 px-4">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3 text-center lg:text-left">
        
        {/* Left: Developer / Management Tech Geo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20 shrink-0">
            <ShieldCheck className="w-5 h-5 text-slate-950" />
          </div>
          <div className="leading-tight">
            <div className="text-[11px] uppercase tracking-wider font-extrabold text-amber-300">
              {management.label} · {management.company}
            </div>
            <div className="text-xs sm:text-sm font-bold text-white flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="text-slate-300 font-medium">{management.roleLabel}:</span>
              <a
                href={formatPhoneLink(management.phoneRaw)}
                className="text-amber-300 hover:text-amber-200 font-mono font-extrabold tracking-wide"
              >
                {management.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        {/* Center / Right: Seballo Productions Emisora Direct Line + Admin Panel Launcher */}
        <div className="flex items-center flex-wrap justify-center gap-2.5">
          <a
            href={formatPhoneLink(contact.radioPhone)}
            className="inline-flex items-center gap-2 bg-slate-900/90 border border-rose-500/35 hover:border-rose-400 px-3.5 py-1.5 rounded-full text-xs text-white transition-colors whitespace-nowrap shrink-0"
            title="Llamar a Seballo Productions (Emisora)"
          >
            <Radio className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-slate-300">Emisora Seballo Productions:</span>
            <span className="font-mono font-bold text-rose-300">{contact.radioPhoneDisplay}</span>
          </a>

          <a
            href={safeUrl(formatWhatsAppLink(management.phoneRaw, 'Hola Management Tech Geo, me comunico desde el portal web.'))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Tech Geo</span>
          </a>

          <a
            href={formatPhoneLink(management.phoneRaw)}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{management.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={openAdminPanel}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full border transition-all whitespace-nowrap shrink-0 ${
              isAdminAuthenticated
                ? 'bg-sky-600 border-sky-400 text-white shadow-md shadow-sky-500/25'
                : 'bg-slate-900/90 hover:bg-slate-800 border-white/15 text-slate-200'
            }`}
            title="Abrir Panel de Control"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isAdminAuthenticated ? 'Panel Activo' : 'Control Panel'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
