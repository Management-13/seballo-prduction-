import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import type { WeatherItem } from '../types';
import { Card4D } from './Card4D';

export const TickerAndWeather: React.FC = () => {
  const { siteData } = useSiteContent();
  const [timeStr, setTimeStr] = useState<string>('--:--:--');
  const [dateStr, setDateStr] = useState<string>('');
  const [weatherItems, setWeatherItems] = useState<WeatherItem[]>(siteData.weatherDefaults);
  const [weatherSource, setWeatherSource] = useState<'live' | 'saved'>('saved');

  useEffect(() => {
    setWeatherItems(siteData.weatherDefaults);
  }, [siteData.weatherDefaults]);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const resp = await fetch('/api/weather');
        if (resp.ok) {
          const json = (await resp.json()) as { items?: WeatherItem[]; source?: 'live' | 'saved' };
          if (Array.isArray(json.items) && json.items.length > 0) {
            setWeatherItems(json.items);
            setWeatherSource(json.source === 'live' ? 'live' : 'saved');
          }
        }
      } catch {
        // Keep saved weather fallback
      }
    };
    fetchWeather();
  }, [siteData.weatherDefaults]);

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        setTimeStr(
          now.toLocaleTimeString('es-DO', {
            timeZone: 'America/Santo_Domingo',
            hour12: true,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        setDateStr(
          now.toLocaleDateString('es-DO', {
            timeZone: 'America/Santo_Domingo',
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        );
      } catch {
        const d = new Date();
        setTimeStr(d.toLocaleTimeString());
        setDateStr(d.toLocaleDateString());
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const tickerItems = siteData.tickerItems.length > 0 ? siteData.tickerItems : ['Seballo Productions & G&S Radio TV 24/7'];

  return (
    <div className="w-full space-y-4">
      {/* Live Breaking Ticker */}
      <div className="w-full bg-slate-900/90 border border-white/15 rounded-2xl overflow-hidden flex items-stretch shadow-xl">
        <div className="bg-rose-600 text-white font-extrabold text-xs px-4 py-3 flex items-center gap-2 tracking-wider shrink-0 uppercase">
          <span>EN VIVO</span>
        </div>
        <div className="flex-1 overflow-hidden py-3 relative">
          <div className="inline-flex whitespace-nowrap animate-[marquee_45s_linear_infinite] hover:[animation-play-state:paused] gap-12 text-xs font-semibold text-slate-200">
            {tickerItems.concat(tickerItems).map((item, idx) => (
              <span key={idx} className="flex items-center gap-2">
                <span>{item}</span>
                <span className="text-amber-400">·</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Weather & Time Grid with 4D Depth */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card4D glowColor="rgba(251, 191, 36, 0.2)" className="bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-400/35 rounded-2xl p-4 flex items-center justify-between shadow-xl">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wide">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Hora Local (RD)</span>
            </div>
            <div className="text-[11px] text-slate-400 capitalize mt-0.5">{dateStr || 'Santo Domingo, D.N.'}</div>
          </div>
          <div className="text-xl font-black text-amber-300 font-mono tabular-nums tracking-tight">
            {timeStr}
          </div>
        </Card4D>

        {weatherItems.map((w) => (
          <Card4D
            key={w.city}
            glowColor="rgba(56, 189, 248, 0.2)"
            className="bg-slate-900/80 border border-white/12 hover:border-sky-400/40 rounded-2xl p-4 flex items-center justify-between shadow-xl"
          >
            <div>
              <div className="text-xs font-bold text-white tracking-wide flex items-center gap-1.5">
                <span>{w.city}</span>
                {weatherSource === 'live' && (
                  <span className="text-[10px] font-mono text-sky-400">· Real</span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <span>{w.icon}</span>
                <span>{w.condition}</span>
              </div>
            </div>
            <div className="text-2xl font-black text-sky-400 font-['Sora',sans-serif] tabular-nums">
              {w.temp}
            </div>
          </Card4D>
        ))}
      </div>
    </div>
  );
};
