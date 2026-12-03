import React from 'react';
import { MapPin, Navigation, ExternalLink, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatPhoneLink } from '../utils/urlSafety';
import { Card4D } from './Card4D';

export const InteractiveMap: React.FC = () => {
  const { siteData } = useSiteContent();
  const { contact } = siteData;
  const { lat, lng, label } = contact.coordinates;

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;

  return (
    <section id="ubicacion" className="w-full space-y-4">
      <div className="pb-2 border-b border-white/10">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-rose-400 mb-1">
          <MapPin className="w-4 h-4" />
          <span>ESTUDIO CENTRAL & DIRECCIÓN FÍSICA</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
          Ubicación Del Estudio & Cabina
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Visítanos en nuestra sede principal en Santo Domingo o llama a Seballo Productions al {contact.radioPhoneDisplay}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card4D
          glowColor="rgba(255, 77, 94, 0.2)"
          className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-950 to-[#0b1222] border border-white/15 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-2xl space-y-6"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
              <MapPin className="w-6 h-6" />
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                SEDE {contact.stationName.toUpperCase()}
              </div>
              <h3 className="text-xl font-bold text-white mt-1 font-['Unbounded',sans-serif]">
                {contact.address.split(',')[0]}
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">{contact.address}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-white/10 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Coordenadas GPS:</span>
                <span className="font-mono text-sky-400 font-bold tabular-nums">{label}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Teléfono Emisora:</span>
                <a href={formatPhoneLink(contact.radioPhone)} className="text-rose-300 font-mono font-bold hover:underline">
                  {contact.radioPhoneDisplay}
                </a>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Correo Oficial:</span>
                <span className="text-white font-semibold">{contact.email}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>Cómo Llegar en GPS</span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs py-2.5 rounded-xl border border-white/10 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Google Maps</span>
              </a>
              <a
                href={formatPhoneLink(contact.radioPhone)}
                className="inline-flex items-center justify-center gap-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white font-bold text-xs py-2.5 rounded-xl border border-rose-500/30 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Llamar Cabina</span>
              </a>
            </div>
          </div>
        </Card4D>

        <div className="lg:col-span-7 rounded-3xl overflow-hidden border-2 border-sky-500/40 relative shadow-2xl bg-[#04101f] min-h-[360px]">
          <iframe
            title="Ubicación oficial Seballo Productions"
            src={embedUrl}
            className="w-full h-full min-h-[380px] border-0 filter invert-[90%] hue-rotate-[185deg] saturate-[1.5] contrast-[0.95]"
            loading="lazy"
            allowFullScreen
          />
          <div className="absolute top-4 left-4 z-10 pointer-events-none bg-slate-950/90 border border-sky-400/40 text-[10px] font-mono font-bold text-sky-300 px-3 py-1 rounded-md shadow-lg">
            CABINA DIGITAL ACTIVA · EN VIVO
          </div>
          <div className="absolute bottom-4 right-4 z-10 pointer-events-none bg-slate-950/90 border border-sky-400/40 text-[10px] font-mono font-bold text-slate-300 px-3 py-1 rounded-md shadow-lg tabular-nums">
            {label}
          </div>
        </div>
      </div>
    </section>
  );
};
