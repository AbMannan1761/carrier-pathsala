import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  Loader2,
  Mail,
  PenTool,
  Save,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  adminAddWrittenSubmission,
  adminGetWrittenSubmissions,
  adminListWrittenExams,
  adminUpsertWrittenExam,
  uploadWrittenPdfFile,
} from '../../services/platformApi';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import { formatCountdownCompact, getExamScheduleStatus } from '../exam/examUtils';
import { WrittenAnswerEvaluatorModal } from './WrittenAnswerEvaluatorModal';

export function WrittenExamsAdminSection({ refreshKey = 0 }) {
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [uploadingId, setUploadingId] = useState('');
  const [filterExamId, setFilterExamId] = useState('lged-w-1');
  const [openSubFolder, setOpenSubFolder] = useState(''); // '' | 'questions' | 'submissions'
  const [notice, setNotice] = useState('');
  const [evaluatingSub, setEvaluatingSub] = useState(null);
  const [showManualUpload, setShowManualUpload] = useState(false);
  const [manualExamId, setManualExamId] = useState('lged-w-1');
  const [manualName, setManualName] = useState('');
  const [manualMobile, setManualMobile] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualFile, setManualFile] = useState(null);
  const [manualSaving, setManualSaving] = useState(false);
  const [emailingSubId, setEmailingSubId] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [examRows, subRows] = await Promise.all([
        adminListWrittenExams(),
        adminGetWrittenSubmissions('all'),
      ]);
      setExams(examRows);
      setSubmissions(subRows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll, refreshKey]);

  const handleFieldChange = (id, field, value) => {
    setExams((prev) => prev.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex)));
  };

  const handleSaveExam = async (exam) => {
    setSavingId(exam.id);
    setNotice('');
    try {
      const saved = await adminUpsertWrittenExam(exam);
      setExams((prev) => prev.map((ex) => (ex.id === exam.id ? { ...ex, ...saved } : ex)));
      setNotice(`✓ "${exam.title}" সফলভাবে সেভ করা হয়েছে!`);
    } catch (err) {
      setNotice(`ত্রুটি: ${err?.message || 'সেভ করা যায়নি।'}`);
    } finally {
      setSavingId('');
    }
  };

  const handleUploadQuestionPdf = async (exam, file) => {
    if (!file) return;
    setUploadingId(exam.id);
    setNotice('');
    try {
      const uploaded = await uploadWrittenPdfFile(file, 'questions');
      const nextExam = {
        ...exam,
        questionPdfUrl: uploaded.url,
        questionPdfName: uploaded.name,
      };
      const saved = await adminUpsertWrittenExam(nextExam);
      setExams((prev) => prev.map((ex) => (ex.id === exam.id ? { ...ex, ...saved } : ex)));
      setNotice(`✓ "${exam.title}"-এর প্রশ্নপত্র (PDF) আপলোড ও সেভ সম্পন্ন হয়েছে!`);
    } catch (err) {
      setNotice(`ত্রুটি: ${err?.message || 'PDF আপলোড করা যায়নি।'}`);
    } finally {
      setUploadingId('');
    }
  };

  const handleManualSubmission = async (e) => {
    e.preventDefault();
    if (!manualName.trim() || !manualFile) {
      setNotice('ত্রুটি: শিক্ষার্থীর নাম এবং উত্তরপত্র PDF ফাইল নির্বাচন করুন।');
      return;
    }
    setManualSaving(true);
    setNotice('');
    try {
      const uploaded = await uploadWrittenPdfFile(manualFile, 'answers');
      const added = await adminAddWrittenSubmission({
        writtenExamId: manualExamId,
        studentName: manualName.trim(),
        mobile: manualMobile.trim(),
        email: manualEmail.trim(),
        answerPdfUrl: uploaded.url,
        answerPdfName: uploaded.name,
      });
      setSubmissions((prev) => [added, ...prev.filter((s) => s.id !== added.id)]);
      setManualName('');
      setManualMobile('');
      setManualEmail('');
      setManualFile(null);
      setShowManualUpload(false);
      setNotice(`✓ "${added.studentName}"-এর উত্তরপত্র (${uploaded.name}) ম্যানুয়ালি যুক্ত হয়েছে! এখন "মূল্যায়ন করুন" বাটনে ক্লিক করে খাতা দেখতে পারবেন।`);
    } catch (err) {
      setNotice(`ত্রুটি: ${err?.message || 'ম্যানুয়ালি উত্তরপত্র যুক্ত করা যায়নি।'}`);
    } finally {
      setManualSaving(false);
    }
  };

  const handleSendEvaluationEmail = async (sub) => {
    if (!sub?.email) {
      setNotice('ত্রুটি: শিক্ষার্থীর ইমেইল ঠিকানা পাওয়া যায়নি।');
      return;
    }
    const examObj = exams.find((ex) => ex.id === sub.writtenExamId);
    const examTitle = examObj?.title || sub.writtenExamId;
    const total = sub.totalMarks || 50;
    const marks = sub.obtainedMarks ?? 0;

    setEmailingSubId(sub.id);
    setNotice('');
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.functions.invoke('send-portal-email', {
          body: {
            type: 'written-evaluation',
            to: sub.email,
            studentName: sub.studentName,
            examTitle,
            obtainedMarks: marks,
            totalMarks: total,
            teacherComment: sub.teacherComment || '',
            evaluatedPdfUrl: sub.evaluatedPdfUrl || '',
          },
        });
        if (!error && data?.sent) {
          setEmailingSubId(null);
          setNotice(
            `✓ "${sub.studentName}"-এর ইমেইলে (${sub.email}) রেজাল্ট রিপোর্ট ও মূল্যায়নকৃত PDF পাঠানো হয়েছে!`
          );
          return;
        }
      } catch {
        // Fall back to mailto below
      }
    }

    setEmailingSubId(null);
    const pct = total ? Math.round((Number(marks) / Number(total)) * 100) : 0;
    const subject = encodeURIComponent(
      `Career Pathshala — লিখিত পরীক্ষার ফলাফল ও মূল্যায়ন রিপোর্ট (${marks}/${total})`
    );
    const body = encodeURIComponent(
      `আসসালামু আলাইকুম ${sub.studentName},\n\n` +
        `আপনার "${examTitle}" পরীক্ষার উত্তরপত্র মূল্যায়ন সম্পন্ন হয়েছে।\n\n` +
        `📊 ফলাফল রিপোর্ট:\n` +
        `• প্রাপ্ত নম্বর: ${marks} / ${total} (${pct}%)\n` +
        (sub.teacherComment ? `• শিক্ষকের মন্তব্য: ${sub.teacherComment}\n` : '') +
        (sub.evaluatedPdfUrl
          ? `\n📄 মূল্যায়নকৃত উত্তরপত্র (PDF) দেখুন ও ডাউনলোড করুন:\n${sub.evaluatedPdfUrl}\n`
          : '') +
        `\nশুভেচ্ছান্তে,\nCareer Pathshala (ক্যারিয়ার পাঠশালা)`
    );
    window.location.href = `mailto:${encodeURIComponent(sub.email)}?subject=${subject}&body=${body}`;
    setNotice(`✓ "${sub.studentName}"-এর জন্য ইমেইল অ্যাপে রেজাল্ট রিপোর্ট ও PDF লিংক প্রস্তুত করা হয়েছে।`);
  };

  const visibleSubmissions =
    filterExamId === 'all'
      ? submissions
      : submissions.filter((s) => s.writtenExamId === filterExamId);

  const nextFocusExamId =
    exams.find((ex) => getExamScheduleStatus(ex, nowMs).phase === 'live')?.id ||
    exams.find((ex) => getExamScheduleStatus(ex, nowMs).phase === 'upcoming')?.id ||
    '';

  return (
    <section className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 font-en">
            <FileText className="h-3.5 w-3.5" /> Written Exam Portal Manager (8 Models)
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
            লিখিত পরীক্ষার প্রশ্নপত্র (PDF) ও উত্তরপত্র ব্যবস্থাপনা
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 font-bn">
            এখান থেকে প্রতিটি মডেলের প্রশ্ন PDF আপলোড করুন — নির্ধারিত সময়ে (সন্ধ্যা ৭:০০ টা) শিক্ষার্থীর পোর্টালে স্বয়ংক্রিয়ভাবে প্রকাশিত হবে।
          </p>
        </div>
      </div>

      {notice && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 font-bn">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="mt-6 flex items-center justify-center gap-2 py-8 text-xs font-bold text-slate-500 font-bn">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" /> লোড হচ্ছে...
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {/* Sub-folder 1 & 2 Selector Buttons (both collapsed by default) */}
          <div className="grid gap-3 sm:grid-cols-2 font-bn">
            <button
              type="button"
              onClick={() =>
                setOpenSubFolder((prev) => (prev === 'questions' ? '' : 'questions'))
              }
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                openSubFolder === 'questions'
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    openSubFolder === 'questions'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-indigo-700 border border-slate-200'
                  }`}
                >
                  {openSubFolder === 'questions' ? (
                    <FolderOpen className="h-4 w-4" />
                  ) : (
                    <Folder className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    ফোল্ডার ১: প্রশ্নপত্র (PDF) আপলোড ও সেভ
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    LGED লিখিত মডেল ০১–০৮ প্রশ্ন ব্যবস্থাপনা
                  </div>
                </div>
              </div>
              {openSubFolder === 'questions' ? (
                <ChevronUp className="h-4 w-4 text-indigo-700" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setOpenSubFolder((prev) => (prev === 'submissions' ? '' : 'submissions'))
              }
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                openSubFolder === 'submissions'
                  ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-500/20'
                  : 'border-slate-200 bg-slate-50 hover:border-rose-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    openSubFolder === 'submissions'
                      ? 'bg-rose-600 text-white'
                      : 'bg-white text-rose-700 border border-slate-200'
                  }`}
                >
                  {openSubFolder === 'submissions' ? (
                    <FolderOpen className="h-4 w-4" />
                  ) : (
                    <Folder className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    ফোল্ডার ২: শিক্ষার্থীদের জমাকৃত উত্তরপত্র ({submissions.length}টি)
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    মডেলভিত্তিক খাতা, লাল-কলম মূল্যায়ন ও নম্বর প্রদান
                  </div>
                </div>
              </div>
              {openSubFolder === 'submissions' ? (
                <ChevronUp className="h-4 w-4 text-rose-700" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>
          </div>

          {openSubFolder === 'questions' && (
            <div className="space-y-3 pt-2">
              {exams.map((ex) => {
                const schedule = getExamScheduleStatus(ex, nowMs);
                const isNextFocus = ex.id === nextFocusExamId;
                return (
              <div
                key={ex.id}
                className={`rounded-2xl border p-4 font-bn transition ${
                  isNextFocus && schedule.phase === 'live'
                    ? 'border-2 border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/15'
                    : isNextFocus
                      ? 'border-2 border-amber-400 bg-amber-50/40 ring-2 ring-amber-400/20'
                      : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-indigo-700 px-2 py-0.5 text-xs font-bold text-white">
                        মডেল {ex.modelNo}
                      </span>
                      {schedule.phase === 'live' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          🟢 চলমান • বাকি: {formatCountdownCompact(schedule.remainingMs)}
                        </span>
                      )}
                      {isNextFocus && schedule.phase === 'upcoming' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                          🎯 পরবর্তী পরীক্ষা • শুরু হতে বাকি: {formatCountdownCompact(schedule.remainingMs)}
                        </span>
                      )}
                      {!isNextFocus && schedule.phase === 'upcoming' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          আসন্ন
                        </span>
                      )}
                      {schedule.phase === 'ended' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          ✓ সম্পন্ন
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                        {ex.examDateLabel}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={ex.title}
                      onChange={(e) => handleFieldChange(ex.id, 'title', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 focus:border-indigo-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-50">
                      {uploadingId === ex.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>{ex.questionPdfUrl ? 'প্রশ্ন PDF বদলান' : 'প্রশ্ন PDF আপলোড'}</span>
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        className="hidden"
                        onChange={(e) => handleUploadQuestionPdf(ex, e.target.files?.[0])}
                      />
                    </label>

                    {ex.questionPdfUrl && (
                      <a
                        href={ex.questionPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>দেখুন ({ex.questionPdfName || 'PDF'})</span>
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={savingId === ex.id}
                      onClick={() => handleSaveExam(ex)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {savingId === ex.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>সেভ</span>
                    </button>
                  </div>
                </div>
              </div>
                );
              })}
            </div>
          )}

          {/* Student Answer Submissions — Organized Model-by-Model */}
          {openSubFolder === 'submissions' && (
          <div className="border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 font-bn">
                  LGED লিখিত পরীক্ষা — শিক্ষার্থীদের জমাকৃত উত্তরপত্র (PDF) ({visibleSubmissions.length}টি)
                </h3>
                <p className="text-[11px] text-slate-500 font-bn">
                  প্রতিটি মডেলের উত্তরপত্র আলাদা ট্যাবে সাজানো আছে — নিচ থেকে মডেল নির্বাচন করুন।
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowManualUpload((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 font-bn"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{showManualUpload ? 'ফর্ম বন্ধ করুন' : 'ম্যানুয়ালি উত্তরপত্র যোগ করুন'}</span>
                </button>
              </div>
            </div>

            {/* Model-wise Tabs */}
            <div className="mt-3 flex flex-wrap gap-2">
              {exams.map((ex) => {
                const count = submissions.filter((s) => s.writtenExamId === ex.id).length;
                const active = filterExamId === ex.id;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setFilterExamId(ex.id);
                      setManualExamId(ex.id);
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition font-bn ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-white'
                    }`}
                  >
                    <span>মডেল {ex.modelNo}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold font-en ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setFilterExamId('all')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition font-bn ${
                  filterExamId === 'all'
                    ? 'border-slate-800 bg-slate-800 text-white shadow-2xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                <span>সকল মডেল ({submissions.length})</span>
              </button>
            </div>

            {showManualUpload && (
              <form
                onSubmit={handleManualSubmission}
                className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 font-bn"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold text-indigo-950">
                    ম্যানুয়ালি শিক্ষার্থীর উত্তরপত্র (PDF) যুক্ত করুন (ইমেইল বা সরাসরি প্রাপ্ত খাতা)
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowManualUpload(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <select
                    value={manualExamId}
                    onChange={(e) => setManualExamId(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                  >
                    {exams.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        মডেল {ex.modelNo}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="শিক্ষার্থীর নাম *"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                  />
                  <input
                    type="tel"
                    value={manualMobile}
                    onChange={(e) => setManualMobile(e.target.value)}
                    placeholder="মোবাইল নম্বর"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium font-en"
                  />
                  <input
                    type="email"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    placeholder="ইমেইল / জিমেইল"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium font-en"
                  />
                  <input
                    type="file"
                    required
                    accept="application/pdf,.pdf"
                    onChange={(e) => setManualFile(e.target.files?.[0] || null)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                  />
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={manualSaving}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {manualSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>{manualSaving ? 'আপলোড হচ্ছে...' : 'উত্তরপত্র যুক্ত করুন'}</span>
                  </button>
                </div>
              </form>
            )}

            {visibleSubmissions.length === 0 ? (
              <div className="mt-3 rounded-2xl bg-slate-50 p-5 text-center text-xs font-semibold text-slate-500 font-bn">
                এখনো কোনো শিক্ষার্থী লিখিত উত্তরপত্র (PDF) আপলোড করেনি।
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-bn">
                      <th className="py-2.5 pr-3">মডেল</th>
                      <th className="py-2.5 pr-3">শিক্ষার্থী</th>
                      <th className="py-2.5 pr-3">মোবাইল ও ইমেইল</th>
                      <th className="py-2.5 pr-3">উত্তরপত্র PDF</th>
                      <th className="py-2.5 pr-3">শিক্ষকের মূল্যায়ন</th>
                      <th className="py-2.5 pr-3">মূল্যায়নকৃত উত্তরপত্র</th>
                      <th className="py-2.5 pr-3">প্রদানকৃত নম্বর</th>
                      <th className="py-2.5 pr-3">জমার সময়</th>
                      <th className="py-2.5">ইমেইল রিপোর্ট</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-bn">
                    {visibleSubmissions.map((sub) => {
                      const isEvaluated =
                        sub.obtainedMarks !== null && sub.obtainedMarks !== undefined;
                      return (
                        <tr key={sub.id}>
                          <td className="py-2.5 pr-3 font-bold text-indigo-700">
                            {sub.writtenExamId}
                          </td>
                          <td className="py-2.5 pr-3 font-bold text-slate-900">{sub.studentName}</td>
                          <td className="py-2.5 pr-3 font-en">
                            <div>{sub.mobile}</div>
                            <div className="text-[11px] text-slate-500">{sub.email}</div>
                          </td>
                          <td className="py-2.5 pr-3">
                            <a
                              href={sub.answerPdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              download={sub.answerPdfName}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-100"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span>{sub.answerPdfName || 'উত্তরপত্র দেখুন'}</span>
                            </a>
                          </td>
                          <td className="py-2.5 pr-3">
                            <button
                              type="button"
                              onClick={() => setEvaluatingSub(sub)}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 font-bold shadow-2xs ${
                                isEvaluated
                                  ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  : 'bg-rose-600 text-white hover:bg-rose-700'
                              }`}
                            >
                              <PenTool className="h-3 w-3" />
                              <span>{isEvaluated ? 'পুনঃমূল্যায়ন' : 'মূল্যায়ন করুন'}</span>
                            </button>
                          </td>
                          <td className="py-2.5 pr-3">
                            {sub.evaluatedPdfUrl ? (
                              <a
                                href={sub.evaluatedPdfUrl}
                                target="_blank"
                                rel="noreferrer"
                                download={sub.evaluatedPdfName}
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-bold text-indigo-800 hover:bg-indigo-100"
                              >
                                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                <span>মূল্যায়নকৃত PDF</span>
                              </a>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">
                                মূল্যায়ন হয়নি
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3">
                            {isEvaluated ? (
                              <span className="inline-flex items-center rounded-lg bg-emerald-100 px-2.5 py-1 font-extrabold text-emerald-900 font-en">
                                {sub.obtainedMarks} / {sub.totalMarks || 50}
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-500">{sub.date}</td>
                          <td className="py-2.5">
                            {isEvaluated ? (
                              <button
                                type="button"
                                disabled={emailingSubId === sub.id}
                                onClick={() => handleSendEvaluationEmail(sub)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-60"
                                title="ফলাফল রিপোর্ট ও মূল্যায়নকৃত PDF ইমেইলে পাঠান"
                              >
                                {emailingSubId === sub.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Mail className="h-3 w-3" />
                                )}
                                <span>ইমেইল পাঠান</span>
                              </button>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">
                                আগে মূল্যায়ন করুন
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          )}
        </div>
      )}

      {evaluatingSub && (
        <WrittenAnswerEvaluatorModal
          submission={evaluatingSub}
          onClose={() => setEvaluatingSub(null)}
          onSaved={(updated) => {
            if (updated) {
              setSubmissions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
              setNotice(
                `✓ "${updated.studentName}"-এর মূল্যায়ন সেভ হয়েছে (প্রাপ্ত নম্বর: ${updated.obtainedMarks} / ${updated.totalMarks || 50})!`
              );
            }
          }}
        />
      )}
    </section>
  );
}
