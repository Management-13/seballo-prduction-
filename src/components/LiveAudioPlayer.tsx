import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatPhoneLink } from '../utils/urlSafety';
import { Card4D } from './Card4D';

interface LiveAudioPlayerProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export const LiveAudioPlayer: React.FC<LiveAudioPlayerProps> = ({
  isPlaying,
  onTogglePlay,
  audioRef,
}) => {
  const { siteData } = useSiteContent();
  const [volume, setVolume] = useState<number>(80);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playerStatus, setPlayerStatus] = useState<string>('Pulsa reproducir para escuchar en vivo');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [playerMode, setPlayerMode] = useState<'disco' | 'ondas'>('disco');

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume / 100;

    const handlePlaying = () => {
      setIsLoading(false);
      setPlayerStatus('Escuchando en vivo 24/7 · Calidad Digital HD');
    };

    const handleWaiting = () => {
      setIsLoading(true);
      setPlayerStatus('Conectando con la señal en vivo...');
    };

    const handleError = () => {
      setIsLoading(false);
      setPlayerStatus('Señal en pausa — Pulsa reproducir para reconectar');
    };

    const handlePause = () => {
      setIsLoading(false);
      setPlayerStatus('Emisora en pausa');
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('error', handleError);
    audio.addEventListener('pause', handlePause);

    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: siteData.contact.stationName,
          artist: 'Seballo Productions · Clasificación A',
          album: `Cabina: ${siteData.contact.radioPhoneDisplay}`,
        });
      } catch {
        // Safe fallback
      }
    }

    return () => {
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('pause', handlePause);
    };
  }, [audioRef, siteData.contact.stationName, siteData.contact.radioPhoneDisplay]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val / 100;
      if (isMuted && val > 0) {
        setIsMuted(false);
        audioRef.current.muted = false;
      }
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioRef.current.muted = nextMuted;
  };

  return (
    <Card4D
      glowColor="rgba(255, 77, 94, 0.28)"
      className="w-full max-w-lg mx-auto bg-gradient-to-b from-slate-900/95 via-slate-950 to-[#070b16] border border-white/15 rounded-3xl p-6 sm:p-7 shadow-[0_30px_70px_rgba(0,0,0,0.65)] relative overflow-hidden"
    >
      <div className="relative z-10 space-y-5">
        {/* Header of Player */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-rose-400">
            SEÑAL OFICIAL EN VIVO 24/7
          </span>

          <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900 border border-white/10 text-[11px] font-semibold text-slate-300">
            <button
              type="button"
              onClick={() => setPlayerMode('disco')}
              className={`px-2.5 py-1 rounded-full transition-colors ${
                playerMode === 'disco' ? 'bg-white/15 text-white' : 'hover:text-white'
              }`}
            >
              Vinilo 4D
            </button>
            <button
              type="button"
              onClick={() => setPlayerMode('ondas')}
              className={`px-2.5 py-1 rounded-full transition-colors ${
                playerMode === 'ondas' ? 'bg-white/15 text-white' : 'hover:text-white'
              }`}
            >
              Espectro
            </button>
          </div>
        </div>

        {/* Center Visualizer */}
        <div className="py-2 flex flex-col items-center justify-center">
          {playerMode === 'disco' ? (
            <div className="relative flex items-center justify-center">
              <div
                className={`w-36 h-36 rounded-full border-4 border-slate-800 shadow-2xl relative flex items-center justify-center bg-[radial-gradient(circle,#0b1022_0%,#151c38_25%,#0a0f22_40%,#1a2342_65%,#080c18_100%)] ${
                  isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''
                }`}
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center shadow-inner text-white font-bold text-[10px] tracking-wider text-center p-1">
                  SEBALLO RADIO
                </div>
                <div className="w-4 h-4 rounded-full bg-slate-950 border border-slate-700 absolute" />
              </div>

              <div
                className={`absolute -right-2 top-0 w-8 h-12 border-t-2 border-r-2 border-amber-400/80 rounded-tr-lg transform origin-top-right transition-transform duration-500 ${
                  isPlaying ? 'rotate-12' : '-rotate-12'
                }`}
              />
            </div>
          ) : (
            <div className="w-full h-24 bg-slate-950/90 border border-white/10 rounded-2xl p-4 flex items-end justify-between gap-1 shadow-inner">
              {[40, 75, 90, 50, 65, 80, 95, 60, 45, 85, 70, 90, 55, 75, 85, 40, 65, 95, 70, 80].map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-full bg-gradient-to-t from-sky-500 via-rose-500 to-amber-400 transition-all ${
                    isPlaying ? 'animate-[eq_1.2s_ease-in-out_infinite_alternate]' : 'h-1.5 opacity-30'
                  }`}
                  style={{
                    animationDelay: `${(i % 5) * 0.2}s`,
                    height: isPlaying ? `${h}%` : '6px',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Station Info & Direct Station Phone */}
        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-white font-['Unbounded',sans-serif]">
            {siteData.contact.stationName}
          </h3>
          <p className="text-xs text-slate-400 font-medium tracking-wide">
            {playerStatus}
          </p>
          <div className="pt-1">
            <a
              href={formatPhoneLink(siteData.contact.radioPhone)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Cabina Seballo Productions: {siteData.contact.radioPhoneDisplay}</span>
            </a>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex items-center gap-4 pt-1">
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={isLoading}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 hover:from-rose-400 hover:to-red-500 text-white flex items-center justify-center shadow-xl shadow-rose-600/40 hover:scale-105 active:scale-95 transition-transform shrink-0 disabled:opacity-60"
            aria-label={isPlaying ? 'Pausar emisora' : 'Reproducir emisora'}
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
          </button>

          <div className="flex-1 bg-slate-900/90 border border-white/10 rounded-full px-4 py-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMute}
              className="text-slate-300 hover:text-white transition-colors"
              aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-sky-400" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="flex-1 accent-sky-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
              aria-label="Control de volumen"
            />
            <span className="text-[11px] font-mono text-slate-400 w-8 text-right tabular-nums">
              {isMuted ? '0%' : `${volume}%`}
            </span>
          </div>
        </div>
      </div>
    </Card4D>
  );
};
