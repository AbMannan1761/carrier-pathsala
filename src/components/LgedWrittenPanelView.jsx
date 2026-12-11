import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  User,
} from 'lucide-react';
import { submitCourseEnrollment } from '../services/platformApi';
import { buildHashUrl, copyTextToClipboard } from '../utils/router';
import { validateBDMobile, validateEmail, validateStudentName } from '../utils/validation';

const LGED_ROUTINE = [
  {
    model: '০১',
    date: '১৫ ডিসেম্বর (মঙ্গলবার)',
    subjectGroup: 'বাংলা',
    generalTopics: '১. পত্র, বঙ্গানুবাদ / ভাবসম্প্রসারণ\n২. ণত্ব-ষত্ব বিধান, ব্যাস বাক্য সহ সমাস, শুদ্ধ বানান, বাগধারা, উপসর্গ',
    deptTopics: '১. কনস্ট্রাকশন প্রসেস\n২. জিওটেকনিক্যাল ইঞ্জিনিয়ারিং',
  },
  {
    model: '০২',
    date: '২৩ ডিসেম্বর (বুধবার)',
    subjectGroup: 'বাংলা',
    generalTopics: '১. রচনা, সারাংশ / সারমর্ম\n২. শব্দ, প্রকৃতি ও প্রত্যয়, বাগধারা ও এককথায় প্রকাশ, একই শব্দের ভিন্নার্থে প্রয়োগ',
    deptTopics: '১. স্ট্রাকচারাল মেকানিক্স\n২. স্ট্রেংথ অব ম্যাটেরিয়ালস',
  },
  {
    model: '০৩',
    date: '৩০ ডিসেম্বর (বুধবার)',
    subjectGroup: 'ইংরেজি',
    generalTopics: '১. Comprehension, Letter\n২. Right form of verb, Voice, Transformation, Idioms & Phrases',
    deptTopics: '১. সার্ভেয়িং\n২. এনভায়রনমেন্টাল ইঞ্জিনিয়ারিং',
  },
  {
    model: '০৪',
    date: '৬ জানুয়ারি (বুধবার)',
    subjectGroup: 'ইংরেজি',
    generalTopics: '১. Essay, Application\n২. Preposition, Narration, Correction, Subject-Verb Agreement',
    deptTopics: '১. হাইড্রোলজি\n২. হাইড্রোলিক্স',
  },
  {
    model: '০৫',
    date: '১৩ জানুয়ারি (বুধবার)',
    subjectGroup: 'সাধারণ জ্ঞান',
    generalTopics: '১. বাংলাদেশ বিষয়াবলি: সংবিধান, ভৌগোলিক অবস্থান, অর্থনীতি, বাজেট, জিডিপি, মুদ্রাস্ফীতি, রেমিট্যান্স, প্রত্নতাত্ত্বিক নিদর্শন, শিল্প-বাণিজ্য, কৃষি ও পরিবেশ',
    deptTopics: '১. এস্টিমেটিং অ্যান্ড কস্টিং\n২. থিওরি অব স্ট্রাকচার',
  },
  {
    model: '০৬',
    date: '২০ জানুয়ারি (বুধবার)',
    subjectGroup: 'সাধারণ জ্ঞান',
    generalTopics: '১. আন্তর্জাতিক বিষয়াবলি: সংস্থা (রাজনৈতিক, অর্থনৈতিক, পরিবেশ, সামরিক জোট), যুদ্ধ, ভূ-রাজনীতি, চুক্তি, পররাষ্ট্রনীতি, বিখ্যাত স্থান ও বিশ্বায়ন',
    deptTopics: '১. ইঞ্জিনিয়ারিং ম্যাটেরিয়ালস\n২. ফাউন্ডেশন',
  },
  {
    model: '০৭',
    date: '২৭ জানুয়ারি (বুধবার)',
    subjectGroup: 'সাধারণ জ্ঞান',
    generalTopics: '১. বিজ্ঞান ও প্রযুক্তি\n২. মুক্তিযুদ্ধ, জাতিসংঘ ও অঙ্গসংগঠন',
    deptTopics: '১. ডিজাইন অব স্ট্রাকচার\n২. ট্রান্সপোর্টেশন ইঞ্জিনিয়ারিং',
  },
  {
    model: '০৮',
    date: '৪ ফেব্রুয়ারি (বৃহঃ)',
    subjectGroup: 'পূর্ণাঙ্গ মডেল',
    generalTopics: 'পূর্ণাঙ্গ লিখিত মডেল টেস্ট (বাংলা, ইংরেজি ও সাধারণ জ্ঞান: ৩০ নম্বর)',
    deptTopics: 'সম্পূর্ণ সিভিল ডিপার্টমেন্ট (২০ নম্বর)',
    isFinal: true,
  },
];

export function LgedWrittenPanelView({ studentAccount }) {
  const [studentName, setStudentName] = useState(() => studentAccount?.studentName || '');
  const [mobile, setMobile] = useState(() => studentAccount?.mobile || '');
  const [email, setEmail] = useState(() => studentAccount?.email || '');
  const [trxId, setTrxId] = useState('');
  const [paymentNumber, setPaymentNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = `${window.location.origin}${window.location.pathname}${buildHashUrl('lged-written')}`;

  const handleCopyShareLink = async () => {
    try {
      await copyTextToClipboard(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const nameCheck = validateStudentName(studentName);
    if (!nameCheck.valid) {
      setError(nameCheck.message);
      return;
    }
    const mobCheck = validateBDMobile(mobile);
    if (!mobCheck.valid) {
      setError(mobCheck.message);
      return;
    }
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.message);
      return;
    }
    if (trxId.trim().length < 5) {
      setError('সঠিক বিকাশ ট্রানজ্যাকশন আইডি (TrxID) কপি করে পেস্ট করুন।');
      return;
    }
    const payCheck = validateBDMobile(paymentNumber);
    if (!payCheck.valid) {
      setError('যে বিকাশ নম্বর থেকে টাকা পাঠিয়েছেন, সেই ১১ সংখ্যার নম্বরটি লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitCourseEnrollment({
        courseId: 'lged-hed-written',
        courseTitle: 'LGED / HED লিখিত অনলাইন মডেল পরীক্ষা (৮টি পরীক্ষা • ১০০ টাকা)',
        studentName: nameCheck.value,
        mobile: mobCheck.value,
        email: emailCheck.value,
        trxId: trxId.trim().toUpperCase(),
        paymentNumber: payCheck.value,
      });
      setSubmittedRecord(saved);
      setTrxId('');
      setPaymentNumber('');
    } catch (err) {
      setError(err?.message || 'তথ্য জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 overflow-x-hidden px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 font-bn">
              সিভিল ইঞ্জিনিয়ারিং স্পেশাল লিখিত ব্যাচ
            </span>
            <h1 className="text-2xl font-extrabold sm:text-3xl font-bn">
              LGED / HED লিখিত অনলাইন মডেল পরীক্ষা ও রেজিস্ট্রেশন প্যানেল
            </h1>
            <div className="flex flex-wrap gap-2.5 pt-1 text-xs font-bold font-bn">
              <span className="rounded-xl bg-white/15 px-3 py-1.5 text-amber-300">
                ৮টি লিখিত পরীক্ষা • ফি: ১০০ টাকা
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-300" />
                পরীক্ষা: সন্ধ্যা ৭:০০ টা – রাত ১২:০০ টা (সময়: ১ ঘণ্টা)
              </span>
              <span className="rounded-xl bg-white/15 px-3 py-1.5">
                পূর্ণমান: ৫০ (বাংলা/ইংরেজি/সাধারণ জ্ঞান: ৩০ + সিভিল: ২০)
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300 font-bn"
            >
              {copiedLink ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              <span>
                {copiedLink
                  ? 'ফর্মের লিংক কপি হয়েছে ✓'
                  : 'ফর্মের লিংক কপি করুন (Messenger / WhatsApp)'}
              </span>
            </button>
            <a
              href="#/written-portal"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/50 bg-emerald-700/70 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 font-bn"
            >
              <span>লিখিত পরীক্ষা পোর্টালে ঢুকুন →</span>
            </a>
            <a
              href="https://wa.me/8801821841009"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 font-bn"
            >
              <MessageCircle className="h-4 w-4 text-emerald-300" />
              <span>WhatsApp: 01821-841009</span>
            </a>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Enrollment & bKash Form (first on mobile) */}
        <div className="order-1 min-w-0 lg:order-2 lg:col-span-5">
          <div className="rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center font-bn">
              <div className="text-xs font-bold text-rose-700">
                ৮টি লিখিত মডেল পরীক্ষার মোট ফি: মাত্র ১০০ টাকা
              </div>
              <div className="mt-1 text-lg font-extrabold text-slate-900 font-en">
                bKash (Send Money): <span className="text-rose-700">01645-606711</span>
              </div>
              <div className="mt-1 text-[11px] font-semibold text-slate-600">
                পেমেন্ট করার পর নিচের ফর্মে ট্রানজ্যাকশন আইডি (TrxID) ও পেমেন্ট নম্বর দিন।
              </div>
            </div>

            {submittedRecord ? (
              <div className="mt-5 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 font-bn">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                  <h3 className="text-base font-extrabold">
                    আপনার রেজিস্ট্রেশন সফলভাবে জমা হয়েছে!
                  </h3>
                </div>
                <div className="space-y-1.5 rounded-xl bg-white p-3.5 text-xs text-slate-700">
                  <div>
                    <strong>নাম:</strong> {submittedRecord.studentName}
                  </div>
                  <div>
                    <strong>ফোন নম্বর:</strong>{' '}
                    <span className="font-en">{submittedRecord.mobile}</span>
                  </div>
                  <div>
                    <strong>ইমেইল:</strong>{' '}
                    <span className="font-en">{submittedRecord.email}</span>
                  </div>
                  <div>
                    <strong>বিকাশ TrxID:</strong>{' '}
                    <span className="font-bold text-emerald-700 font-en">
                      {submittedRecord.trxId}
                    </span>
                  </div>
                  <div>
                    <strong>পেমেন্ট নম্বর:</strong>{' '}
                    <span className="font-en">{submittedRecord.paymentNumber}</span>
                  </div>
                </div>
                <p className="text-xs font-semibold text-emerald-900">
                  আমাদের টিম পেমেন্ট যাচাই করে আপনার ইমেইল ও নম্বরে পরীক্ষার অ্যাক্সেস কনফার্ম করবে।
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/8801821841009?text=${encodeURIComponent(
                      `আসসালামু আলাইকুম, আমি LGED/HED লিখিত মডেল পরীক্ষার জন্য রেজিস্ট্রেশন করেছি।\nনাম: ${submittedRecord.studentName}\nফোন: ${submittedRecord.mobile}\nইমেইল: ${submittedRecord.email}\nTrxID: ${submittedRecord.trxId}\nপেমেন্ট নম্বর: ${submittedRecord.paymentNumber}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp-এ নিশ্চিত করুন
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    আরেকটি জমা দিন
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <h2 className="text-lg font-extrabold text-slate-900 font-bn">
                  কোর্স রেজিস্ট্রেশন ও বিকাশ তথ্য ফর্ম
                </h2>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-bn">
                    শিক্ষার্থীর পূর্ণ নাম *
                  </label>
                  <div className="relative mt-1">
                    <User className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="আপনার পূর্ণ নাম লিখুন"
                      className="w-full rounded-xl border border-slate-300 py-2 pl-10 pr-3.5 text-sm font-medium focus:border-emerald-600 focus:outline-none font-bn"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-bn">
                      ফোন নম্বর (১১ সংখ্যা) *
                    </label>
                    <div className="relative mt-1">
                      <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-bn">
                      ইমেইল / জিমেইল *
                    </label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@gmail.com"
                        className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm font-medium focus:border-emerald-600 focus:outline-none font-en"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-bn">
                    বিকাশ ট্রানজ্যাকশন আইডি (TrxID কপি করে পেস্ট করুন) *
                  </label>
                  <div className="relative mt-1">
                    <CreditCard className="absolute left-3.5 top-2.5 h-4 w-4 text-rose-500" />
                    <input
                      type="text"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="যেমন: BL8A2X9K3M"
                      className="w-full rounded-xl border border-slate-300 py-2 pl-10 pr-3.5 text-sm font-extrabold uppercase tracking-wide focus:border-emerald-600 focus:outline-none font-en"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-bn">
                    যে বিকাশ নম্বর থেকে পেমেন্ট করেছেন *
                  </label>
                  <div className="relative mt-1">
                    <ShieldCheck className="absolute left-3.5 top-2.5 h-4 w-4 text-emerald-600" />
                    <input
                      type="tel"
                      value={paymentNumber}
                      onChange={(e) => setPaymentNumber(e.target.value)}
                      placeholder="01XXXXXXXXX (পেমেন্টকৃত নম্বর)"
                      className="w-full rounded-xl border border-slate-300 py-2 pl-10 pr-3.5 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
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
                  disabled={submitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60 font-bn"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{submitting ? 'জমা হচ্ছে...' : 'তথ্য জমা দিয়ে কোর্সে জয়েন করুন ✓'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Full 8-Model Written Syllabus & Routine */}
        <div className="order-2 min-w-0 space-y-5 lg:order-1 lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl font-bn">
                <Calendar className="h-5 w-5 shrink-0 text-emerald-600" />
                LGED / HED লিখিত অনলাইন মডেল পরীক্ষার রুটিন ও সিলেবাস
              </h2>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
                ৮টি পরীক্ষা • ১৫ ডিসেম্বর – ৪ ফেব্রুয়ারি
              </span>
            </div>

            {/* Mobile Stacked Routine Cards (100% readable without horizontal scroll) */}
            <div className="mt-4 space-y-3 md:hidden">
              {LGED_ROUTINE.map((row) => (
                <div
                  key={row.model}
                  className={`rounded-2xl border p-4 font-bn ${
                    row.isFinal
                      ? 'border-amber-300 bg-amber-50/80'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-900">
                      <span className="rounded-lg bg-emerald-700 px-2 py-0.5 text-xs text-white">
                        মডেল {row.model}
                      </span>
                      <span>{row.date}</span>
                    </span>
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                      {row.subjectGroup}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] font-bold text-emerald-700">
                    সময়: সন্ধ্যা ৭টা – রাত ১২টা (১ ঘণ্টা)
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                    <div className="whitespace-pre-line">
                      <strong className="text-slate-900">সাধারণ (৩০):</strong>
                      {'\n'}
                      {row.generalTopics}
                    </div>
                    <div className="whitespace-pre-line border-t border-slate-200/70 pt-1.5">
                      <strong className="text-slate-900">ডিপার্টমেন্ট — সিভিল (২০):</strong>
                      {'\n'}
                      {row.deptTopics}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop / Tablet Full Routine Table */}
            <div className="mt-5 hidden overflow-x-auto md:block">
              <table className="w-full min-w-[640px] border-collapse border border-slate-200 text-left text-xs">
                <thead>
                  <tr className="bg-emerald-900 text-white font-bn">
                    <th className="border border-slate-300 px-3 py-2.5 text-center">মডেল</th>
                    <th className="border border-slate-300 px-3 py-2.5">তারিখ ও সময়</th>
                    <th className="border border-slate-300 px-3 py-2.5">
                      সাধারণ বিষয় (বাংলা / ইংরেজি / সাধারণ জ্ঞান: ৩০)
                    </th>
                    <th className="border border-slate-300 px-3 py-2.5">
                      ডিপার্টমেন্ট (সিভিল: ২০)
                    </th>
                  </tr>
                </thead>
                <tbody className="font-bn">
                  {LGED_ROUTINE.map((row) => (
                    <tr
                      key={row.model}
                      className={row.isFinal ? 'bg-amber-50 font-semibold' : 'even:bg-slate-50'}
                    >
                      <td className="border border-slate-200 px-3 py-2.5 text-center font-extrabold text-emerald-800">
                        {row.model}
                      </td>
                      <td className="border border-slate-200 px-3 py-2.5 font-bold text-slate-900">
                        <div>{row.date}</div>
                        <div className="mt-0.5 text-[11px] font-medium text-emerald-700">
                          সন্ধ্যা ৭টা – রাত ১২টা
                        </div>
                      </td>
                      <td className="whitespace-pre-line border border-slate-200 px-3 py-2.5 leading-relaxed text-slate-700">
                        <span className="mb-1 inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          {row.subjectGroup}
                        </span>
                        <div>{row.generalTopics}</div>
                      </td>
                      <td className="whitespace-pre-line border border-slate-200 px-3 py-2.5 leading-relaxed font-semibold text-slate-800">
                        {row.deptTopics}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bn">
                <div className="font-extrabold text-emerald-900">প্রশ্ন মানবণ্টন ও সময়</div>
                <div className="mt-1 space-y-0.5 text-slate-700">
                  <div>• বাংলা / ইংরেজি / সাধারণ জ্ঞান: ৩০ নম্বর</div>
                  <div>• ডিপার্টমেন্ট (সিভিল): ২০ নম্বর</div>
                  <div>• সর্বমোট: ৫০ নম্বর • সময়: ১ ঘণ্টা</div>
                </div>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-bn">
                <div className="font-extrabold text-amber-900">যোগাযোগ ও সাপোর্ট</div>
                <div className="mt-1 space-y-0.5 text-slate-700">
                  <div>• বিকাশ (সেন্ড মানি): 01645-606711</div>
                  <div>• WhatsApp: 01821-841009</div>
                  <div>• পরীক্ষা সন্ধ্যা ৭টা থেকে রাত ১২টার মধ্যে দেওয়া যাবে</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
