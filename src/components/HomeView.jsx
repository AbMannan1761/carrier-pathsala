import React, { useEffect, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Award,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  Lock,
  Share2,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { COURSES } from '../data/platformData';
import { fetchAndRecordPublicStats } from '../services/platformApi';
import { buildShareableExamUrl, copyTextToClipboard } from '../utils/router';
import { formatCountdownCompact, getExamScheduleStatus } from './exam/examUtils';
import { ScheduleLockModal } from './exam/ScheduleLockModal';

function useCountUp(target, durationMs = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const end = Math.max(0, Number(target) || 0);
    if (end === 0) {
      setValue(0);
      return;
    }
    const start = 0;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * eased);
      setValue(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return value;
}

export function HomeView({ exams = [], onStartExam, onNavigate }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [siteStats, setSiteStats] = useState({
    totalVisits: 0,
    totalExamsTaken: 0,
    totalRegistrations: 0,
  });

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAndRecordPublicStats()
      .then((res) => {
        if (active && res) setSiteStats(res);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  const animatedVisits = useCountUp(siteStats.totalVisits);
  const animatedExams = useCountUp(siteStats.totalExamsTaken);
  const animatedRegs = useCountUp(siteStats.totalRegistrations);

  const getScheduleBadge = (ex) => {
    const status = getExamScheduleStatus(ex, nowMs);
    if (!status.hasSchedule) return null;
    if (status.phase === 'upcoming') {
      return {
        text: `⏳ শুরু হতে বাকি: ${formatCountdownCompact(status.remainingMs)}`,
        cls: 'bg-amber-50 text-amber-800 border border-amber-200',
      };
    }
    if (status.phase === 'live') {
      return {
        text: `🟢 চলমান • বাকি: ${formatCountdownCompact(status.remainingMs)}`,
        cls: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
      };
    }
    return {
      text: '🔒 পরীক্ষার সময় শেষ • পরবর্তী এক্সামের জন্য অপেক্ষা করুন',
      cls: 'bg-rose-50 text-rose-700 border border-rose-200',
    };
  };
  const [copiedExamId, setCopiedExamId] = useState('');
  const [blockedNoticeId, setBlockedNoticeId] = useState('');
  const [lockedModalExam, setLockedModalExam] = useState(null);
  const [showArchivedExams, setShowArchivedExams] = useState(false);
  const [tonightPendingNotice, setTonightPendingNotice] = useState(false);
  const [homeCategory, setHomeCategory] = useState('ALL');

  const tonightUploadedExam =
    exams.find((ex) => ex.id === 'caab-model-3') ||
    exams.find((ex) => ex.isCustom && ex.startTimeISO === '2026-12-13T20:00:00+06:00') ||
    exams.find((ex) => ex.isCustom && ex.questions?.length === 50) ||
    exams.find((ex) => ex.isCustom);

  const tonightExamCard = {
    ...(tonightUploadedExam || {}),
    id: tonightUploadedExam?.id || 'tonight-8pm-50marks',
    title: tonightUploadedExam?.title || 'ক্যাব পরীক্ষার প্রস্তুতি (সাধারণ জ্ঞান)',
    subtitle:
      tonightUploadedExam?.subtitle ||
      'রাত ৮:০০ টা থেকে রাত ১২:০০ টা পর্যন্ত যেকোনো সময় পরীক্ষা দেওয়া যাবে। শুরু হলে ২৫ মিনিট পর স্বয়ংক্রিয়ভাবে সাবমিট হবে।',
    category: tonightUploadedExam?.category || 'CAAB',
    durationMinutes: 25,
    startTimeISO: tonightUploadedExam?.startTimeISO || '2026-12-13T20:00:00+06:00',
    endTimeISO: tonightUploadedExam?.endTimeISO || '2026-12-14T00:00:00+06:00',
    examWindow:
      tonightUploadedExam?.examWindow ||
      'রবিবার, ১৩ই ডিসেম্বর ২০২৬ • রাত ৮:০০ টা – রাত ১২:০০ টা',
    questions: tonightUploadedExam?.questions || [],
  };
  const tonightSchedule = getExamScheduleStatus(tonightExamCard, nowMs);
  const tonightBadge = getScheduleBadge(tonightExamCard);

  const activeExams = exams.filter(
    (ex) =>
      ex.id !== tonightUploadedExam?.id &&
      getExamScheduleStatus(ex, nowMs).phase !== 'ended'
  );
  const archivedExams = exams.filter((ex) => getExamScheduleStatus(ex, nowMs).phase === 'ended');

  const homeCategories = [
    { id: 'ALL', label: 'সকল পরীক্ষা' },
    { id: 'WRITTEN', label: 'লিখিত (LGED / HED)' },
    ...Array.from(new Set(activeExams.map((ex) => ex.category).filter(Boolean))).map((cat) => ({
      id: cat,
      label: cat,
    })),
  ];

  const visibleHomeExams =
    homeCategory === 'ALL'
      ? activeExams
      : homeCategory === 'WRITTEN'
        ? []
        : activeExams.filter((ex) => ex.category === homeCategory);

  const handleCopyExamLink = async (examId) => {
    try {
      await copyTextToClipboard(buildShareableExamUrl(examId));
      setCopiedExamId(examId);
      setTimeout(() => setCopiedExamId((prev) => (prev === examId ? '' : prev)), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const scrollToExams = () => {
    document.getElementById('all-exams')?.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Section: Career Pathshala Overview First */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-800 text-white">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-400 blur-3xl" />
          <div className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-amber-400 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 py-10 text-center sm:px-6 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-4 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-sm font-bn">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Career Pathshala (ক্যারিয়ার পাঠশালা) — স্বপ্ন থেকে সাফল্যের পথে</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl font-bn">
              আপনার সরকারি ও কর্পোরেট ক্যারিয়ারের{' '}
              <span className="text-amber-300">স্মার্ট ডিজিটাল পাঠশালা</span>
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg font-bn">
              CAAB, LGED, BCS, প্রাইমারি শিক্ষক, ব্যাংক জব এবং NTRCA-এর পূর্ণাঙ্গ অনলাইন মডেল
              টেস্ট, বিষয়ভিত্তিক কোর্স, স্টাডি নোটস এবং তাৎক্ষণিক ফলাফল ও মেধাতালিকা—সবকিছু এখন
              একই প্ল্যাটফর্মে।
            </p>

            <div className="flex flex-col justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={scrollToExams}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:bg-amber-300 sm:w-auto sm:text-base font-bn"
              >
                <span>সকল পরীক্ষাসমূহ দেখুন</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </button>

              <button
                onClick={() => onNavigate('courses')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto sm:text-base font-bn"
              >
                <GraduationCap className="h-5 w-5 shrink-0 text-amber-300" />
                <span>সকল কোর্স দেখুন</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('lged-written')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-amber-500/20 px-5 py-3.5 text-sm font-bold text-amber-200 backdrop-blur-sm transition hover:bg-amber-500/30 sm:w-auto sm:text-base font-bn"
              >
                <FileSpreadsheet className="h-5 w-5 shrink-0 text-amber-300" />
                <span>LGED / HED লিখিত পরীক্ষা (১০০/-)</span>
              </button>
            </div>

            <div className="mx-auto grid max-w-2xl grid-cols-3 gap-3 border-t border-white/15 pt-5 sm:gap-4">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-xs">
                <div className="flex items-center justify-center gap-1.5 text-lg font-extrabold text-amber-300 sm:text-2xl font-en">
                  <Eye className="h-4 w-4 text-emerald-300 sm:h-5 sm:w-5" />
                  <span>{animatedVisits.toLocaleString('en-US')}</span>
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-emerald-100/90 sm:text-xs font-bn">
                  মোট ওয়েবসাইট ভিজিটর
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-xs">
                <div className="flex items-center justify-center gap-1.5 text-lg font-extrabold text-amber-300 sm:text-2xl font-en">
                  <ClipboardCheck className="h-4 w-4 text-emerald-300 sm:h-5 sm:w-5" />
                  <span>{animatedExams.toLocaleString('en-US')}</span>
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-emerald-100/90 sm:text-xs font-bn">
                  পরীক্ষায় অংশগ্রহণ
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-xs">
                <div className="flex items-center justify-center gap-1.5 text-lg font-extrabold text-amber-300 sm:text-2xl font-en">
                  <Users className="h-4 w-4 text-emerald-300 sm:h-5 sm:w-5" />
                  <span>{animatedRegs.toLocaleString('en-US')}</span>
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-emerald-100/90 sm:text-xs font-bn">
                  নিবন্ধিত শিক্ষার্থী
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Organized Exam Hub: All Available Model Tests */}
      <section id="all-exams" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 font-en">
              Online Exam Center
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
              সকল মডেল টেস্ট ও অনলাইন পরীক্ষাসমূহ
            </h2>
            <p className="mt-1 text-sm text-slate-600 font-bn">
              আপনার পছন্দের পরীক্ষা বেছে নিয়ে এখনই অংশগ্রহণ করুন — CAAB, LGED ও বিষয়ভিত্তিক মডেল টেস্ট।
            </p>
          </div>
          <button
            onClick={() => onNavigate('exam')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700 font-bn"
          >
            <span>পরীক্ষা কেন্দ্রে যান</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Tabs (includes teacher-uploaded MCQ & Written) */}
        <div className="mt-5 flex flex-wrap gap-2 font-bn">
          {homeCategories.map((cat) => {
            const active = homeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setHomeCategory(cat.id)}
                className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Featured Card #1: LGED / HED Written Batch (100 Tk) */}
          {(homeCategory === 'ALL' || homeCategory === 'WRITTEN') && (
          <div className="flex flex-col justify-between rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-amber-50 via-white to-emerald-50/40 p-6 shadow-md ring-2 ring-amber-400/20 transition hover:-translate-y-1 hover:shadow-lg">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-bold text-white font-bn">
                  LGED / HED লিখিত
                </span>
                <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold text-white font-bn">
                  ফি: মাত্র ৳১০০ টাকা
                </span>
              </div>

              <h3 className="mt-4 text-lg font-extrabold text-slate-900 font-bn">
                LGED / HED লিখিত অনলাইন মডেল পরীক্ষা (৮টি পরীক্ষা)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 font-bn">
                সিভিল ইঞ্জিনিয়ারিং লিখিত প্রস্তুতির ৮টি বিশেষ মডেল টেস্ট • বাংলা, ইংরেজি, সাধারণ জ্ঞান (৩০) + সিভিল (২০) = ৫০ নম্বর।
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-700 font-bn">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-600" /> ১ ঘণ্টা (সন্ধ্যা ৭টা – রাত ১২টা)
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-800">
                  ৮টি পরীক্ষা • ৳১০০/-
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900">
                  শুরু: ১৫ ডিসেম্বর – ৪ ফেব্রুয়ারি
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('lged-written')}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 font-bn"
              >
                <span>এনরোল করুন ও রুটিন দেখুন (৳১০০)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          )}

          {/* Featured Card #2: Tonight 8:00 PM Live Model Test (50 Marks • 25 Min) */}
          {homeCategory === 'ALL' && tonightSchedule.phase !== 'ended' && (
          <div className="flex flex-col justify-between rounded-3xl border-2 border-emerald-500 bg-gradient-to-b from-emerald-50 via-white to-teal-50/40 p-6 shadow-md ring-2 ring-emerald-500/20 transition hover:-translate-y-1 hover:shadow-lg">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white font-bn">
                  রাত ৮:০০ টায় পরীক্ষা
                </span>
                <span className="rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white font-bn">
                  ৫০ নম্বর • ২৫ মিনিট
                </span>
              </div>

              <h3 className="mt-4 text-lg font-extrabold text-slate-900 font-bn">
                {tonightExamCard.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 font-bn">
                {tonightExamCard.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-700 font-bn">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-600" /> ২৫ মিনিট (অটো সাবমিট)
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-800">
                  পূর্ণমান: ৫০
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900">
                  আজ রাত ৮:০০ টা – রাত ১২:০০ টা
                </span>
              </div>

              {tonightBadge && (
                <div className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold font-bn ${tonightBadge.cls}`}>
                  {tonightBadge.text}
                </div>
              )}
              {tonightPendingNotice && (
                <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 font-bn">
                  প্রশ্নপত্র এখনো আপলোড হচ্ছে—অ্যাডমিন প্রশ্ন পাবলিশ করা মাত্রই এখান থেকে পরীক্ষা শুরু করতে পারবেন।
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (tonightSchedule.isLocked) {
                    setLockedModalExam(tonightExamCard);
                    return;
                  }
                  if (tonightUploadedExam && tonightUploadedExam.questions?.length > 0) {
                    onStartExam({
                      ...tonightUploadedExam,
                      durationMinutes: 25,
                      startTimeISO: tonightExamCard.startTimeISO,
                      endTimeISO: tonightExamCard.endTimeISO,
                      examWindow: tonightExamCard.examWindow,
                    });
                    return;
                  }
                  setTonightPendingNotice(true);
                }}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold shadow-sm transition font-bn ${tonightSchedule.phase === 'ended'
                    ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                    : tonightSchedule.phase === 'upcoming'
                      ? 'bg-amber-100 text-amber-950 hover:bg-amber-200'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
              >
                {tonightSchedule.phase === 'upcoming' ? (
                  <>
                    <Clock className="h-4 w-4" />
                    <span>রাত ৮:০০ টায় রিভিল হবে (অপেক্ষা করুন)</span>
                  </>
                ) : tonightSchedule.phase === 'ended' ? (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>পরীক্ষার সময় শেষ</span>
                  </>
                ) : (
                  <>
                    <span>পরীক্ষা শুরু করুন (২৫ মিনিট)</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
          )}

          {visibleHomeExams.map((ex) => (
            <div
              key={ex.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold font-en ${ex.category === 'CAAB'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-100 text-emerald-800'
                      }`}
                  >
                    {ex.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-500 font-bn">
                    <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" />
                    {ex.questions.length}টি প্রশ্ন
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-slate-900 font-bn">{ex.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 font-bn">
                  {ex.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-700 font-bn">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" /> {ex.durationMinutes} মিনিট
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-800">
                    পূর্ণমান: {ex.questions.length}
                  </span>
                  {ex.examWindow && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800">
                      {ex.examWindow}
                    </span>
                  )}
                </div>
                {(() => {
                  const badge = getScheduleBadge(ex);
                  if (!badge) return null;
                  return (
                    <div
                      className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold font-bn ${badge.cls}`}
                    >
                      {badge.text}
                    </div>
                  );
                })()}
              </div>

              <div className="mt-6 flex items-center gap-2">
                {(() => {
                  const schedule = getExamScheduleStatus(ex, nowMs);
                  const isEnded = schedule.isLocked && schedule.phase === 'ended';
                  const isUpcoming = schedule.isLocked && schedule.phase === 'upcoming';
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        if (isEnded) {
                          setBlockedNoticeId(ex.id);
                          setLockedModalExam(ex);
                          return;
                        }
                        if (isUpcoming) {
                          setLockedModalExam(ex);
                          return;
                        }
                        onStartExam(ex.id);
                      }}
                      className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition font-bn ${isEnded
                          ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                          : isUpcoming
                            ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                            : 'bg-slate-900 text-white hover:bg-emerald-600'
                        }`}
                    >
                      {isEnded ? (
                        <>
                          <Lock className="h-4 w-4" />
                          <span>পরীক্ষাটি এখন সচল নয়</span>
                        </>
                      ) : isUpcoming ? (
                        <>
                          <Clock className="h-4 w-4 text-amber-700" />
                          <span>সময় হয়নি • অপেক্ষা করুন</span>
                        </>
                      ) : (
                        <>
                          <span>পরীক্ষা দিন</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => handleCopyExamLink(ex.id)}
                  title="সরাসরি পরীক্ষার লিংক কপি করুন"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {copiedExamId === ex.id ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Share2 className="h-4 w-4" />
                  )}
                </button>
              </div>
              {blockedNoticeId === ex.id && (
                <div className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 font-bn">
                  🔒 পরীক্ষাটি এখন সচল নয় — নির্ধারিত পরীক্ষার সময়সীমা শেষ হয়ে গেছে।
                </div>
              )}
            </div>
          ))}
        </div>

        {archivedExams.length > 0 && (
          <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-700 font-bn">
                <Archive className="h-4 w-4 text-slate-500" />
                <span>আর্কাইভ / পূর্ববর্তী সমাপ্ত পরীক্ষাসমূহ ({archivedExams.length}টি)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowArchivedExams((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 font-bn"
              >
                <span>{showArchivedExams ? 'আর্কাইভ লুকান' : 'আর্কাইভ দেখুন'}</span>
                {showArchivedExams ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {showArchivedExams && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {archivedExams.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 opacity-90"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700 font-en">
                          {ex.category}
                        </span>
                        <span className="text-xs font-bold text-slate-500 font-bn">
                          {ex.questions.length}টি প্রশ্ন
                        </span>
                      </div>
                      <h4 className="mt-3 text-base font-extrabold text-slate-800 font-bn">
                        {ex.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500 font-bn">{ex.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLockedModalExam(ex)}
                      className="mt-4 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-300 font-bn"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>পরীক্ষাটি এখন সচল নয় (আর্কাইভ)</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Core Platform Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 font-en">
            Why Career Pathshala
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
            একটি পূর্ণাঙ্গ EdTech প্ল্যাটফর্মের সকল সুবিধা
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ClipboardCheck,
              color: 'bg-emerald-50 text-emerald-600',
              title: 'স্মার্ট OMR পরীক্ষা সিস্টেম',
              desc: 'রিয়েল-টাইম কাউন্টডাউন টাইমার, প্রশ্ন রিভিউ মার্ক ও মোবাইল-বান্ধব OMR নেভিগেটর।',
            },
            {
              icon: FileSpreadsheet,
              color: 'bg-indigo-50 text-indigo-600',
              title: 'অ্যাডমিন ও বাল্ক আপলোড',
              desc: 'শিক্ষক/অ্যাডমিন প্যানেল থেকে নতুন প্রশ্ন আপলোড, টিচার অ্যাড এবং রেজাল্ট পাবলিশ কন্ট্রোল।',
            },
            {
              icon: BookOpenCheck,
              color: 'bg-amber-50 text-amber-600',
              title: 'কোর্স ও স্টাডি নোটস',
              desc: 'CAAB, LGED, BCS, Bank ও Primary-র বিষয়ভিত্তিক মডিউল, লেকচার নোট ও গাইড।',
            },
            {
              icon: TrendingUp,
              color: 'bg-sky-50 text-sky-600',
              title: 'সম্মিলিত মেধাতালিকা',
              desc: 'ফলাফল প্রকাশের পর প্রতিটি পরীক্ষার প্রাপ্ত নম্বর, সঠিকতা ও র‍্যাংকিংসহ ড্যাশবোর্ড।',
            },
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className={`inline-flex rounded-xl p-3 ${feat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 font-bn">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 font-bn">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Featured Courses Preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 font-en">
              Featured Programs
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
              জনপ্রিয় ক্যারিয়ার প্রস্তুতি কোর্সসমূহ
            </h2>
          </div>
          <button
            onClick={() => onNavigate('courses')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700 font-bn"
          >
            <span>সবগুলো কোর্স দেখুন</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {COURSES.slice(0, 3).map((course) => (
            <div
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 font-en">
                    {course.category}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 font-en">
                    {course.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 font-bn">{course.bnTitle}</h3>
                <p className="mt-1 text-xs font-medium text-slate-500 font-bn">
                  ইন্সট্রাক্টর: {course.instructor}
                </p>
                <p className="mt-3 text-sm text-slate-600 line-clamp-3 font-bn">
                  {course.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs text-slate-500 font-bn">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {course.students} শিক্ষার্থী
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {course.lessons} ক্লাস • {course.modelTests} টেস্ট
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-xl font-extrabold text-emerald-700 font-en">
                      ৳{course.price}
                    </span>
                    <span className="ml-2 text-xs text-slate-400 line-through font-en">
                      ৳{course.originalPrice}
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate('courses')}
                    className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-600 font-bn"
                  >
                    বিস্তারিত দেখুন
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Teacher / Admin Studio Callout */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:flex-row sm:p-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 font-en">
              <Award className="h-4 w-4" /> Admin &amp; Teacher Studio
            </div>
            <h3 className="text-2xl font-bold font-bn">
              শিক্ষক ও অ্যাডমিন প্যানেল থেকে নতুন পরীক্ষা ও রেজাল্ট পরিচালনা করুন
            </h3>
            <p className="max-w-2xl text-sm text-slate-300 font-bn">
              অনুমোদিত শিক্ষকরা অ্যাডমিন প্যানেলে লগইন করে নতুন MCQ প্রশ্ন আপলোড, সম্মিলিত মেধাতালিকা
              এবং রেজাল্ট পাবলিশ নিয়ন্ত্রণ করতে পারবেন।
            </p>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="shrink-0 cursor-pointer rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400 font-bn"
          >
            অ্যাডমিন প্যানেল খুলুন
          </button>
        </div>
      </section>
      <ScheduleLockModal
        exam={lockedModalExam}
        schedule={lockedModalExam ? getExamScheduleStatus(lockedModalExam, nowMs) : null}
        onClose={() => setLockedModalExam(null)}
      />
    </div>
  );
}
