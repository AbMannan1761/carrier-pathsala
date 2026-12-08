import React from 'react';
import { Logo } from './Logo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ onNavigate }) {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-4 md:col-span-2">
          <Logo size={40} light />
          <p className="max-w-md text-sm leading-relaxed text-slate-400 font-bn">
            Career Pathshala (ক্যারিয়ার পাঠশালা) — LGED, BCS, প্রাইমারি শিক্ষক, ব্যাংক ও NTRCA
            চাকরি প্রস্তুতির জন্য বাংলাদেশের আধুনিক অনলাইন শিক্ষা ও স্মার্ট MCQ মূল্যায়ন প্ল্যাটফর্ম।
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white font-bn">দ্রুত লিংক</h4>
          <ul className="mt-3 space-y-2 text-sm font-bn">
            <li>
              <button onClick={() => onNavigate('exam')} className="cursor-pointer hover:text-amber-300">
                এলজিইডি মডেল টেস্ট (MCQ)
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('courses')} className="cursor-pointer hover:text-amber-300">
                কোর্সসমূহ
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('resources')} className="cursor-pointer hover:text-amber-300">
                স্টাডি নোটস
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('upload')} className="cursor-pointer hover:text-amber-300">
                প্রশ্ন আপলোড ও গুগল ফর্ম
              </button>
            </li>
            <li>
              <a
                href="./student-guide.html"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 hover:text-amber-300 font-bold"
              >
                পরীক্ষার্থীদের নির্দেশনা ↗
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white font-bn">যোগাযোগ ও সাপোর্ট</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-400 font-en">
            <li>
              <a
                href="https://wa.me/8801577777195"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 hover:text-amber-300 font-bold"
              >
                WhatsApp: 01577777195 ↗
              </a>
            </li>
            <li>support@careerpathshala.com</li>
            <li>Dhaka, Bangladesh</li>
            <li className="text-emerald-400 font-bn">২৪/৭ অনলাইন পরীক্ষা সুবিধা</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500 font-en">
        © {CURRENT_YEAR} Career Pathshala (ক্যারিয়ার পাঠশালা). All rights reserved.
      </div>
    </footer>
  );
}
