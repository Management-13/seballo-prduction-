import React, { useState, useEffect } from 'react';
import { MessageCircle, Play, Pause } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { safeUrl } from '../utils/urlSafety';

interface FloatingActionsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  isPlaying,
  onTogglePlay,
}) => {
  const { siteData } = useSiteContent();
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowMiniPlayer(window.scrollY > 450);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {showMiniPlayer && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-slate-950/95 border border-white/20 rounded-full px-4 py-2 shadow-2xl backdrop-blur-xl flex items-center gap-3">
          <button
            type="button"
            onClick={onTogglePlay}
            className={`w-9 h-9 rounded-full flex items-center justify-center text-white transition-transform hover:scale-105 ${
              isPlaying ? 'bg-rose-600 shadow-lg shadow-rose-600/40' : 'bg-slate-800 hover:bg-slate-700'
            }`}
            aria-label={isPlaying ? 'Pausar emisora' : 'Reproducir emisora'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
          </button>

          <div className="hidden sm:block leading-tight">
            <div className="text-xs font-bold text-white whitespace-nowrap">
              {siteData.contact.stationName}
            </div>
            <div className="text-[10px] text-slate-400">
              {isPlaying ? 'Transmitiendo en vivo 24/7' : `Cabina: ${siteData.contact.radioPhoneDisplay}`}
            </div>
          </div>

          <a
            href="#radio"
            className="text-[11px] font-bold text-sky-400 hover:text-sky-300 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 whitespace-nowrap"
          >
            Ver Cabina
          </a>
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-40">
        <a
          href={safeUrl(siteData.contact.radioWhatsAppUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-full shadow-2xl shadow-emerald-600/40 hover:scale-105 transition-transform"
          title={`WhatsApp Emisora (${siteData.contact.radioPhoneDisplay})`}
          aria-label="Hablar por WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline">{siteData.contact.radioPhoneDisplay}</span>
        </a>
      </div>
    </>
  );
};
