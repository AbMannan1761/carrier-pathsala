import React from 'react';

export function Logo({ size = 40, showText = true, light = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="cpLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
          <linearGradient id="cpLogoGold" x1="16" y1="12" x2="48" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#cpLogoGrad)" />
        <path
          d="M14 44V22C14 20.3431 15.3431 19 17 19H27C29.7614 19 32 21.2386 32 24V46C32 44.3431 30.6569 43 29 43H17C15.3431 43 14 43.4477 14 44Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        <path
          d="M50 44V22C50 20.3431 48.6569 19 47 19H37C34.2386 19 32 21.2386 32 24V46C32 44.3431 33.3431 43 35 43H47C48.6569 43 50 43.4477 50 44Z"
          fill="#D1FAE5"
        />
        <path d="M32 10L39 17H34.5V27H29.5V17H25L32 10Z" fill="url(#cpLogoGold)" />
        <circle cx="32" cy="49" r="2.5" fill="url(#cpLogoGold)" />
      </svg>
      {showText && (
        <div className="leading-tight">
          <div className={`text-lg sm:text-xl font-extrabold tracking-tight font-en ${light ? 'text-white' : 'text-slate-900'}`}>
            Career <span className={light ? 'text-amber-300' : 'text-emerald-600'}>Pathshala</span>
          </div>
          <div className={`text-[11px] font-semibold tracking-wide font-bn ${light ? 'text-emerald-100' : 'text-slate-500'}`}>
            ক্যারিয়ার পাঠশালা • Learn &amp; Succeed
          </div>
        </div>
      )}
    </div>
  );
}
