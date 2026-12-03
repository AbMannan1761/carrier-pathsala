import React, { useState } from 'react';
import { Phone, User, X } from 'lucide-react';
import { validateBDMobile, validateStudentName } from '../utils/validation';

export function StudentAuthModal({ isOpen, onClose, onLoginStudent, existingRegistrations = [] }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const mobCheck = validateBDMobile(mobile);
    if (!mobCheck.valid) {
      setError(mobCheck.message);
      return;
    }

    // Check if account already exists by mobile number
    const existing = existingRegistrations.find((r) => r.mobile === mobCheck.value);
    if (existing) {
      setError('');
      onLoginStudent({
        studentName: existing.studentName,
        mobile: existing.mobile,
        email: existing.email || '',
        district: existing.district || '',
        isReturning: true,
      });
      onClose();
      return;
    }

    const nameCheck = validateStudentName(name);
    if (!nameCheck.valid) {
      setError(nameCheck.message);
      return;
    }

    setError('');
    onLoginStudent({
      studentName: nameCheck.value,
      mobile: mobCheck.value,
      email: '',
      district: '',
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
              শিক্ষার্থী লগইন / অ্যাকাউন্ট
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 font-bn">
              একবার অ্যাকাউন্ট করলে আর ২য় বার করতে হবে না। আপনার সব পরীক্ষার হিসাব এখানেই থাকবে।
            </p>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
              আপনার পূর্ণ নাম *
            </label>
            <div className="relative mt-1">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="সঠিক নাম লিখুন (আগে অ্যাকাউন্ট থাকলে অটো লগইন হবে)"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-medium focus:border-emerald-600 focus:outline-none font-bn"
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
            লগইন / শুরু করুন
          </button>
        </form>
      </div>
    </div>
  );
}
