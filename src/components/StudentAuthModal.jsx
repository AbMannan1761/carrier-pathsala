import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, Mail, Phone, User, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  loginStudent,
  registerStudent,
  resetStudentPasswordWithOtp,
} from '../services/platformApi';
import {
  getRemainingOtpCooldown,
  startOtpCooldown,
  validateBDMobile,
  validateEmail,
  validateStudentName,
} from '../utils/validation';

export function StudentAuthModal({ isOpen, onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldownSec, setOtpCooldownSec] = useState(() => getRemainingOtpCooldown());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (otpCooldownSec <= 0) return;
    const t = setInterval(() => {
      const rem = getRemainingOtpCooldown();
      setOtpCooldownSec(rem);
      if (rem <= 0) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
  }, [otpCooldownSec]);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetFlow = (nextMode) => {
    setMode(nextMode);
    setOtpSent(false);
    setOtp('');
    setPassword('');
    setError('');
    setInfo('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    try {
      if (mode === 'login') {
        const rawId = email.trim();
        if (!rawId) {
          setError('আপনার জিমেইল / ইমেইল (বা মোবাইল নম্বর) লিখুন।');
          return;
        }
        if (rawId.includes('@')) {
          const emailCheck = validateEmail(rawId);
          if (!emailCheck.valid) {
            setError(emailCheck.message);
            return;
          }
        }
        if (password.trim().length < 4) {
          setError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
          return;
        }

        setLoading(true);
        const student = await loginStudent({
          identifier: rawId,
          password: password.trim(),
        });
        if (onAuthenticated) onAuthenticated(student);
        onClose();
        return;
      }

      if (mode === 'register') {
        const nameCheck = validateStudentName(name);
        if (!nameCheck.valid) {
          setError(nameCheck.message);
          return;
        }
        const mobCheck = validateBDMobile(mobile);
        if (!mobCheck.valid) {
          setError(mobCheck.message);
          return;
        }
        if (!department.trim()) {
          setError('অনুগ্রহ করে আপনার ডিপার্টমেন্ট (Department) নির্বাচন করুন।');
          return;
        }
        const emailCheck = validateEmail(email);
        if (!emailCheck.valid) {
          setError(emailCheck.message);
          return;
        }
        if (password.trim().length < 4) {
          setError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
          return;
        }

        setLoading(true);
        const student = await registerStudent({
          mobile: mobCheck.value,
          password: password.trim(),
          studentName: nameCheck.value,
          department: department.trim(),
          email: emailCheck.value,
        });
        if (onAuthenticated) onAuthenticated(student);
        onClose();
        return;
      }

      // mode === 'reset' (Forgot Password via temporary Gmail OTP)
      const emailCheck = validateEmail(email);
      if (!emailCheck.valid) {
        setError(emailCheck.message);
        return;
      }

      if (!isSupabaseConfigured || !supabase) {
        setError('রিসেট OTP পাঠানোর জন্য Supabase কানেকশন প্রয়োজন।');
        return;
      }

      if (!otpSent) {
        const remaining = getRemainingOtpCooldown();
        if (remaining > 0) {
          setOtpCooldownSec(remaining);
          setError(`নিরাপত্তার জন্য অনুগ্রহ করে ${remaining} সেকেন্ড পর আবার OTP পাঠান।`);
          return;
        }
        setLoading(true);
        const { error: otpErr } = await supabase.auth.signInWithOtp({
          email: emailCheck.value,
          options: { shouldCreateUser: true },
        });
        if (otpErr) {
          const msg = (otpErr.message || '').toLowerCase();
          setError(
            msg.includes('rate limit')
              ? 'এই মুহূর্তে ইমেইল OTP পাঠানোর সীমা পূর্ণ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
              : `OTP পাঠানো যায়নি: ${otpErr.message}`
          );
          return;
        }
        setOtpCooldownSec(startOtpCooldown());
        setOtpSent(true);
        setInfo(
          `আপনার জিমেইলে (${emailCheck.value}) অস্থায়ী OTP কোড পাঠানো হয়েছে! Inbox বা Spam ফোল্ডার চেক করুন।`
        );
        return;
      }

      if (otp.trim().length < 6) {
        setError('জিমেইলে পাওয়া ৬ ডিজিটের OTP কোডটি লিখুন।');
        return;
      }
      if (password.trim().length < 4) {
        setError('নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
        return;
      }

      setLoading(true);
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        email: emailCheck.value,
        token: otp.trim(),
        type: 'email',
      });
      if (verifyErr) {
        setError('OTP কোডটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে। আবার চেষ্টা করুন।');
        return;
      }

      const student = await resetStudentPasswordWithOtp({
        email: emailCheck.value,
        newPassword: password.trim(),
      });
      if (onAuthenticated) onAuthenticated(student);
      onClose();
    } catch (err) {
      setError(err?.message || 'লগইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 font-bn">
              {mode === 'reset' ? 'পাসওয়ার্ড রিসেট (জিমেইল OTP)' : 'স্টুডেন্ট অ্যাকাউন্ট লগইন'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 font-bn">
              {mode === 'reset'
                ? 'আপনার নিবন্ধিত জিমেইলে ৬ ডিজিটের অস্থায়ী OTP নিয়ে নতুন পাসওয়ার্ড সেট করুন।'
                : 'জিমেইল (বা মোবাইল) এবং পাসওয়ার্ড দিয়ে সহজেই লগইন করে পরীক্ষা দিন।'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        {mode !== 'reset' ? (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => resetFlow('login')}
              className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition font-bn ${
                mode === 'login' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              লগইন (আগে অ্যাকাউন্ট থাকলে)
            </button>
            <button
              type="button"
              onClick={() => resetFlow('register')}
              className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition font-bn ${
                mode === 'register' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              নতুন অ্যাকাউন্ট তৈরি
            </button>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bn">
            <span className="font-bold text-amber-900">অস্থায়ী OTP দিয়ে পাসওয়ার্ড রিসেট</span>
            <button
              type="button"
              onClick={() => resetFlow('login')}
              className="cursor-pointer font-bold text-emerald-700 hover:underline"
            >
              ← লগইনে ফিরুন
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  আপনার পূর্ণ নাম *
                </label>
                <div className="relative mt-1">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="সঠিক নাম লিখুন"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-medium focus:border-emerald-600 focus:outline-none font-bn"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 font-bn">
                    মোবাইল নম্বর (১১ সংখ্যা) *
                  </label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-xs font-bold focus:border-emerald-600 focus:outline-none font-en"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-bn">
                    ডিপার্টমেন্ট *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium focus:border-emerald-600 focus:outline-none font-bn"
                  >
                    <option value="">নির্বাচন করুন...</option>
                    <option value="Civil (সিভিল)">Civil (সিভিল)</option>
                    <option value="Electrical (ইলেকট্রিক্যাল)">Electrical (ইলেকট্রিক্যাল)</option>
                    <option value="Mechanical (মেকানিক্যাল)">Mechanical (মেকানিক্যাল)</option>
                    <option value="CSE / IT">CSE / IT</option>
                    <option value="Architecture (আর্কিটেকচার)">Architecture (আর্কিটেকচার)</option>
                    <option value="General / Non-Tech (সাধারণ)">General / Non-Tech (সাধারণ)</option>
                    <option value="অন্যান্য (Other)">অন্যান্য (Other)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 font-bn">
              {mode === 'login'
                ? 'ইউজার আইডি (জিমেইল বা মোবাইল) *'
                : mode === 'reset'
                  ? 'আপনার নিবন্ধিত জিমেইল / ইমেইল *'
                  : 'জিমেইল / ইমেইল *'}
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type={mode === 'login' ? 'text' : 'email'}
                value={email}
                disabled={mode === 'reset' && otpSent}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  mode === 'login' ? 'example@gmail.com বা 017XXXXXXXX' : 'yourname@gmail.com'
                }
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-medium focus:border-emerald-600 focus:outline-none disabled:bg-slate-100 font-en"
              />
            </div>
          </div>

          {mode === 'reset' && otpSent && (
            <div>
              <label className="block text-xs font-bold text-slate-700 font-bn">
                জিমেইলে পাওয়া OTP কোড (৬–৮ ডিজিট) *
              </label>
              <div className="relative mt-1">
                <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-emerald-600" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="ইমেইলে পাওয়া OTP কোড লিখুন"
                  autoFocus
                  className="w-full rounded-xl border border-emerald-500 py-2.5 pl-10 pr-4 text-base font-extrabold tracking-widest focus:border-emerald-600 focus:outline-none font-en"
                />
              </div>
            </div>
          )}

          {(mode !== 'reset' || otpSent) && (
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  {mode === 'reset'
                    ? 'নতুন পাসওয়ার্ড সেট করুন (কমপক্ষে ৪ অক্ষর) *'
                    : 'পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর) *'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => resetFlow('reset')}
                    className="cursor-pointer text-[11px] font-bold text-emerald-700 hover:underline font-bn"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'reset' ? 'নতুন পাসওয়ার্ড লিখুন' : 'পাসওয়ার্ড লিখুন'}
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-10 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  title={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  className="absolute inset-y-0 right-3 flex cursor-pointer items-center text-slate-400 hover:text-emerald-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {info && (
            <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 font-bn">
              {info}
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 font-bn">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (mode === 'reset' && !otpSent && otpCooldownSec > 0)}
            className="w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 font-bn"
          >
            {loading
              ? 'অপেক্ষা করুন...'
              : mode === 'login'
                ? 'লগইন করুন'
                : mode === 'register'
                  ? 'অ্যাকাউন্ট তৈরি করে প্রবেশ করুন'
                  : otpSent
                    ? 'পাসওয়ার্ড রিসেট করে লগইন করুন ✓'
                    : otpCooldownSec > 0
                      ? `অপেক্ষা করুন (${otpCooldownSec} সেকেন্ড)`
                      : 'জিমেইলে রিসেট OTP পাঠান'}
          </button>

          {mode === 'reset' && otpSent && (
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp('');
                setInfo('');
              }}
              className="w-full cursor-pointer text-center text-xs font-bold text-slate-500 hover:text-emerald-700 font-bn"
            >
              ইমেইল পরিবর্তন / পুনরায় OTP পাঠান
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
