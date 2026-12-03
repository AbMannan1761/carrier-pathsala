import React, { useState } from 'react';
import { KeyRound, Phone, User, X } from 'lucide-react';
import { validateBDMobile, validateStudentName } from '../utils/validation';

export function StudentAuthModal({
  isOpen,
  onClose,
  onLoginStudent,
  studentAccounts = [],
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const mobCheck = validateBDMobile(mobile);
    if (!mobCheck.valid) {
      setError(mobCheck.message);
      return;
    }

    if (password.trim().length < 4) {
      setError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
      return;
    }

    const existing = studentAccounts.find(
      (acc) => acc.userId === mobCheck.value || acc.mobile === mobCheck.value
    );

    if (mode === 'login') {
      if (!existing) {
        setError('এই মোবাইল নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি। নতুন অ্যাকাউন্ট তৈরি করুন।');
        return;
      }
      if (existing.password !== password.trim()) {
        setError('পাসওয়ার্ড ভুল হয়েছে! সঠিক পাসওয়ার্ড দিন।');
        return;
      }
      setError('');
      onLoginStudent({ ...existing, isReturning: true });
      onClose();
      return;
    }

    // Register mode
    if (existing) {
      setError('এই মোবাইল নম্বরে ইতিমধ্যেই অ্যাকাউন্ট রয়েছে! অনুগ্রহ করে "লগইন" ট্যাব থেকে প্রবেশ করুন।');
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

    setError('');
    onLoginStudent({
      userId: mobCheck.value,
      studentName: nameCheck.value,
      mobile: mobCheck.value,
      department: department.trim(),
      password: password.trim(),
      email: '',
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
              স্টুডেন্ট প্যানেল লগইন
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 font-bn">
              ইউজার আইডি (মোবাইল নম্বর) ও পাসওয়ার্ড দিয়ে লগইন করুন। একবার অ্যাকাউন্ট করলে আর ২য় বার করতে হবে না।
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
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition font-bn ${
              mode === 'login' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            লগইন (আগে অ্যাকাউন্ট থাকলে)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition font-bn ${
              mode === 'register' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            নতুন অ্যাকাউন্ট তৈরি
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
              ইউজার আইডি (১১ সংখ্যার মোবাইল নম্বর) *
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
              পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর) *
            </label>
            <div className="relative mt-1">
              <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="আপনার পাসওয়ার্ড দিন"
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
            className="w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 font-bn"
          >
            {mode === 'login' ? 'স্টুডেন্ট প্যানেলে প্রবেশ করুন' : 'অ্যাকাউন্ট তৈরি ও লগইন করুন'}
          </button>
        </form>
      </div>
    </div>
  );
}
