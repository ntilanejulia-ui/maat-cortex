import React from 'react';
import { useCortex } from '../../context/CortexStore';

interface MaatLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  className?: string;
}

export const MaatLogo: React.FC<MaatLogoProps> = ({
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const { customLogoUrl } = useCortex();

  const dimensions = {
    sm: { img: 'w-7 h-7', text: 'text-sm font-semibold tracking-wide' },
    md: { img: 'w-9 h-9', text: 'text-base font-semibold tracking-wider' },
    lg: { img: 'w-12 h-12', text: 'text-lg font-bold tracking-widest' },
    xl: { img: 'w-16 h-16', text: 'text-xl font-bold tracking-widest' },
  }[size];

  // Official generated insignia asset path
  const officialLogoPath = '/src/assets/images/maat_official_insignia_1793490565676.jpg';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className={`relative shrink-0 ${dimensions.img} rounded-lg overflow-hidden border border-amber-500/30 bg-slate-900 shadow-md shadow-amber-950/20`}>
        {customLogoUrl ? (
          <img
            src={customLogoUrl}
            alt="MA’AT Official Logo"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <img
            src={officialLogoPath}
            alt="MA’AT Official Insignia"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Graceful SVG fallback if image cannot be loaded
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.parentElement?.querySelector('.logo-svg-fallback');
              if (fallback) (fallback as HTMLElement).style.display = 'flex';
            }}
          />
        )}

        {/* Fallback Vector Emblem */}
        <div className="logo-svg-fallback hidden absolute inset-0 w-full h-full items-center justify-center bg-gradient-to-br from-slate-900 via-[#0f2438] to-slate-950">
          <svg viewBox="0 0 40 40" className="w-4/5 h-4/5 text-amber-400" fill="currentColor">
            <path d="M20 3 L23 14 L34 14 L25 21 L28 32 L20 25 L12 32 L15 21 L6 14 L17 14 Z" fill="none" stroke="#e5b869" strokeWidth="1.5" />
            <path d="M20 7 C21 14 24 20 20 33 C16 20 19 14 20 7 Z" fill="#e5b869" opacity="0.9" />
            <line x1="20" y1="7" x2="20" y2="33" stroke="#080d14" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-tight whitespace-nowrap shrink-0">
          <div className="flex items-center gap-1.5">
            <span className={`font-bold tracking-wider text-slate-100 ${dimensions.text}`}>
              MA’AT
            </span>
            <span className="text-xs uppercase font-medium tracking-widest text-amber-400/90 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
              CORTEX OS
            </span>
          </div>
          <span className="text-[10px] tracking-widest uppercase text-slate-400 font-mono">
            Autonomous Command Core
          </span>
        </div>
      )}
    </div>
  );
};
