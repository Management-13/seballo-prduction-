import React from 'react';
import { Sparkles, MessageCircle, ArrowUpRight, CheckCircle2, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatPhoneLink, formatWhatsAppLink, safeUrl } from '../utils/urlSafety';
import { Card4D } from './Card4D';

export const ServicesAndPricing: React.FC = () => {
  const { siteData } = useSiteContent();
  const { services, contact, management } = siteData;

  return (
    <section id="servicios" className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-emerald-400 mb-1">
            <Sparkles className="w-4 h-4" />
            <span>TARIFAS & COTIZACIONES</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
            Servicios Y Precios Transparentes
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Precios de referencia en Pesos Dominicanos (RD$). Para pautas o servicios en la emisora llama al {contact.radioPhoneDisplay}.
          </p>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-amber-400/30 text-xs">
          <span className="text-slate-400 font-medium">Management:</span>
          <span className="font-bold text-amber-300">{management.company}</span>
          <span className="text-slate-400 font-mono">({management.phoneDisplay})</span>
        </div>
      </div>

      {/* Services Cards Grid with 4D Depth */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {services.map((srv) => {
          const waUrl = formatWhatsAppLink(contact.radioPhone, srv.whatsappMessage);

          return (
            <Card4D
              key={srv.id}
              glowColor="rgba(16, 185, 129, 0.22)"
              className="bg-slate-900/85 border border-white/12 hover:border-sky-400/50 rounded-3xl p-6 flex flex-col justify-between shadow-xl group"
            >
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500/20 to-rose-500/20 border border-white/10 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  {srv.icon}
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-sky-300 transition-colors font-['Unbounded',sans-serif]">
                  {srv.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {srv.description}
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-white/10 space-y-4">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    {srv.untilPrice ? 'Rango de inversión' : 'Inversión desde'}
                  </div>
                  <div className="flex items-baseline gap-1.5 text-2xl font-black text-white font-['Unbounded',sans-serif] mt-0.5 tabular-nums">
                    <span className="text-sky-400">{srv.price}</span>
                    {srv.untilPrice && (
                      <>
                        <span className="text-xs text-slate-400 font-normal">hasta</span>
                        <span className="text-amber-400">{srv.untilPrice}</span>
                      </>
                    )}
                  </div>
                </div>

                <a
                  href={safeUrl(waUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-emerald-600 text-white font-bold text-xs py-3 px-4 rounded-xl transition-colors shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Cotizar por WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>
            </Card4D>
          );
        })}
      </div>

      {/* Direct Line & Alliance Strip */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-white">¿Necesitas coordinar algo en la emisora o cotizar un evento?</div>
            <div className="text-xs text-slate-400">
              Comunícate directo con Seballo Productions al <b className="text-white">{contact.radioPhoneDisplay}</b> o con Management Tech Geo al <b className="text-amber-300">{management.phoneDisplay}</b>.
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <a
            href={formatPhoneLink(contact.radioPhone)}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Emisora: {contact.radioPhoneDisplay}</span>
          </a>
          <a
            href={formatPhoneLink(management.phoneRaw)}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-400/30 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Tech Geo: {management.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
};
