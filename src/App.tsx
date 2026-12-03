/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { TopNavbar } from './components/TopNavbar';
import { ManagementBanner } from './components/ManagementBanner';
import { TickerAndWeather } from './components/TickerAndWeather';
import { Hero3DCanvas } from './components/Hero3DCanvas';
import { LiveAudioPlayer } from './components/LiveAudioPlayer';
import { Carousel8K } from './components/Carousel8K';
import { ArtistDirectory } from './components/ArtistDirectory';
import { GSRadioSection } from './components/GSRadioSection';
import { ServicesAndPricing } from './components/ServicesAndPricing';
import { NewsAndMedia } from './components/NewsAndMedia';
import { WorldSphere3D } from './components/WorldSphere3D';
import { InteractiveMap } from './components/InteractiveMap';
import { PortfolioAndAllies } from './components/PortfolioAndAllies';
import { CommunityWall } from './components/CommunityWall';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { AdminControlPanel } from './components/AdminControlPanel';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { ThemeMode } from './types';
import { formatPhoneLink, safeUrl } from './utils/urlSafety';
import { MessageCircle, ArrowRight, ShieldCheck, CheckCircle, Phone } from 'lucide-react';

const PortalShell: React.FC = () => {
  const { siteData } = useSiteContent();
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>(siteData.defaultTheme || 'neon');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setCurrentTheme(siteData.defaultTheme || 'neon');
  }, [siteData.defaultTheme]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    const streamSrc = safeUrl(siteData.contact.streamUrl);

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        if (!audio.src || audio.src !== streamSrc) {
          audio.src = streamSrc;
        }
        await audio.play();
        setIsPlaying(true);
      } catch {
        audio.src = `${streamSrc}${streamSrc.includes('?') ? '&' : '?'}t=${Date.now()}`;
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }
  };

  const themeClasses: Record<ThemeMode, string> = {
    neon: 'bg-[#060a14] text-white spatial-4d-grid',
    oro: 'bg-[#0a0806] text-[#f5ecd9] spatial-4d-grid',
    caribe: 'bg-[#042028] text-[#effcf9] spatial-4d-grid',
    claro: 'bg-[#e8effa] text-slate-900',
  };

  const isLight = currentTheme === 'claro';

  return (
    <div
      data-theme={currentTheme}
      className={`min-h-screen flex flex-col font-['Inter',system-ui,sans-serif] selection:bg-rose-500 selection:text-white transition-colors duration-500 ${themeClasses[currentTheme]}`}
    >
      {/* Hidden Global Audio Element for 24/7 Live Stream */}
      <audio
        ref={audioRef}
        preload="none"
        playsInline
        src={safeUrl(siteData.contact.streamUrl)}
      />

      {/* Top Navigation */}
      <TopNavbar
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
      />

      {/* Management Tech Geo & Seballo Productions Emisora Top Strip */}
      <ManagementBanner />

      {/* Main Content Area */}
      <main id="inicio" className="flex-1 w-full space-y-16 sm:space-y-24 pb-16">
        
        {/* HERO SECTION WITH THREE.JS 4D TESSERACT SPATIAL CANVAS & RADIO */}
        <div
          className={`relative pt-6 sm:pt-12 pb-16 px-4 sm:px-6 overflow-hidden border-b ${
            isLight
              ? 'border-slate-300/80 bg-gradient-to-b from-slate-900 via-[#0a1329] to-[#0f1d3d] text-white'
              : 'border-white/10'
          }`}
        >
          {/* Three.js 4D Hypercube & Floor Wave Backdrop */}
          <Hero3DCanvas isPlaying={isPlaying} />

          <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-400/35 text-amber-300 text-xs font-bold tracking-wide shadow-md backdrop-blur-md">
                <span>{siteData.hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] font-['Unbounded',sans-serif] text-white">
                {siteData.hero.titleLine1}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-500 to-sky-400">
                  {siteData.hero.titleAccent}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {siteData.hero.description}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <a
                  href={safeUrl(siteData.contact.radioWhatsAppUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-white font-bold text-sm px-6 py-3.5 rounded-full shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{siteData.hero.primaryCtaLabel}</span>
                </a>

                <a
                  href={formatPhoneLink(siteData.contact.radioPhone)}
                  className="inline-flex items-center gap-2 bg-rose-600/90 hover:bg-rose-500 text-white font-bold text-sm px-5 py-3.5 rounded-full shadow-lg shadow-rose-600/25 transition-all hover:scale-[1.02]"
                >
                  <Phone className="w-4 h-4" />
                  <span>Emisora: {siteData.contact.radioPhoneDisplay}</span>
                </a>

                <a
                  href="#servicios"
                  className="inline-flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 text-white font-bold text-sm px-6 py-3.5 rounded-full border border-white/20 shadow-md backdrop-blur-md transition-all hover:scale-[1.02]"
                >
                  <span>{siteData.hero.secondaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href={safeUrl(siteData.management.whatsappUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-slate-900/90 hover:bg-amber-950/40 text-amber-300 font-bold text-sm px-5 py-3.5 rounded-full border border-amber-400/40 shadow-md transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {siteData.management.company}: {siteData.management.phoneDisplay}
                  </span>
                </a>
              </div>

              {/* Badges Checklist */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-slate-200 pt-2">
                {siteData.hero.highlights.map((item, idx) => (
                  <span key={idx} className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Live Audio Player Station */}
            <div id="radio" className="lg:col-span-5 flex justify-center">
              <LiveAudioPlayer
                isPlaying={isPlaying}
                onTogglePlay={togglePlay}
                audioRef={audioRef}
              />
            </div>

          </div>
        </div>

        {/* CONTAINER FOR ALL FUSED MULTIFUNCTIONAL MODULES */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20 sm:space-y-28">
          
          {/* Real-time Dominican Republic Widgets & Breaking Ticker */}
          <TickerAndWeather />

          {/* 8K Multimedia & Video Showcase Carousel */}
          <Carousel8K />

          {/* Seballo Música - Directorio Profesional de Artistas */}
          <ArtistDirectory />

          {/* G&S Radio TV & Features */}
          <GSRadioSection />

          {/* Transparent Services and RD$ Pricing */}
          <ServicesAndPricing />

          {/* Digital Press, Stories, TV en Vivo & Faith */}
          <NewsAndMedia />

          {/* Interactive Google Earth Live 3D Globe */}
          <WorldSphere3D />

          {/* Physical Location & Holographic 3D Map */}
          <InteractiveMap />

          {/* Portfolio & Recommended Allies */}
          <PortfolioAndAllies />

          {/* Interactive Community Reviews Wall */}
          <CommunityWall />

          {/* FAQ Accordion */}
          <FaqSection />

          {/* Dual Contact Channels (WhatsApp & Email) */}
          <ContactSection />

        </div>

      </main>

      {/* Comprehensive Footer with Explicit Management Tech Geo & Seballo Productions Credits */}
      <Footer />

      {/* Floating Actions: Dockable Mini-Player & WhatsApp Launcher */}
      <FloatingActions
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
      />

      {/* Password-Protected Full CMS Admin Control Panel */}
      <AdminControlPanel />
    </div>
  );
};

export default function App() {
  return (
    <SiteContentProvider>
      <PortalShell />
    </SiteContentProvider>
  );
}
