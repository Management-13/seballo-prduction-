import React from 'react';
import { Radio, Youtube, MessageCircle, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatPhoneLink, safeUrl } from '../utils/urlSafety';
import { Card4D } from './Card4D';

export const GSRadioSection: React.FC = () => {
  const { siteData } = useSiteContent();
  const { gsRadio, contact } = siteData;

  return (
    <section id="gs-radio" className="w-full space-y-6">
      <Card4D
        intensity={3}
        glowColor="rgba(56, 189, 248, 0.16)"
        className="relative rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-br from-[#0c162d] via-slate-900 to-[#060a14] p-6 sm:p-10 shadow-2xl"
      >
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold tracking-wider uppercase">
              <Radio className="w-3.5 h-3.5" />
              <span>{gsRadio.badge}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight font-['Unbounded',sans-serif]">
              {gsRadio.title}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-500 to-sky-400">
                {gsRadio.titleAccent}
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {gsRadio.description}
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-rose-500/25 text-xs text-slate-200 flex flex-wrap items-center gap-2">
              <Phone className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{contact.stationNotice}</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={safeUrl(contact.radioWhatsAppUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-emerald-600/25 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Cabina ({contact.radioPhoneDisplay})</span>
              </a>

              <a
                href={formatPhoneLink(contact.radioPhone)}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Llamar Emisora</span>
              </a>

              <a
                href={safeUrl(gsRadio.youtubeChannelUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-red-600/25 transition-colors"
              >
                <Youtube className="w-4 h-4" />
                <span>YouTube Oficial</span>
              </a>
            </div>
          </div>

          {/* Right Studio Photo */}
          <div className="lg:col-span-5 relative group">
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 relative shadow-2xl bg-slate-950">
              <img
                src={safeUrl(gsRadio.studioImageUrl)}
                alt={gsRadio.studioImageCaption}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

              <div className="absolute bottom-4 inset-x-4 p-3 rounded-xl bg-slate-900/90 border border-white/15 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{gsRadio.studioImageCaption}</div>
                  <div className="text-[10px] text-slate-400">{gsRadio.studioImageSub}</div>
                </div>
                <span className="text-[11px] font-bold text-emerald-400">EN VIVO</span>
              </div>
            </div>
          </div>
        </div>
      </Card4D>

      {/* Program Features Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {gsRadio.features.map((feature) => (
          <Card4D
            key={feature.id}
            glowColor="rgba(56, 189, 248, 0.22)"
            className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-sky-400/50 bg-slate-900/85 p-5 flex flex-col justify-between min-h-[220px] shadow-xl"
          >
            <div className="absolute inset-0 z-0">
              <img
                src={safeUrl(feature.imageUrl)}
                alt={feature.title}
                className="w-full h-full object-cover opacity-25 group-hover:opacity-35 transition-opacity duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
            </div>

            <div className="relative z-10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center text-xl text-white shadow-md">
                {feature.icon}
              </div>
              <h3 className="text-base font-bold text-white font-['Unbounded',sans-serif]">
                {feature.title}
              </h3>
            </div>

            <div className="relative z-10 pt-2">
              <p className="text-xs text-slate-300 line-clamp-3">{feature.description}</p>
              {feature.badge && (
                <div className="mt-3 text-[10px] font-black font-mono text-sky-300 uppercase tracking-wider">
                  {feature.badge}
                </div>
              )}
            </div>
          </Card4D>
        ))}
      </div>
    </section>
  );
};
