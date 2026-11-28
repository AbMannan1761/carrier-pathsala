import React, { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';

export function TeacherLoginModal({ isOpen, onClose, onLogin, currentPin }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === currentPin) {
      setError('');
      setPin('');
      onLogin();
    } else {
      setError('ভুল পিন কোড! সঠিক শিক্ষক পিন দিন।');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-bn">
                শিক্ষক / পরীক্ষক লগইন
              </h2>
              <p className="text-xs text-slate-500 font-bn">
                প্রশ্ন আপলোড ও পরীক্ষা পরিচালনার জন্য
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 font-bn">
              শিক্ষক পিন কোড (Teacher PIN)
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="পিন কোড লিখুন..."
                autoFocus
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-bold tracking-widest focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 font-bn">
              ডিফল্ট পরীক্ষক পিন: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-800">2026</code> (লগইনের পর পিন পরিবর্তন করতে পারবেন)
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 font-bn">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 font-bn"
          >
            পরীক্ষক প্যানেলে প্রবেশ করুন
          </button>
        </form>
      </div>
    </div>
  );
}
