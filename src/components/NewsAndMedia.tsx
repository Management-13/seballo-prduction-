import React, { useState } from 'react';
import { Newspaper, ExternalLink, Play } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { safeUrl } from '../utils/urlSafety';
import { Card4D } from './Card4D';

export const NewsAndMedia: React.FC = () => {
  const { siteData } = useSiteContent();
  const [activeTab, setActiveTab] = useState<'noticias' | 'historias' | 'tv' | 'tecnologia' | 'fe'>('noticias');

  return (
    <section id="noticias-multimedios" className="w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-sky-400 mb-1">
            <Newspaper className="w-4 h-4" />
            <span>PERIODISMO, TELEVISIÓN & CULTURA</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
            Portal Digital & Multimedios
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Noticias locales, canales de TV en directo, tecnología y testimonios que inspiran
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-900 border border-white/10 rounded-2xl">
          {[
            { id: 'noticias', label: 'Periódico Digital' },
            { id: 'historias', label: 'Historias Especiales' },
            { id: 'tv', label: 'TV en Vivo RD' },
            { id: 'tecnologia', label: 'Tecnología' },
            { id: 'fe', label: 'Reflexiones de Fe' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                activeTab === tab.id ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Periódico Digital */}
      {activeTab === 'noticias' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {siteData.newsPortals.map((news) => (
            <Card4D key={news.id} glowColor="rgba(56, 189, 248, 0.2)" className="rounded-2xl">
              <a
                href={safeUrl(news.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-slate-900/85 hover:bg-slate-800/95 border border-white/10 hover:border-sky-400/50 rounded-2xl overflow-hidden flex flex-col justify-between h-full transition-colors shadow-xl"
              >
                <div>
                  <div className="w-full h-36 overflow-hidden relative bg-slate-950">
                    <img
                      src={safeUrl(news.imageUrl)}
                      alt={news.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] font-bold text-sky-400">{news.category}</div>
                    <h3 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors line-clamp-2">
                      {news.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-3">{news.description}</p>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <span className="text-xs font-bold text-sky-400 group-hover:text-sky-300 flex items-center gap-1">
                    <span>{news.ctaText}</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </a>
            </Card4D>
          ))}
        </div>
      )}

      {/* Tab 2: Historias Especiales */}
      {activeTab === 'historias' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {siteData.stories.map((story) => (
            <Card4D
              key={story.id}
              glowColor="rgba(255, 77, 94, 0.2)"
              className="bg-gradient-to-br from-slate-900 to-[#141b35] border border-rose-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between group"
            >
              <div className="w-full h-56 relative overflow-hidden bg-slate-950">
                <img
                  src={safeUrl(story.imageUrl)}
                  alt={story.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <span className="absolute top-4 left-4 text-xs font-black px-3 py-1 rounded-full bg-rose-600 text-white shadow-lg">
                  {story.badge}
                </span>
              </div>

              <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
                    {story.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{story.description}</p>
                  {story.highlightQuote && (
                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 text-xs text-amber-300 italic">
                      "{story.highlightQuote}"
                    </div>
                  )}
                  {story.bullets.length > 0 && (
                    <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                      {story.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <a
                  href={safeUrl(story.ctaUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md"
                >
                  <span>{story.ctaText}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </Card4D>
          ))}
        </div>
      )}

      {/* Tab 3: TV en Vivo RD */}
      {activeTab === 'tv' && (
        <div id="tv" className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {siteData.tvChannels.map((ch) => (
            <Card4D
              key={ch.id}
              glowColor="rgba(16, 185, 129, 0.22)"
              className="bg-slate-900/85 border border-white/10 hover:border-emerald-500/50 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xl group"
            >
              <div>
                <div className="w-full h-44 overflow-hidden relative bg-slate-950">
                  <img
                    src={safeUrl(ch.imageUrl)}
                    alt={ch.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                </div>

                <div className="p-5 space-y-2">
                  <div className="text-xs font-mono font-bold text-emerald-400">EN DIRECTO · {ch.channel}</div>
                  <h3 className="text-lg font-bold text-white font-['Unbounded',sans-serif]">{ch.name}</h3>
                  <p className="text-xs text-slate-400">{ch.description}</p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <a
                  href={safeUrl(ch.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 rounded-xl transition-colors shadow-md"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Sintonizar {ch.name}</span>
                </a>
              </div>
            </Card4D>
          ))}
        </div>
      )}

      {/* Tab 4: Tecnología */}
      {activeTab === 'tecnologia' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {siteData.techArticles.map((art) => (
            <Card4D key={art.id} glowColor="rgba(56, 189, 248, 0.22)" className="rounded-2xl">
              <a
                href={safeUrl(art.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-900/85 hover:bg-slate-800/95 border border-white/10 hover:border-sky-400/50 rounded-2xl overflow-hidden flex flex-col justify-between h-full transition-colors shadow-xl group"
              >
                <div>
                  <div className="w-full h-40 overflow-hidden relative bg-slate-950">
                    <img
                      src={safeUrl(art.imageUrl)}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="text-[11px] font-mono font-bold text-sky-400">{art.tag}</div>
                    <h3 className="text-base font-bold text-white group-hover:text-sky-300 transition-colors font-['Unbounded',sans-serif]">
                      {art.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{art.desc}</p>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <span className="text-xs font-bold text-sky-400 flex items-center gap-1 group-hover:underline">
                    <span>Leer artículo completo</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </a>
            </Card4D>
          ))}
        </div>
      )}

      {/* Tab 5: Fe Cristiana */}
      {activeTab === 'fe' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {siteData.faithReflections.map((item) => (
            <Card4D
              key={item.id}
              glowColor="rgba(251, 191, 36, 0.22)"
              className="bg-gradient-to-br from-slate-900 via-slate-950 to-[#191e30] border border-amber-400/30 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between group"
            >
              <div className="w-full h-36 overflow-hidden relative bg-slate-950">
                <img
                  src={safeUrl(item.imageUrl)}
                  alt={item.verse}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  {item.theme}
                </div>
                <p className="text-sm text-slate-200 italic font-serif leading-relaxed">
                  "{item.quote}"
                </p>
                <div className="text-right text-xs font-black text-amber-400 font-mono tracking-wider pt-2 border-t border-white/10">
                  — {item.verse}
                </div>
              </div>
            </Card4D>
          ))}
        </div>
      )}
    </section>
  );
};
