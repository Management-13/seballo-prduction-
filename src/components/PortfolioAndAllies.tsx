import React, { useState } from 'react';
import { Briefcase, Handshake, ArrowRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatWhatsAppLink, safeUrl } from '../utils/urlSafety';
import { Card4D } from './Card4D';

export const PortfolioAndAllies: React.FC = () => {
  const { siteData } = useSiteContent();
  const [filter, setFilter] = useState<string>('todo');

  const filteredWorks = siteData.portfolioWorks.filter((w) => {
    if (filter === 'todo') return true;
    return w.category === filter;
  });

  return (
    <section id="portafolio" className="w-full space-y-10">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-1">
              <Briefcase className="w-4 h-4" />
              <span>TRABAJOS REALIZADOS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
              Portafolio De Eventos Y Campañas
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Montajes, transmisiones en directo y campañas producidas por nuestro equipo
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-900 border border-white/10 rounded-2xl">
            {[
              { id: 'todo', label: 'Todo' },
              { id: 'eventos', label: 'Eventos' },
              { id: 'vivo', label: 'Transmisiones' },
              { id: 'artistas', label: 'Artistas' },
              { id: 'publicidad', label: 'Publicidad' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  filter === chip.id
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredWorks.map((item) => (
            <Card4D
              key={item.id}
              glowColor="rgba(251, 191, 36, 0.22)"
              className="bg-slate-900/85 border border-white/10 hover:border-amber-400/50 rounded-3xl p-6 flex flex-col justify-between shadow-xl group min-h-[220px]"
            >
              <div className="space-y-3">
                {item.imgUrl ? (
                  <div className="w-full h-36 rounded-2xl overflow-hidden bg-slate-950">
                    <img
                      src={safeUrl(item.imgUrl)}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : (
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${item.gradient || 'from-purple-600 to-pink-600'} flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform`}
                  >
                    {item.icon}
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    {item.categoryLabel}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1 group-hover:text-amber-300 transition-colors font-['Unbounded',sans-serif]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-4 mt-2 border-t border-white/10">
                <a
                  href={safeUrl(
                    formatWhatsAppLink(
                      siteData.contact.radioPhone,
                      `Hola Seballo Productions, vi su trabajo "${item.title}" y me interesa una cotización similar.`
                    )
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300"
                >
                  <span>Quiero algo similar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </Card4D>
          ))}
        </div>
      </div>

      {/* Allies */}
      <div id="aliados" className="space-y-6 pt-6 border-t border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-emerald-400 mb-1">
            <Handshake className="w-4 h-4" />
            <span>RED DE CONFIANZA</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
            Aliados Recomendados
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Empresas y profesionales de confianza que colaboran con nosotros para que tu evento salga perfecto
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {siteData.allies.map((ally) => (
            <Card4D
              key={ally.id}
              glowColor="rgba(16, 185, 129, 0.2)"
              className="bg-slate-900/80 border border-white/10 hover:border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between shadow-lg"
            >
              <div className="space-y-3">
                <div className="text-3xl">{ally.icon}</div>
                <h3 className="text-sm font-bold text-white font-['Unbounded',sans-serif]">
                  {ally.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">{ally.desc}</p>
              </div>

              <div className="pt-4 mt-2">
                <div className="text-[11px] font-bold text-emerald-400 mb-3">{ally.tag}</div>
                <a
                  href={safeUrl(
                    formatWhatsAppLink(
                      siteData.contact.radioPhone,
                      `Hola, me gustaría pedir recomendación para ${ally.title}`
                    )
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white text-xs font-bold py-2 rounded-xl border border-white/10 transition-colors"
                >
                  <span>Pedir recomendación</span>
                </a>
              </div>
            </Card4D>
          ))}
        </div>
      </div>
    </section>
  );
};
