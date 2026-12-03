import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  ExternalLink,
  Film,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { safeUrl } from '../utils/urlSafety';

export const Carousel8K: React.FC = () => {
  const { siteData } = useSiteContent();
  const slides = siteData.carouselSlides;

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);

  const safeIdx = currentIndex >= slides.length ? 0 : currentIndex;
  const currentSlide = slides[safeIdx];
  const SLIDE_DURATION = 7000;

  useEffect(() => {
    if (!currentSlide || !isAutoPlaying || currentSlide.type !== 'image') {
      setProgress(0);
      return;
    }
    const interval = 50;
    const increment = (interval / SLIDE_DURATION) * 100;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setCurrentIndex((i) => (i >= slides.length - 1 ? 0 : i + 1));
          return 0;
        }
        return prev + increment;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [safeIdx, isAutoPlaying, currentSlide, slides.length]);

  if (slides.length === 0 || !currentSlide) {
    return null;
  }

  const handlePrev = () => {
    setProgress(0);
    setCurrentIndex((prev) => (prev <= 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setProgress(0);
    setCurrentIndex((prev) => (prev >= slides.length - 1 ? 0 : prev + 1));
  };

  const handleSelect = (idx: number) => {
    setProgress(0);
    setCurrentIndex(idx);
    if (thumbsRef.current) {
      const activeThumb = thumbsRef.current.children[idx] as HTMLElement;
      activeThumb?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <section id="carrusel" className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-400 flex items-center justify-center text-slate-950 font-bold shrink-0">
            <Film className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-['Unbounded',sans-serif]">
              Galería Multimedia & Destacados 8K
            </h2>
            <p className="text-xs text-slate-400">Videos en resolución Ultra HD, fotos de estudio y coberturas en directo</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-slate-900 border border-white/10 text-slate-300 tabular-nums">
            <b className="text-white">{safeIdx + 1}</b> / {slides.length}
          </span>
          <button
            type="button"
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="px-3 py-1.5 rounded-full bg-slate-900 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 whitespace-nowrap"
          >
            {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoPlaying ? 'Pausar' : 'Reproducir'}</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-full bg-slate-900 border border-white/10 text-slate-300 hover:text-white"
            title="Pantalla Completa"
            aria-label="Alternar pantalla completa"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Viewport Box */}
      <div
        ref={containerRef}
        className="w-full aspect-[16/9] max-h-[600px] bg-black rounded-3xl overflow-hidden border border-white/15 relative shadow-[0_25px_70px_rgba(0,0,0,0.6)] flex items-center justify-center"
      >
        {isAutoPlaying && currentSlide.type === 'image' && (
          <div
            className="absolute top-0 left-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-sky-400 z-30 transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        )}

        <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
          <span
            className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-md text-white shadow-lg"
            style={{ backgroundColor: currentSlide.badgeBg || '#e50914' }}
          >
            {currentSlide.badge}
          </span>
          {currentSlide.directUrl && (
            <a
              href={safeUrl(currentSlide.directUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white px-2.5 py-1 rounded-md border border-white/20 flex items-center gap-1 transition-colors"
            >
              <span>Abrir enlace</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {currentSlide.type === 'video' && currentSlide.previewUrl && (
          <iframe
            src={safeUrl(currentSlide.previewUrl, 'about:blank')}
            title={currentSlide.title}
            className="w-full h-full border-0 absolute inset-0"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            loading="lazy"
          />
        )}

        {currentSlide.type === 'reel' && currentSlide.previewUrl && (
          <div className="w-full h-full flex items-center justify-center bg-black/90">
            <iframe
              src={safeUrl(currentSlide.previewUrl, 'about:blank')}
              title={currentSlide.title}
              className="w-full max-w-[420px] h-full border-0"
              allowFullScreen
              loading="lazy"
            />
          </div>
        )}

        {currentSlide.type === 'image' && currentSlide.src && (
          <div className="w-full h-full relative bg-slate-950">
            <img
              src={safeUrl(currentSlide.src)}
              alt={currentSlide.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-slate-950/80 hover:bg-rose-600 text-white flex items-center justify-center border border-white/20 transition-all shadow-lg hover:scale-110"
          aria-label="Slide anterior"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-slate-950/80 hover:bg-rose-600 text-white flex items-center justify-center border border-white/20 transition-all shadow-lg hover:scale-110"
          aria-label="Slide siguiente"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-5 sm:p-7 pt-16 z-10 pointer-events-none flex flex-col justify-end">
          <h3 className="text-base sm:text-xl font-bold text-white drop-shadow-md font-['Sora',sans-serif]">
            {currentSlide.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 mt-1 drop-shadow">
            {currentSlide.description}
          </p>
        </div>
      </div>

      {/* Thumbnails Strip */}
      <div ref={thumbsRef} className="flex gap-2.5 overflow-x-auto py-2 scroll-smooth">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => handleSelect(idx)}
            className={`flex-none w-28 sm:w-36 h-18 sm:h-22 rounded-xl overflow-hidden border-2 text-left relative transition-all group ${
              safeIdx === idx
                ? 'border-rose-500 ring-2 ring-rose-500/40 shadow-lg'
                : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/30'
            }`}
          >
            <div className="w-full h-full bg-slate-900 flex items-center justify-center text-xl relative">
              {slide.src ? (
                <img
                  src={safeUrl(slide.src)}
                  alt=""
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-2xl">{slide.thumbIcon || '🎬'}</span>
              )}
              <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors" />
              <span className="absolute bottom-1.5 left-1.5 text-[9px] font-bold bg-black/75 px-1.5 py-0.5 rounded text-white font-mono">
                #{idx + 1}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
