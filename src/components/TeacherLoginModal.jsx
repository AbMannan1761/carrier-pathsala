import React, { useState } from 'react';
import { KeyRound, ShieldCheck, User, X } from 'lucide-react';

export function TeacherLoginModal({ isOpen, onClose, onLogin, teachers = [] }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const uid = userId.trim();
    const pwd = password.trim();

    if (!uid || !pwd) {
      setError('অনুগ্রহ করে অ্যাডমিন / শিক্ষক ইউজার আইডি ও পাসওয়ার্ড দিন।');
      return;
    }

    const matched = teachers.find((t) => t.userId === uid && t.password === pwd);
    if (matched) {
      setError('');
      setUserId('');
      setPassword('');
      onLogin(matched);
    } else {
      setError('ভুল ইউজার আইডি অথবা পাসওয়ার্ড! শুধুমাত্র অনুমোদিত শিক্ষক/অ্যাডমিন প্রবেশ করতে পারবেন।');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-slate-900 p-2.5 text-amber-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-bn">
                অ্যাডমিন / শিক্ষক প্যানেল লগইন
              </h2>
              <p className="text-xs text-slate-500 font-bn">
                শুধুমাত্র অনুমোদিত শিক্ষক ও অ্যাডমিনদের জন্য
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
              ইউজার আইডি (User ID) *
            </label>
            <div className="relative mt-1.5">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="ইউজার আইডি লিখুন"
                autoFocus
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 font-bn">
              পাসওয়ার্ড (Password) *
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="পাসওয়ার্ড লিখুন"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 font-bn">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 font-bn"
          >
            অ্যাডমিন প্যানেলে প্রবেশ করুন
          </button>
        </form>
      </div>
    </div>
  );
}
