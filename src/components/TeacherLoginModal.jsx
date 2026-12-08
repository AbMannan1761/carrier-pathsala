import React, { useState } from 'react';
import { KeyRound, Loader2, ShieldCheck, User, X } from 'lucide-react';
import { bootstrapPrimaryAdmin, loginTeacher } from '../services/platformApi';

export function TeacherLoginModal({ isOpen, onClose, onLogin, hasAdmin = true }) {
  const [name, setName] = useState('প্রধান অ্যাডমিন');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const isSetupMode = !hasAdmin;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const uid = userId.trim();
    const pwd = password.trim();

    if (!uid || !pwd) {
      setError('অনুগ্রহ করে অ্যাডমিন / শিক্ষক ইউজার আইডি ও পাসওয়ার্ড দিন।');
      return;
    }

    if (isSetupMode) {
      if (uid.length < 3) {
        setError('ইউজার আইডি কমপক্ষে ৩ অক্ষরের হতে হবে।');
        return;
      }
      if (pwd.length < 6) {
        setError('নিরাপত্তার জন্য অ্যাডমিন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
        return;
      }
      if (pwd !== confirmPassword.trim()) {
        setError('পাসওয়ার্ড দুটি মেলেনি। পুনরায় যাচাই করুন।');
        return;
      }
    }

    setSubmitting(true);
    setError('');
    try {
      const teacher = isSetupMode
        ? await bootstrapPrimaryAdmin({ userId: uid, password: pwd, name: name.trim() || 'প্রধান অ্যাডমিন' })
        : await loginTeacher({ userId: uid, password: pwd });
      setUserId('');
      setPassword('');
      setConfirmPassword('');
      onLogin(teacher);
    } catch (err) {
      setError(err?.message || 'লগইন করা যায়নি। পুনরায় চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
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
                {isSetupMode ? 'প্রথমবার প্রধান অ্যাডমিন সেটআপ' : 'অ্যাডমিন / শিক্ষক প্যানেল লগইন'}
              </h2>
              <p className="text-xs text-slate-500 font-bn">
                {isSetupMode
                  ? 'নিরাপদ bcrypt এনক্রিপশনসহ আপনার প্রধান অ্যাডমিন অ্যাকাউন্ট তৈরি করুন'
                  : 'শুধুমাত্র অনুমোদিত শিক্ষক ও অ্যাডমিনদের জন্য'}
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
          {isSetupMode && (
            <div>
              <label className="block text-xs font-bold text-slate-700 font-bn">
                অ্যাডমিনের নাম *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="প্রধান অ্যাডমিন"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:border-emerald-600 focus:outline-none font-bn"
              />
            </div>
          )}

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
              পাসওয়ার্ড ({isSetupMode ? 'কমপক্ষে ৬ অক্ষর' : 'Password'}) *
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

          {isSetupMode && (
            <div>
              <label className="block text-xs font-bold text-slate-700 font-bn">
                পাসওয়ার্ড নিশ্চিত করুন *
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="একই পাসওয়ার্ড পুনরায় লিখুন"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 font-bn">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 font-bn"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {isSetupMode ? 'অ্যাডমিন তৈরি ও প্রবেশ করুন' : 'অ্যাডমিন প্যানেলে প্রবেশ করুন'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
