import React, { useState } from 'react';
import { Radio, Menu, X, MessageCircle } from 'lucide-react';
import { ThemeMode } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { safeUrl } from '../utils/urlSafety';

interface TopNavbarProps {
  currentTheme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentTheme,
  onThemeChange,
  isPlaying,
  onTogglePlay,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { siteData } = useSiteContent();

  const themeOptions: { id: ThemeMode; name: string; gradient: string }[] = [
    { id: 'neon', name: 'Neón 4D', gradient: 'from-[#ff4d5e] to-[#2fd8f0]' },
    { id: 'oro', name: 'Dorado Lujo', gradient: 'from-[#d4a64a] to-[#fff1c9]' },
    { id: 'caribe', name: 'Caribe Tropical', gradient: 'from-[#ff6b4a] to-[#ffd23f]' },
    { id: 'claro', name: 'Claro Moderno', gradient: 'from-white to-[#1f6bff]' },
  ];

  const navLinks = [
    { label: 'Emisora', href: '#radio' },
    { label: 'Multimedia', href: '#carrusel' },
    { label: 'Artistas', href: '#artistas' },
    { label: 'Servicios', href: '#servicios' },
    { label: 'Google Earth', href: '#mundo' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-slate-950/90 border-b border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        
        {/* Zone 1: Brand Wordmark */}
        <a href="#inicio" className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 via-red-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-rose-600/30 group-hover:scale-105 transition-transform">
            <Radio className="w-4 h-4" />
          </div>
          <span className="text-base font-black tracking-tight text-white font-['Unbounded',sans-serif]">
            {siteData.contact.brandTitle}<span className="text-rose-500">{siteData.contact.brandAccent}</span>
          </span>
        </a>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-300">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme switcher + Primary Live Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 p-1 rounded-full bg-slate-900 border border-white/10" title="Cambiar tema de color">
            {themeOptions.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onThemeChange(t.id)}
                className={`w-5 h-5 rounded-full bg-gradient-to-br ${t.gradient} transition-transform ${
                  currentTheme === t.id
                    ? 'ring-2 ring-white scale-110'
                    : 'opacity-70 hover:opacity-100'
                }`}
                title={t.name}
                aria-label={t.name}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onTogglePlay}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              isPlaying
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-800 text-slate-100 hover:bg-slate-700 border border-white/15'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{isPlaying ? 'Al Aire' : 'Radio 24/7'}</span>
          </button>

          <a
            href={safeUrl(siteData.contact.radioWhatsAppUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg bg-slate-900 text-slate-300 hover:text-white border border-white/10"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-slate-950/95 px-5 py-4 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Temas 4D</span>
            <div className="flex items-center gap-2">
              {themeOptions.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id)}
                  className={`w-7 h-7 rounded-full bg-gradient-to-br ${t.gradient} ${
                    currentTheme === t.id ? 'ring-2 ring-white scale-110' : 'opacity-70'
                  }`}
                  aria-label={t.name}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-300 hover:text-white p-2 rounded-lg hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
          </div>

          <a
            href={safeUrl(siteData.contact.radioWhatsAppUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white font-bold text-sm py-2.5 rounded-xl"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Seballo Productions ({siteData.contact.radioPhoneDisplay})</span>
          </a>
        </div>
      )}
    </header>
  );
};
