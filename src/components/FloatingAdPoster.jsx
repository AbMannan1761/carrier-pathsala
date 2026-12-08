import React, { useState } from 'react';
import { X } from 'lucide-react';

const AD_DISMISSED_KEY = 'cp_ad_poster_dismissed';

export function FloatingAdPoster() {
  const [visible, setVisible] = useState(
    () => sessionStorage.getItem(AD_DISMISSED_KEY) !== 'true'
  );

  if (!visible) return null;

  return (
    <div className="fixed bottom-20 right-4 z-40 w-40 sm:right-5 sm:w-48">
      <div className="animate-float-3d relative overflow-hidden rounded-2xl border-2 border-amber-400/80 bg-slate-950 shadow-2xl shadow-emerald-950/50 transition-transform duration-300">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            sessionStorage.setItem(AD_DISMISSED_KEY, 'true');
            setVisible(false);
          }}
          aria-label="পোস্টার বন্ধ করুন"
          className="absolute right-1.5 top-1.5 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-slate-900/85 text-white shadow hover:bg-rose-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <a
          href="https://wa.me/8801577777195?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20Career%20Pathshala-%E0%A6%B0%20%E0%A6%95%E0%A7%8B%E0%A6%B0%E0%A7%8D%E0%A6%B8%E0%A7%87%20%E0%A6%AD%E0%A6%B0%E0%A7%8D%E0%A6%A4%E0%A6%BF%20%E0%A6%B9%E0%A6%A4%E0%A7%87%20%E0%A6%AF%E0%A7%8B%E0%A6%97%E0%A6%BE%E0%A6%AF%E0%A7%8B%E0%A6%97%20%E0%A6%95%E0%A6%B0%E0%A6%9B%E0%A6%BF%E0%A5%A4"
          target="_blank"
          rel="noreferrer"
          className="block"
          title="কোর্সে ভর্তি হতে ক্লিক করুন (WhatsApp: 01577777195)"
        >
          <img
            src="./ad-poster.jpg"
            alt="Career Pathshala Admission Poster"
            className="h-auto w-full object-cover"
          />
          <div className="bg-gradient-to-r from-emerald-800 to-teal-700 py-1 text-center text-[10px] font-bold text-amber-300 font-bn">
            ভর্তি হতে ক্লিক করুন ↗
          </div>
        </a>
      </div>
    </div>
  );
}
