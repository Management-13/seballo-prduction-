import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Music, X, Play } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { safeUrl } from '../utils/urlSafety';
import { Card4D } from './Card4D';

export const ArtistDirectory: React.FC = () => {
  const { siteData } = useSiteContent();
  const artists = siteData.artists;
  const genreCategories = siteData.genreCategories;

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const flagsMap: Record<string, string> = {
    PR: '🇵🇷',
    RD: '🇩🇴',
    CO: '🇨🇴',
    USA: '🇺🇸',
    ES: '🇪🇸',
    GT: '🇬🇹',
    'RD/USA': '🇩🇴🇺🇸',
    'USA/PR': '🇺🇸🇵🇷',
  };

  const colorGradients = [
    'from-rose-500 to-amber-500',
    'from-blue-600 to-cyan-400',
    'from-purple-600 to-pink-500',
    'from-emerald-500 to-teal-400',
    'from-orange-500 to-rose-500',
    'from-indigo-600 to-sky-400',
  ];

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const getGradientForName = (name: string) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    return colorGradients[hash % colorGradients.length];
  };

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    artists.forEach((a) => {
      const first = a.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()[0]?.toUpperCase();
      if (first) set.add(first);
    });
    return Array.from(set).sort();
  }, [artists]);

  const filteredArtists = useMemo(() => {
    const q = searchQuery.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    return artists.filter((artist) => {
      if (selectedGenre !== 'all' && artist.genreId !== selectedGenre) return false;
      if (selectedLetter) {
        const firstLetter = artist.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()[0]?.toUpperCase();
        if (firstLetter !== selectedLetter) return false;
      }
      if (q) {
        const normName = artist.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const normCountry = artist.countryCode.toLowerCase();
        const normGenre = artist.genreName.toLowerCase();
        return normName.includes(q) || normCountry.includes(q) || normGenre.includes(q);
      }
      return true;
    });
  }, [artists, searchQuery, selectedGenre, selectedLetter]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
    setSelectedLetter('');
    inputRef.current?.focus();
  };

  return (
    <section id="artistas" className="w-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-1">
            <Music className="w-4 h-4" />
            <span>SEBALLO MÚSICA</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
            Directorio Profesional de Artistas
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Explora las mejores agrupaciones, solistas y talentos latinos con acceso directo a su música
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2 rounded-2xl bg-slate-900 border border-white/10 text-center">
            <div className="text-lg font-black text-white leading-none font-mono tabular-nums">
              {artists.length}
            </div>
            <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">Artistas</div>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-slate-900 border border-white/10 text-center">
            <div className="text-lg font-black text-sky-400 leading-none font-mono tabular-nums">
              {genreCategories.length}
            </div>
            <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">Géneros</div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-2xl mx-auto">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar por nombre, país o género... (Presiona '/' para buscar)"
          className="w-full bg-slate-900/90 border border-white/15 focus:border-rose-500 rounded-2xl pl-12 pr-20 py-3.5 text-sm text-white placeholder-slate-400 outline-none shadow-xl transition-all"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white rounded-lg"
            aria-label="Limpiar búsqueda"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <kbd className="hidden sm:inline-block absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono bg-white/10 text-slate-300 px-2 py-1 rounded border border-white/10">
            /
          </kbd>
        )}
      </div>

      {/* Genre Filters */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedGenre('all')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
            selectedGenre === 'all'
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          Todos ({artists.length})
        </button>

        {genreCategories.map((g) => {
          const count = artists.filter((a) => a.genreId === g.id).length;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGenre(g.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                selectedGenre === g.id
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                  : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              <span>{g.icon}</span>
              <span>{g.title.split(',')[0]}</span>
              <span className="opacity-70 text-[10px]">({count})</span>
            </button>
          );
        })}
      </div>

      {/* A-Z Alphabet Filter */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 p-2 bg-slate-950/70 border border-white/10 rounded-2xl max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => setSelectedLetter('')}
          className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
            selectedLetter === '' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
          }`}
        >
          TODOS
        </button>
        {availableLetters.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setSelectedLetter(selectedLetter === l ? '' : l)}
            className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-all ${
              selectedLetter === l
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Mostrando <b className="text-white tabular-nums">{filteredArtists.length}</b> artistas
        </span>
        {(searchQuery || selectedGenre !== 'all' || selectedLetter) && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-rose-400 hover:underline font-bold text-xs"
          >
            Restablecer filtros
          </button>
        )}
      </div>

      {/* Artists Grid with 4D Depth */}
      {filteredArtists.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredArtists.map((artist) => {
            const gradient = getGradientForName(artist.name);
            const initials = getInitials(artist.name);
            const flag = flagsMap[artist.countryCode] || '🌎';

            return (
              <Card4D key={artist.id} glowColor="rgba(244, 63, 94, 0.22)" intensity={5} className="rounded-2xl">
                <a
                  href={safeUrl(artist.link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-slate-900/85 hover:bg-slate-800/95 border border-white/10 hover:border-rose-500/50 rounded-2xl p-3.5 flex items-center justify-between gap-3 transition-colors shadow-lg"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-black text-sm shrink-0 shadow-md`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors truncate">
                        {artist.name}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span>{flag}</span>
                        <span className="truncate">{artist.genreName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-white/10">
                      {artist.countryCode}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white/5 group-hover:bg-rose-500 text-slate-300 group-hover:text-white flex items-center justify-center transition-colors">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                  </div>
                </a>
              </Card4D>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-slate-900/40 border border-dashed border-white/15 rounded-3xl space-y-3">
          <div className="text-4xl">🔎</div>
          <h3 className="text-lg font-bold text-white font-['Unbounded',sans-serif]">
            No encontramos resultados
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            No encontramos ningún artista que coincida con tus criterios de búsqueda.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors"
          >
            Limpiar y ver todos
          </button>
        </div>
      )}
    </section>
  );
};
