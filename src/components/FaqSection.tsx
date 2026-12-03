import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { safeUrl } from '../utils/urlSafety';

export const FaqSection: React.FC = () => {
  const { siteData } = useSiteContent();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="preguntas" className="w-full space-y-6">
      <div className="pb-2 border-b border-white/10">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-sky-400 mb-1">
          <HelpCircle className="w-4 h-4" />
          <span>RESPUESTAS CLARAS</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
          Preguntas Frecuentes
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Respuestas rápidas y detalladas a las consultas más comunes de nuestros oyentes y clientes
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-3">
        {siteData.faqs.map((item, idx) => {
          const isOpen = openIndex === idx;

          return (
            <div
              key={item.id}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isOpen
                  ? 'bg-slate-900 border-sky-400/50 shadow-xl'
                  : 'bg-slate-900/60 border-white/10 hover:border-white/25'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-white font-['Unbounded',sans-serif]"
                aria-expanded={isOpen}
              >
                <span>{item.question}</span>
                <span className="shrink-0 p-1 rounded-full bg-white/5 text-sky-400">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 space-y-2">
                  <p>{item.answer}</p>
                  {item.linkText && item.linkUrl && (
                    <div className="pt-2">
                      <a
                        href={safeUrl(item.linkUrl)}
                        target={item.linkUrl.startsWith('http') ? '_blank' : '_self'}
                        rel={item.linkUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-sky-300 underline underline-offset-4"
                      >
                        <span>{item.linkText}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
