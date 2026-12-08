import React, { useState } from 'react';
import { KeyRound, Mail, Phone, User, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { validateBDMobile, validateEmail, validateStudentName } from '../utils/validation';

export function StudentAuthModal({
  isOpen,
  onClose,
  onLoginStudent,
  studentAccounts = [],
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetFlow = (nextMode) => {
    setMode(nextMode);
    setOtpSent(false);
    setOtp('');
    setError('');
    setInfo('');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.message);
      return;
    }

    const existing = studentAccounts.find(
      (acc) => (acc.email || '').toLowerCase() === emailCheck.value
    );

    if (mode === 'login') {
      if (!existing) {
        setError('এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি। "নতুন অ্যাকাউন্ট তৈরি" ট্যাব থেকে নিবন্ধন করুন।');
        return;
      }
    } else {
      const mobCheck = validateBDMobile(mobile);
      if (!mobCheck.valid) {
        setError(mobCheck.message);
        return;
      }
      const existingByMobile = studentAccounts.find(
        (acc) => acc.userId === mobCheck.value || acc.mobile === mobCheck.value
      );
      if (existing || existingByMobile) {
        setError('এই ইমেইল বা মোবাইল নম্বরে আগেই অ্যাকাউন্ট রয়েছে! "লগইন" ট্যাব থেকে OTP দিয়ে প্রবেশ করুন।');
        return;
      }
      const nameCheck = validateStudentName(name);
      if (!nameCheck.valid) {
        setError(nameCheck.message);
        return;
      }
      if (!department.trim()) {
        setError('অনুগ্রহ করে আপনার ডিপার্টমেন্ট (Department) নির্বাচন করুন।');
        return;
      }
    }

    if (!isSupabaseConfigured || !supabase) {
      setError('OTP পাঠানোর জন্য Supabase কানেকশন প্রয়োজন।');
      return;
    }

    setLoading(true);
    const { error: otpErr } = await supabase.auth.signInWithOtp({
      email: emailCheck.value,
      options: { shouldCreateUser: true },
    });
    setLoading(false);

    if (otpErr) {
      setError(`OTP পাঠানো যায়নি: ${otpErr.message}`);
      return;
    }

    setOtpSent(true);
    setInfo(`আপনার ইমেইলে (${emailCheck.value}) OTP কোড পাঠানো হয়েছে! Inbox বা Spam ফোল্ডার চেক করুন।`);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.message);
      return;
    }

    if (otp.trim().length < 6) {
      setError('ইমেইলে পাওয়া ৬ ডিজিটের OTP কোডটি লিখুন।');
      return;
    }

    setLoading(true);
    const { error: verifyErr } = await supabase.auth.verifyOtp({
      email: emailCheck.value,
      token: otp.trim(),
      type: 'email',
    });
    setLoading(false);

    if (verifyErr) {
      setError('OTP কোডটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে। আবার চেষ্টা করুন।');
      return;
    }

    if (mode === 'login') {
      const existing = studentAccounts.find(
        (acc) => (acc.email || '').toLowerCase() === emailCheck.value
      );
      onLoginStudent({ ...existing, isReturning: true });
      onClose();
      return;
    }

    const mobCheck = validateBDMobile(mobile);
    const nameCheck = validateStudentName(name);
    onLoginStudent({
      userId: mobCheck.value,
      studentName: nameCheck.value,
      mobile: mobCheck.value,
      department: department.trim(),
      email: emailCheck.value,
      password: `otp-${Date.now()}`,
      district: department.trim(),
      isReturning: false,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 font-bn">
              স্টুডেন্ট ইমেইল OTP লগইন
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 font-bn">
              জিমেইল / ইমেইলে ৬ ডিজিটের OTP কোড দিয়ে ভেরিফাই করে পরীক্ষা দিন। একবার অ্যাকাউন্ট হলেই আর করতে হবে না।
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

        <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="mt-5 space-y-3.5">
          {mode === 'register' && !otpSent && (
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

              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  মোবাইল নম্বর (১১ সংখ্যা) *
                </label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  ডিপার্টমেন্ট (Department) *
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-emerald-600 focus:outline-none font-bn"
                >
                  <option value="">ডিপার্টমেন্ট নির্বাচন করুন...</option>
                  <option value="Civil (সিভিল)">Civil (সিভিল)</option>
                  <option value="Electrical (ইলেকট্রিক্যাল)">Electrical (ইলেকট্রিক্যাল)</option>
                  <option value="Mechanical (মেকানিক্যাল)">Mechanical (মেকানিক্যাল)</option>
                  <option value="CSE / IT">CSE / IT</option>
                  <option value="Architecture (আর্কিটেকচার)">Architecture (আর্কিটেকচার)</option>
                  <option value="General / Non-Tech (সাধারণ)">General / Non-Tech (সাধারণ)</option>
                  <option value="অন্যান্য (Other)">অন্যান্য (Other)</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 font-bn">
              ইমেইল / জিমেইল (OTP যাবে) *
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                disabled={otpSent}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-medium focus:border-emerald-600 focus:outline-none disabled:bg-slate-100 font-en"
              />
            </div>
          </div>

          {otpSent && (
            <div>
              <label className="block text-xs font-bold text-slate-700 font-bn">
                ইমেইলে প্রাপ্ত OTP কোড *
              </label>
              <div className="relative mt-1">
                <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-emerald-600" />
                <input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="৬ ডিজিটের OTP লিখুন"
                  autoFocus
                  className="w-full rounded-xl border border-emerald-500 py-2.5 pl-10 pr-4 text-base font-extrabold tracking-widest focus:border-emerald-600 focus:outline-none font-en"
                />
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
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 font-bn"
          >
            {loading
              ? 'অপেক্ষা করুন...'
              : otpSent
              ? 'OTP যাচাই করে লগইন করুন ✓'
              : 'ইমেইলে OTP কোড পাঠান'}
          </button>

          {otpSent && (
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
