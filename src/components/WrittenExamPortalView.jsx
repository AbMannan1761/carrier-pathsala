import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Maximize2,
  Minimize2,
  Play,
  Upload,
} from 'lucide-react';
import {
  adminListWrittenExams,
  DEFAULT_WRITTEN_EXAMS,
  fetchWrittenPortalState,
  submitWrittenAnswer,
  uploadWrittenPdfFile,
} from '../services/platformApi';
import { formatCountdownCompact, getExamScheduleStatus } from './exam/examUtils';

const EXAM_DURATION_MS = 60 * 60 * 1000; // 1 hour
const UPLOAD_GRACE_MS = 15 * 60 * 1000; // 15 minutes after exam ends

export function WrittenExamPortalView({
  portalToken = '',
  previewEnrollment = null,
  isAdminPreview = false,
  onNavigate,
}) {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(Boolean(portalToken || previewEnrollment));
  const [portalState, setPortalState] = useState(null);
  const [error, setError] = useState('');
  const [uploadingExamId, setUploadingExamId] = useState('');
  const [uploadNotice, setUploadNotice] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [startedTimes, setStartedTimes] = useState({});
  const [collapsedBoards, setCollapsedBoards] = useState({});
  const [adminExamsFallback, setAdminExamsFallback] = useState([]);
  const isMobileBrowser =
    typeof navigator !== 'undefined' &&
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const loadPortal = useCallback(async (tok, idVal) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWrittenPortalState({
        portalToken: tok || '',
        identifier: idVal || '',
      });
      setPortalState(res);
      if (!res?.found) {
        setError('এই লিংক বা ইমেইল/মোবাইলে কোনো রেজিস্ট্রেশন পাওয়া যায়নি।');
      }
    } catch (err) {
      setError(err?.message || 'পোর্টাল লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (portalToken) {
      loadPortal(portalToken, '');
    } else if (isAdminPreview && previewEnrollment) {
      loadPortal('', previewEnrollment.mobile || previewEnrollment.email || '');
      adminListWrittenExams()
        .then((rows) => {
          if (Array.isArray(rows) && rows.length > 0) {
            setAdminExamsFallback(rows);
          }
        })
        .catch(() => {});
    }
  }, [portalToken, isAdminPreview, previewEnrollment, loadPortal]);

  const handleLookup = (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('আপনার নিবন্ধিত ইমেইল বা ১১ সংখ্যার মোবাইল নম্বর লিখুন।');
      return;
    }
    loadPortal('', identifier.trim());
  };

  const handleUploadAnswer = async (exam, file) => {
    if (!file || !portalState?.enrollment?.portalToken) return;
    setUploadingExamId(exam.id);
    setError('');
    setUploadNotice('');
    try {
      const uploaded = await uploadWrittenPdfFile(file, 'answers');
      const savedSub = await submitWrittenAnswer({
        portalToken: portalState.enrollment.portalToken,
        writtenExamId: exam.id,
        answerPdfUrl: uploaded.url,
        answerPdfName: uploaded.name,
      });
      setPortalState((prev) => ({
        ...prev,
        submissions: [savedSub, ...(prev?.submissions || [])],
      }));
      setUploadNotice(`✓ "${exam.title}"-এর উত্তরপত্র (${uploaded.name}) সফলভাবে জমা হয়েছে এবং এই পরীক্ষাটি ফ্রিজ করা হয়েছে।`);
    } catch (err) {
      setError(err?.message || 'উত্তরপত্র আপলোড করা যায়নি।');
    } finally {
      setUploadingExamId('');
    }
  };

  const effectivePortalState =
    isAdminPreview &&
    previewEnrollment &&
    (!portalState?.found || portalState?.status !== 'verified')
      ? {
          found: true,
          status: 'verified',
          enrollment: {
            ...previewEnrollment,
            status: previewEnrollment.status || 'pending',
          },
          exams: portalState?.exams?.length
            ? portalState.exams
            : adminExamsFallback.length
              ? adminExamsFallback
              : DEFAULT_WRITTEN_EXAMS,
          submissions: portalState?.submissions || [],
        }
      : portalState;

  const submissionsMap = new Map(
    (effectivePortalState?.submissions || []).map((s) => [s.writtenExamId, s])
  );

  const studentStoragePrefix = `cp_written_start_${
    effectivePortalState?.enrollment?.portalToken ||
    effectivePortalState?.enrollment?.mobile ||
    'student'
  }_`;

  const getStartedAt = (examId) => {
    if (startedTimes[examId]) return startedTimes[examId];
    try {
      const raw = localStorage.getItem(`${studentStoragePrefix}${examId}`);
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  };

  const handleStartWrittenExam = (examId) => {
    const ts = Date.now();
    try {
      localStorage.setItem(`${studentStoragePrefix}${examId}`, String(ts));
    } catch {
      // Ignore storage failure
    }
    setStartedTimes((prev) => ({ ...prev, [examId]: ts }));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 font-bn">
              LGED / HED লিখিত পরীক্ষা পোর্টাল (Exam Center)
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl font-bn">
              ব্যক্তিগত লিখিত পরীক্ষা ও উত্তরপত্র আপলোড পোর্টাল
            </h1>
            <p className="mt-1 text-xs text-emerald-100/90 sm:text-sm font-bn">
              প্রতিটি নির্ধারিত তারিখে সন্ধ্যা ৭:০০ টা – রাত ১২:০০ টার মধ্যে &quot;পরীক্ষা শুরু করুন&quot; বাটনে ক্লিক করে ১ ঘণ্টার লিখিত পরীক্ষা দিতে পারবেন (১ ঘণ্টা পর প্রশ্ন হাইড হবে এবং PDF উত্তরপত্র আপলোডের জন্য ১৫ মিনিট সময় পাবেন)।
            </p>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('lged-written')}
              className="cursor-pointer rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 font-bn"
            >
              রুটিন ও রেজিস্ট্রেশন পেজ দেখুন
            </button>
          )}
        </div>
      </div>

      {/* Lookup Card when no token or not loaded */}
      {!isAdminPreview && (!effectivePortalState || !effectivePortalState.found) && (
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 font-bn">
            আপনার পোর্টালে প্রবেশ করুন
          </h2>
          <p className="mt-1 text-xs text-slate-500 font-bn">
            ভেরিফিকেশনের পর আপনার ইমেইলে পাঠানো পোর্টাল লিংকে ক্লিক করুন অথবা নিচে আপনার নিবন্ধিত ইমেইল বা ফোন নম্বর দিন।
          </p>
          <form onSubmit={handleLookup} className="mt-4 space-y-3">
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="নিবন্ধিত ইমেইল বা মোবাইল নম্বর (017XXXXXXXX)"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 font-bn"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>পোর্টাল খুলুন</span>
            </button>
          </form>
          {error && (
            <div className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 font-bn">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Pending Verification State */}
      {!isAdminPreview && effectivePortalState?.found && effectivePortalState.status !== 'verified' && (
        <div className="mx-auto max-w-xl rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center shadow-sm font-bn">
          <Clock className="mx-auto h-10 w-10 text-amber-600" />
          <h2 className="mt-3 text-lg font-extrabold text-amber-950">
            আপনার রেজিস্ট্রেশন ভেরিফিকেশন পেন্ডিং আছে
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
            প্রিয় <strong>{effectivePortalState.enrollment?.studentName}</strong>, আপনার বিকাশ পেমেন্ট তথ্য জমা হয়েছে। অ্যাডমিন প্যানেল থেকে ভেরিফাই করা মাত্রই আপনার পোর্টাল সক্রিয় হবে এবং ইমেইলে লিংক পৌঁছে যাবে।
          </p>
        </div>
      )}

      {/* Verified Student Individual Portal with 8 Exam Rows */}
      {effectivePortalState?.found && effectivePortalState.status === 'verified' && (
        <div className="space-y-5">
          {isAdminPreview && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-900 font-bn">
              👁️ অ্যাডমিন প্রিভিউ মোড — {effectivePortalState.enrollment.studentName}-এর ব্যক্তিগত পোর্টালটি যেমন দেখাবে (স্ট্যাটাস: {previewEnrollment?.status === 'verified' ? 'Verified ✓' : 'Pending — ভেরিফাই করলে শিক্ষার্থী প্রবেশ করতে পারবে'})
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 font-bn">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ভেরিফাইড পরীক্ষার্থী পোর্টাল
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-slate-900">
                {effectivePortalState.enrollment.studentName}
              </div>
              <div className="text-xs font-semibold text-slate-600 font-en">
                {effectivePortalState.enrollment.mobile} • {effectivePortalState.enrollment.email}
              </div>
            </div>
            <span className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 shadow-2xs">
              মোট পরীক্ষা: {(effectivePortalState.exams || []).length}টি • সম্পন্ন: {submissionsMap.size}টি
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 font-bn">
              {error}
            </div>
          )}
          {uploadNotice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 font-bn">
              {uploadNotice}
            </div>
          )}

          {/* 8 Long Horizontal Model Cards / Rows (Live/Next Exam highlighted with countdown) */}
          <div className="space-y-4">
            {(() => {
              const allExamsList = [...(effectivePortalState.exams || [])];
              const nextUpcomingId =
                allExamsList.find((item) => getExamScheduleStatus(item, nowMs).phase === 'upcoming')?.id || '';
              return allExamsList
                .sort((a, b) => {
                  const aLive = getExamScheduleStatus(a, nowMs).phase === 'live' && !submissionsMap.get(a.id);
                  const bLive = getExamScheduleStatus(b, nowMs).phase === 'live' && !submissionsMap.get(b.id);
                  if (aLive !== bLive) return aLive ? -1 : 1;
                  const aNext = a.id === nextUpcomingId;
                  const bNext = b.id === nextUpcomingId;
                  if (aNext !== bNext) return aNext ? -1 : 1;
                  return (a.modelNo || 0) - (b.modelNo || 0);
                })
                .map((ex) => {
              const schedule = getExamScheduleStatus(ex, nowMs);
              const submission = submissionsMap.get(ex.id);
              const isSubmitted = Boolean(submission);
              const isEnded = schedule.phase === 'ended';
              const isLive = schedule.phase === 'live';
              const isUpcoming = schedule.phase === 'upcoming';
              const isNextUpcoming = isUpcoming && ex.id === nextUpcomingId;

              const startedAtMs = isLive && !isSubmitted ? getStartedAt(ex.id) : 0;
              const hasStarted = startedAtMs > 0;
              const examEndMs = hasStarted ? startedAtMs + EXAM_DURATION_MS : 0;
              const uploadEndMs = hasStarted ? examEndMs + UPLOAD_GRACE_MS : 0;
              const inExamPhase = hasStarted && nowMs < examEndMs;
              const inUploadGracePhase = hasStarted && nowMs >= examEndMs && nowMs < uploadEndMs;
              const isPersonalExpired = hasStarted && nowMs >= uploadEndMs;

              const isFrozen = isSubmitted || isEnded || isPersonalExpired;
              const isBoardOpen = isLive && hasStarted && !isSubmitted && !isPersonalExpired && !collapsedBoards[ex.id];

              return (
                <div
                  key={ex.id}
                  className={`rounded-3xl border transition font-bn ${
                    isFrozen
                      ? 'border-slate-200 bg-slate-50/90 p-4 shadow-2xs sm:p-5'
                      : isLive
                        ? 'border-2 border-emerald-500 bg-gradient-to-b from-emerald-50/60 via-white to-white p-5 shadow-md ring-2 ring-emerald-500/15 sm:p-6'
                        : isNextUpcoming
                          ? 'border-2 border-amber-400 bg-gradient-to-b from-amber-50/60 via-white to-white p-5 shadow-md ring-2 ring-amber-400/20 sm:p-6'
                          : 'border-slate-200 bg-white p-4 shadow-2xs sm:p-5'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    {/* Left: Exam Info */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-emerald-800 px-2.5 py-0.5 text-xs font-extrabold text-white">
                          মডেল {ex.modelNo}
                        </span>
                        {isSubmitted && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" /> জমা সম্পন্ন (ফ্রিজড)
                          </span>
                        )}
                        {!isSubmitted && (isEnded || isPersonalExpired) && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                            <Archive className="h-3 w-3" /> আর্কাইভ মোড (সময় শেষ)
                          </span>
                        )}
                        {!isSubmitted && isLive && !hasStarted && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            🟢 আজকের পরীক্ষা প্রস্তুত • শুরু করতে ক্লিক করুন
                          </span>
                        )}
                        {!isSubmitted && isLive && inExamPhase && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            ⏱ পরীক্ষা চলছে • বাকি: {formatCountdownCompact(examEndMs - nowMs)}
                          </span>
                        )}
                        {!isSubmitted && isLive && inUploadGracePhase && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            ⏰ টাইম আপ! PDF আপলোডের বাকি সময়: {formatCountdownCompact(uploadEndMs - nowMs)}
                          </span>
                        )}
                        {isNextUpcoming && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-0.5 text-[11px] font-extrabold text-white shadow-2xs">
                            🎯 পরবর্তী পরীক্ষা • শুরু হতে বাকি: {formatCountdownCompact(schedule.remainingMs)}
                          </span>
                        )}
                        {isUpcoming && !isNextUpcoming && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                            📅 আসন্ন পরীক্ষা
                          </span>
                        )}
                      </div>

                      <h3 className={`font-extrabold text-slate-900 ${isLive && !isFrozen ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'}`}>
                        {ex.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{ex.examDateLabel}</span>
                      </div>
                    </div>

                    {/* Right: Compact Action Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {isUpcoming ? (
                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900">
                          <Lock className="h-4 w-4" />
                          <span>নির্ধারিত সময়ে প্রশ্ন প্রকাশিত হবে</span>
                        </div>
                      ) : isSubmitted ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={submission.answerPdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-200"
                          >
                            <Archive className="h-4 w-4" />
                            <span>জমাকৃত উত্তর ({submission.answerPdfName})</span>
                          </a>
                          {submission.obtainedMarks !== null && submission.obtainedMarks !== undefined && (
                            <span className="inline-flex items-center rounded-xl bg-emerald-700 px-3 py-2 text-xs font-extrabold text-white">
                              প্রাপ্ত নম্বর: {submission.obtainedMarks} / {submission.totalMarks || 50}
                            </span>
                          )}
                          {submission.evaluatedPdfUrl && (
                            <a
                              href={submission.evaluatedPdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
                            >
                              <FileText className="h-4 w-4" />
                              <span>মূল্যায়নকৃত উত্তরপত্র (PDF)</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      ) : isEnded || isPersonalExpired ? (
                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600">
                          <Lock className="h-4 w-4" />
                          <span>আর্কাইভ মোড • আপলোড বন্ধ</span>
                        </div>
                      ) : !hasStarted ? (
                        <button
                          type="button"
                          onClick={() => handleStartWrittenExam(ex.id)}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
                        >
                          <Play className="h-4 w-4 fill-current" />
                          <span>পরীক্ষা শুরু করুন (১ ঘণ্টা)</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedBoards((prev) => ({
                              ...prev,
                              [ex.id]: !prev[ex.id],
                            }))
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          {isBoardOpen ? (
                            <>
                              <Minimize2 className="h-4 w-4" />
                              <span>বোর্ড ছোট করুন</span>
                            </>
                          ) : (
                            <>
                              <Maximize2 className="h-4 w-4" />
                              <span>পরীক্ষা বোর্ড বড় করুন</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Formal notice when 15-min post-exam PDF upload window expires */}
                  {!isSubmitted && isPersonalExpired && (
                    <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-relaxed text-rose-950 font-bn">
                      <div className="flex items-start gap-2.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        <div className="space-y-2">
                          <p className="font-extrabold text-rose-900">
                            ⏰ অতিরিক্ত ১৫ মিনিট সময় অতিক্রান্ত হয়েছে — প্রশ্ন ও আপলোড বন্ধ করা হয়েছে।
                          </p>
                          <p className="font-semibold text-rose-900/90">
                            আপনি যেহেতু নির্ধারিত ১৫ মিনিট অতিক্রান্ত করেছেন এবং যথাসময়ে উত্তরপত্র (PDF) আপলোড করতে পারেননি, তাই আপনার পোর্টালে আপলোড বন্ধ করা হয়েছে। যদি আপনার কোনো যথাযথ কারণ থাকে, তাহলে{' '}
                            <strong className="font-en underline">carrierpathsala@gmail.com</strong>{' '}
                            ইমেইলে আপনার উত্তরপত্রটি (PDF) এবং যথাযথ কারণ ব্যাখ্যাসহ পাঠিয়ে দিন।
                          </p>
                          <div>
                            <a
                              href={`mailto:carrierpathsala@gmail.com?subject=${encodeURIComponent(
                                `বিলম্বিত উত্তরপত্র ও কারণ — ${ex.title} (${effectivePortalState.enrollment.studentName})`
                              )}&body=${encodeURIComponent(
                                `নাম: ${effectivePortalState.enrollment.studentName}\nমোবাইল: ${effectivePortalState.enrollment.mobile}\nইমেইল: ${effectivePortalState.enrollment.email}\nপরীক্ষা: ${ex.title}\n\nবিলম্বের যথাযথ কারণ:\n(এখানে আপনার কারণ লিখুন এবং উত্তরপত্রের PDF সংযুক্ত করুন)`
                              )}`}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-2xs hover:bg-rose-700"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              <span>ইমেইল পাঠান (carrierpathsala@gmail.com)</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Expanded Interactive Exam Board: Large Scrollable PDF + Side Upload Panel */}
                  {isBoardOpen && (
                    <div className="mt-5 grid gap-5 border-t border-emerald-200/80 pt-5 lg:grid-cols-12">
                      {/* Left 8 cols: Large Scrollable Question PDF Board */}
                      <div className="lg:col-span-8">
                        {inExamPhase ? (
                          ex.questionPdfUrl ? (
                            <div className="overflow-hidden rounded-2xl border border-slate-300 bg-slate-100 shadow-inner">
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                                  <FileText className="h-4 w-4 text-indigo-600" />
                                  <span>প্রশ্নপত্র বোর্ড (নিচে স্ক্রল করে সব প্রশ্ন দেখুন)</span>
                                </span>
                                <a
                                  href={ex.questionPdfUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                                >
                                  <span>নতুন ট্যাবে খুলুন</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                              <iframe
                                src={
                                  isMobileBrowser && /^https?:\/\//i.test(ex.questionPdfUrl)
                                    ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(ex.questionPdfUrl)}`
                                    : ex.questionPdfUrl
                                }
                                title={`${ex.title} প্রশ্নপত্র`}
                                className="h-[520px] w-full bg-white sm:h-[680px]"
                              />
                            </div>
                          ) : (
                            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-bold text-slate-500">
                              প্রশ্নপত্র এখনো আপলোড হয়নি
                            </div>
                          )
                        ) : (
                          <div className="flex h-72 flex-col items-center justify-center rounded-2xl border-2 border-rose-200 bg-rose-50 p-6 text-center">
                            <Clock className="h-12 w-12 text-rose-600" />
                            <h4 className="mt-3 text-lg font-extrabold text-rose-900">
                              ⏰ টাইম আপ! পরীক্ষার ১ ঘণ্টা সময় শেষ
                            </h4>
                            <p className="mt-1.5 max-w-md text-xs font-semibold text-rose-800">
                              প্রশ্নপত্র হাইড করা হয়েছে। এখন ডানপাশের বাটন থেকে আপনার উত্তরপত্র (PDF) আপলোড করুন।
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right 4 cols: Live Timer & PDF Answer Upload Board */}
                      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 lg:col-span-4">
                        <div className="space-y-4">
                          <div
                            className={`rounded-2xl p-4 text-center shadow-2xs ${
                              inUploadGracePhase
                                ? 'border border-rose-300 bg-rose-600 text-white'
                                : 'border border-emerald-300 bg-white text-emerald-950'
                            }`}
                          >
                            <div className="text-[11px] font-bold uppercase tracking-wide opacity-85">
                              {inUploadGracePhase
                                ? 'উত্তরপত্র আপলোডের বাকি সময়'
                                : 'পরীক্ষার বাকি সময় (১ ঘণ্টা)'}
                            </div>
                            <div className="mt-1 text-2xl font-extrabold font-en">
                              {formatCountdownCompact(
                                inUploadGracePhase ? uploadEndMs - nowMs : examEndMs - nowMs
                              )}
                            </div>
                          </div>

                          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 space-y-1.5">
                            <div className="font-extrabold text-slate-900">নির্দেশনা:</div>
                            <p>১. বাম পাশের প্রশ্নপত্র স্ক্রল করে দেখে খাতায় লিখুন।</p>
                            <p>২. ১ ঘণ্টা পর প্রশ্ন হাইড হয়ে যাবে ও উত্তরপত্র (PDF) আপলোডের জন্য ১৫ মিনিট সময় পাবেন।</p>
                            <p>৩. PDF আপলোড করার সাথে সাথেই পরীক্ষা সম্পন্ন হয়ে ফ্রিজ হবে।</p>
                          </div>
                        </div>

                        <label
                          className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl px-4 py-5 text-center text-white shadow-md transition ${
                            inUploadGracePhase
                              ? 'animate-pulse bg-rose-600 hover:bg-rose-700'
                              : 'bg-emerald-600 hover:bg-emerald-700'
                          }`}
                        >
                          {uploadingExamId === ex.id ? (
                            <Loader2 className="h-7 w-7 animate-spin" />
                          ) : (
                            <Upload className="h-7 w-7" />
                          )}
                          <span className="text-sm font-extrabold">
                            {uploadingExamId === ex.id
                              ? 'আপলোড হচ্ছে...'
                              : inUploadGracePhase
                                ? 'এখনই উত্তরপত্র (PDF) আপলোড করুন'
                                : 'উত্তরপত্র (PDF) আপলোড করুন'}
                          </span>
                          <span className="text-[11px] text-white/85">
                            শুধুমাত্র PDF ফাইল নির্বাচন করুন
                          </span>
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            disabled={uploadingExamId === ex.id}
                            className="hidden"
                            onChange={(e) => handleUploadAnswer(ex, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              );
            });
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
