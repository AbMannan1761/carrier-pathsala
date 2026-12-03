import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Flag,
  Play,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { exportExamToCSV } from '../utils/questionParser';
import { validateBDMobile, validateStudentName } from '../utils/validation';

const BN_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExamEngine({
  exams,
  initialExamId,
  onSaveResult,
  studentAccount,
  onLoginStudent,
  studentAccounts = [],
  isResultPublished = false,
  role = 'student',
}) {
  const [selectedExamId, setSelectedExamId] = useState(initialExamId || exams[0]?.id);
  const selectedExam = useMemo(
    () => exams.find((e) => e.id === selectedExamId) || exams[0],
    [exams, selectedExamId]
  );

  // Setup & Registration Form state
  const [stage, setStage] = useState('setup'); // 'setup' | 'running' | 'result'
  const [studentName, setStudentName] = useState(
    () => studentAccount?.studentName || localStorage.getItem('cp_student_name') || ''
  );
  const [studentMobile, setStudentMobile] = useState(
    () => studentAccount?.mobile || localStorage.getItem('cp_student_mobile') || ''
  );
  const [studentEmail, setStudentEmail] = useState(
    () => studentAccount?.email || localStorage.getItem('cp_student_email') || ''
  );
  const [studentDistrict, setStudentDistrict] = useState(
    () => studentAccount?.district || localStorage.getItem('cp_student_district') || ''
  );
  const [studentPassword, setStudentPassword] = useState('');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [formError, setFormError] = useState('');
  const [negativeMark, setNegativeMark] = useState(0);
  const [examMode, setExamMode] = useState('exam'); // 'exam' | 'practice'
  const [shuffleQuestions, setShuffleQuestions] = useState(false);

  // Active exam state
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionIndex]: optionIndex }
  const [flagged, setFlagged] = useState({}); // { [questionIndex]: true }
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong' | 'correct' | 'skipped'

  useEffect(() => {
    if (initialExamId) {
      setSelectedExamId(initialExamId);
    }
  }, [initialExamId]);

  useEffect(() => {
    if (selectedExam) {
      setNegativeMark(selectedExam.negativeMark ?? 0);
    }
  }, [selectedExam]);

  // Countdown timer
  useEffect(() => {
    if (stage !== 'running') return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (examMode === 'exam') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            finishExam();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, examMode]);

  const startExam = () => {
    let activeStudent = studentAccount;

    if (!activeStudent) {
      const mobCheck = validateBDMobile(studentMobile);
      if (!mobCheck.valid) {
        setFormError(mobCheck.message);
        return;
      }

      if (studentPassword.trim().length < 4) {
        setFormError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
        return;
      }

      const existing = studentAccounts.find(
        (r) => r.userId === mobCheck.value || r.mobile === mobCheck.value
      );

      if (authMode === 'login') {
        if (!existing) {
          setFormError('এই মোবাইল নম্বরে কোনো অ্যাকাউন্ট নেই। "নতুন অ্যাকাউন্ট" সিলেক্ট করে তৈরি করুন।');
          return;
        }
        if (existing.password !== studentPassword.trim()) {
          setFormError('পাসওয়ার্ড ভুল হয়েছে! সঠিক পাসওয়ার্ড দিন।');
          return;
        }
        activeStudent = { ...existing, isReturning: true };
      } else {
        if (existing) {
          setFormError('এই নম্বরে আগেই অ্যাকাউন্ট আছে! "লগইন" সিলেক্ট করে পাসওয়ার্ড দিয়ে প্রবেশ করুন।');
          return;
        }
        const nameCheck = validateStudentName(studentName);
        if (!nameCheck.valid) {
          setFormError(nameCheck.message);
          return;
        }
        activeStudent = {
          userId: mobCheck.value,
          studentName: nameCheck.value,
          mobile: mobCheck.value,
          password: studentPassword.trim(),
          email: studentEmail.trim(),
          district: studentDistrict.trim(),
          isReturning: false,
        };
      }

      if (onLoginStudent) {
        onLoginStudent(activeStudent, selectedExam);
      }
    }

    setFormError('');
    setStudentName(activeStudent.studentName);
    setStudentMobile(activeStudent.mobile);

    let qList = [...selectedExam.questions];
    if (shuffleQuestions) {
      qList.sort(() => Math.random() - 0.5);
    }
    setActiveQuestions(qList);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setElapsedSeconds(0);
    setSecondsLeft((selectedExam.durationMinutes || 45) * 60);
    setReviewFilter('all');
    setStage('running');
  };

  const finishExam = () => {
    setStage('result');
    // Compute summary and persist
    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    activeQuestions.forEach((q, idx) => {
      const chosen = answers[idx];
      if (chosen === undefined) skipped += 1;
      else if (chosen === q.correctIndex) correct += 1;
      else wrong += 1;
    });

    const positive = correct * (selectedExam.positiveMark || 1);
    const penalty = wrong * negativeMark;
    const netScore = Number((positive - penalty).toFixed(2));
    const totalPossible = activeQuestions.length * (selectedExam.positiveMark || 1);

    onSaveResult({
      id: Date.now(),
      examId: selectedExam.id,
      examTitle: selectedExam.title,
      studentName: studentAccount?.studentName || studentName.trim() || 'শিক্ষার্থী',
      studentMobile: studentAccount?.mobile || studentMobile.trim() || '',
      totalQuestions: activeQuestions.length,
      correct,
      wrong,
      skipped,
      negativeMark,
      penalty: Number(penalty.toFixed(2)),
      netScore,
      totalPossible,
      accuracy: activeQuestions.length ? Math.round((correct / activeQuestions.length) * 100) : 0,
      timeSpentSeconds: elapsedSeconds,
      date: new Date().toLocaleString('bn-BD'),
    });
  };

  const selectOption = (qIdx, optIdx) => {
    // In practice mode, lock answer once selected so user can learn immediately
    if (examMode === 'practice' && answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const clearOption = (qIdx) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qIdx];
      return copy;
    });
  };

  const toggleFlag = (qIdx) => {
    setFlagged((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }));
  };

  const handleDownloadCSV = () => {
    const csv = exportExamToCSV(selectedExam);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedExam.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Result metrics
  const resultMetrics = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    activeQuestions.forEach((q, idx) => {
      if (answers[idx] === undefined) skipped += 1;
      else if (answers[idx] === q.correctIndex) correct += 1;
      else wrong += 1;
    });
    const positive = correct * (selectedExam?.positiveMark || 1);
    const penalty = wrong * negativeMark;
    const net = Number((positive - penalty).toFixed(2));
    const maxScore = activeQuestions.length * (selectedExam?.positiveMark || 1);
    const pct = maxScore > 0 ? Math.round((net / maxScore) * 100) : 0;
    return { correct, wrong, skipped, positive, penalty: Number(penalty.toFixed(2)), net, maxScore, pct };
  }, [activeQuestions, answers, negativeMark, selectedExam]);

  // 1. SETUP VIEW
  if (stage === 'setup') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
              স্মার্ট MCQ পরীক্ষা কেন্দ্র
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
              মডেল টেস্ট নির্বাচন ও নেগেটিভ মার্কিং সেটআপ
            </h1>
          </div>
          <button
            onClick={handleDownloadCSV}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 font-bn"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>প্রশ্নপত্র CSV ডাউনলোড (Google Form/Excel)</span>
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Exam List */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 font-en">
              Available Question Sets ({exams.length})
            </h2>
            {exams.map((ex) => {
              const isSelected = ex.id === selectedExam.id;
              return (
                <button
                  key={ex.id}
                  onClick={() => setSelectedExamId(ex.id)}
                  className={`w-full cursor-pointer rounded-2xl border p-5 text-left transition ${isSelected
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20'
                    : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 font-bn">
                        {ex.category}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-slate-900 font-bn">{ex.title}</h3>
                      <p className="mt-1 text-sm text-slate-600 font-bn">{ex.subtitle}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-xl font-extrabold text-emerald-700 font-en">
                        {ex.questions.length}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500 font-bn">প্রশ্ন</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-600 font-bn">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-emerald-600" /> {ex.durationMinutes} মিনিট
                    </span>
                    {ex.examWindow && (
                      <span className="flex items-center gap-1 font-bold text-emerald-700">
                        • সময়সূচি: {ex.examWindow}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-emerald-700">
                      <ShieldAlert className="h-3.5 w-3.5" /> নেগেটিভ মার্ক: -{ex.negativeMark}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Configuration Card */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 font-bn">
                {studentAccount ? 'পরীক্ষার সেটিংস কনফিগার করুন' : 'পরীক্ষার্থী লগইন ও সেটিংস'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 font-bn">
                {studentAccount
                  ? 'আপনার অ্যাকাউন্ট লগইন করা আছে — আর নতুন করে ফর্ম পূরণ করতে হবে না।'
                  : 'নিজের সঠিক নাম ও ১১ সংখ্যার মোবাইল নম্বর দিয়ে লগইন করে পরীক্ষা শুরু করুন।'}
              </p>

              <div className="mt-4 space-y-3.5">
                {studentAccount ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 font-bn">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-emerald-800">
                          লগইনকৃত পরীক্ষার্থী ✓
                        </div>
                        <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {studentAccount.studentName}
                        </div>
                        <div className="text-xs font-bold text-emerald-700 font-en">
                          {studentAccount.mobile}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setFormError('');
                        }}
                        className={`cursor-pointer rounded-lg py-1.5 text-xs font-bold font-bn ${
                          authMode === 'login' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
                        }`}
                      >
                        লগইন
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('register');
                          setFormError('');
                        }}
                        className={`cursor-pointer rounded-lg py-1.5 text-xs font-bold font-bn ${
                          authMode === 'register'
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-slate-600'
                        }`}
                      >
                        নতুন অ্যাকাউন্ট
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 font-bn">
                        ইউজার আইডি (১১ সংখ্যার মোবাইল নম্বর) *
                      </label>
                      <input
                        type="tel"
                        value={studentMobile}
                        onChange={(e) => setStudentMobile(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 font-bn">
                        পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর) *
                      </label>
                      <input
                        type="password"
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        placeholder="পাসওয়ার্ড লিখুন"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                      />
                    </div>

                    {authMode === 'register' && (
                      <>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 font-bn">
                            পরীক্ষার্থীর পূর্ণ নাম *
                          </label>
                          <input
                            type="text"
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                            placeholder="আপনার সঠিক পূর্ণ নাম লিখুন"
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium focus:border-emerald-600 focus:outline-none font-bn"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 font-bn">
                              ইমেইল (ঐচ্ছিক)
                            </label>
                            <input
                              type="email"
                              value={studentEmail}
                              onChange={(e) => setStudentEmail(e.target.value)}
                              placeholder="name@email.com"
                              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-emerald-600 focus:outline-none font-en"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 font-bn">
                              জেলা / প্রতিষ্ঠান
                            </label>
                            <input
                              type="text"
                              value={studentDistrict}
                              onChange={(e) => setStudentDistrict(e.target.value)}
                              placeholder="যেমন: ঢাকা"
                              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-emerald-600 focus:outline-none font-bn"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}

                {formError && (
                  <div className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 font-bn">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-bn">
                    নেগেটিভ মার্কিং (প্রতি ভুল উত্তরে কত নম্বর কাটা যাবে)
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      { val: 0, label: '0.00 (নেগেটিভ মার্ক নেই)' },
                      { val: 0.25, label: '-0.25 (ঐচ্ছিক)' },
                      { val: 0.5, label: '-0.50 (ঐচ্ছিক)' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setNegativeMark(opt.val)}
                        className={`cursor-pointer rounded-xl border px-2.5 py-2.5 text-xs font-bold transition font-en ${negativeMark === opt.val
                          ? 'border-rose-500 bg-rose-50 text-rose-700'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-bn">
                    পরীক্ষার ধরন (Exam Mode)
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setExamMode('exam')}
                      className={`cursor-pointer rounded-xl border p-3 text-left transition ${examMode === 'exam'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700'
                        }`}
                    >
                      <div className="text-xs font-bold font-bn">লাইভ এক্সাম মোড</div>
                      <div className="mt-0.5 text-[11px] text-slate-500 font-bn">
                        টাইমারসহ, শেষে ফলাফল
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExamMode('practice')}
                      className={`cursor-pointer rounded-xl border p-3 text-left transition ${examMode === 'practice'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700'
                        }`}
                    >
                      <div className="text-xs font-bold font-bn">প্র্যাকটিস মোড</div>
                      <div className="mt-0.5 text-[11px] text-slate-500 font-bn">
                        সাথে সাথে সঠিক উত্তর দেখুন
                      </div>
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-700 font-bn">
                    <Shuffle className="h-4 w-4 text-emerald-600" />
                    প্রশ্ন এলোমেলো (Shuffle) করুন
                  </span>
                  <input
                    type="checkbox"
                    checked={shuffleQuestions}
                    onChange={(e) => setShuffleQuestions(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                </label>

                <button
                  onClick={startExam}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 font-bn"
                >
                  <Play className="h-5 w-5" />
                  <span>পরীক্ষা শুরু করুন ({selectedExam.questions.length}টি প্রশ্ন)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. RUNNING EXAM VIEW
  if (stage === 'running') {
    const q = activeQuestions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const userChoice = answers[currentIdx];
    const isPracticeAnswered = examMode === 'practice' && userChoice !== undefined;

    return (
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Sticky Exam Bar */}
        <div className="sticky top-16 z-30 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur-md">
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base font-bn">
              {selectedExam.title}
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-bn">
              <span>
                উত্তর দিয়েছেন: <strong className="text-emerald-700">{answeredCount}</strong> /{' '}
                {activeQuestions.length}
              </span>
              <span className="text-rose-600 font-semibold">
                নেগেটিভ মার্কিং: -{negativeMark}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {examMode === 'exam' && (
              <div
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-extrabold font-en ${secondsLeft < 180
                  ? 'bg-rose-100 text-rose-700 animate-pulse'
                  : 'bg-emerald-50 text-emerald-800'
                  }`}
              >
                <Clock className="h-4 w-4" />
                <span>{formatTime(secondsLeft)}</span>
              </div>
            )}
            <button
              onClick={finishExam}
              className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-600 sm:text-sm font-bn"
            >
              সাবমিট করুন
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Question Card */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
                  প্রশ্ন {currentIdx + 1} / {activeQuestions.length} • {q.category || 'সাধারণ'}
                </span>
                <button
                  onClick={() => toggleFlag(currentIdx)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition font-bn ${flagged[currentIdx]
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{flagged[currentIdx] ? 'রিভিউ মার্ক করা' : 'রিভিউয়ের জন্য রাখুন'}</span>
                </button>
              </div>

              <h3 className="mt-5 text-xl font-bold leading-snug text-slate-900 font-bn">
                {q.question}
              </h3>

              <div className="mt-6 space-y-3">
                {q.options.map((opt, oIdx) => {
                  const isSelected = userChoice === oIdx;
                  const isCorrect = q.correctIndex === oIdx;

                  let styleClass =
                    'border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40';
                  if (isPracticeAnswered) {
                    if (isCorrect) {
                      styleClass = 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600';
                    } else if (isSelected && !isCorrect) {
                      styleClass = 'border-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-500';
                    }
                  } else if (isSelected) {
                    styleClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-600/20';
                  }

                  return (
                    <button
                      key={oIdx}
                      onClick={() => selectOption(currentIdx, oIdx)}
                      className={`flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-4 text-left transition font-bn ${styleClass}`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                          }`}
                      >
                        {BN_LABELS[oIdx]}
                      </span>
                      <span className="text-base font-medium">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {isPracticeAnswered && (
                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 font-bn">
                  <div className="font-bold">
                    সঠিক উত্তর: {BN_LABELS[q.correctIndex]}. {q.options[q.correctIndex]}
                  </div>
                  {q.explanation && <p className="mt-1 text-emerald-800">ব্যাখ্যা: {q.explanation}</p>}
                </div>
              )}

              {/* Navigation Footer */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 font-bn"
                  >
                    <ChevronLeft className="h-4 w-4" /> পূর্ববর্তী
                  </button>
                  {examMode === 'exam' && userChoice !== undefined && (
                    <button
                      onClick={() => clearOption(currentIdx)}
                      className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
                    >
                      উত্তর মুছুন
                    </button>
                  )}
                </div>

                {currentIdx < activeQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 font-bn"
                  >
                    পরবর্তী <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={finishExam}
                    className="cursor-pointer rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-slate-900 hover:bg-amber-300 font-bn"
                  >
                    পরীক্ষা শেষ ও ফলাফল দেখুন
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* OMR Navigator Palette */}
          <div className="lg:col-span-4">
            <div className="sticky top-40 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900 font-bn">প্রশ্ন নেভিগেটর (OMR Sheet)</h4>
              <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-medium text-slate-600 font-bn">
                <span className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-emerald-600" /> উত্তরকৃত
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-amber-400" /> রিভিউ
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-slate-200" /> বাকি
                </span>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-6">
                {activeQuestions.map((_, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isAnswered = answers[idx] !== undefined;
                  const isFlagged = flagged[idx];

                  let bg = 'bg-slate-100 text-slate-700 hover:bg-slate-200';
                  if (isFlagged) bg = 'bg-amber-400 text-slate-950 font-bold';
                  else if (isAnswered) bg = 'bg-emerald-600 text-white font-bold';

                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-9 cursor-pointer rounded-lg text-xs font-en transition ${bg} ${isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                        }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. RESULT & REVIEW VIEW
  if (!isResultPublished && role !== 'teacher') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 font-bn">
            আপনার পরীক্ষা সফলভাবে জমা হয়েছে!
          </h1>
          <p className="mt-2 text-sm text-slate-600 font-bn">
            <strong>{selectedExam.title}</strong>-এ অংশগ্রহণ করার জন্য ধন্যবাদ,{' '}
            <strong>{studentAccount?.studentName || studentName}</strong>।
          </p>
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-bold text-amber-900 font-bn">
            ⏳ ফলাফল এখনো প্রকাশিত হয়নি। শিক্ষক/অ্যাডমিন রেজাল্ট পাবলিশ করলে আপনার ড্যাশবোর্ডে
            প্রাপ্ত নম্বর ও সঠিক উত্তর দেখতে পাবেন।
          </div>
          <button
            onClick={() => setStage('setup')}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 font-bn"
          >
            <RotateCcw className="h-4 w-4" />
            <span>পরীক্ষা কেন্দ্রে ফিরে যান</span>
          </button>
        </div>
      </div>
    );
  }

  const filteredReview = activeQuestions
    .map((q, idx) => ({ q, idx, userAns: answers[idx] }))
    .filter((item) => {
      if (reviewFilter === 'correct') return item.userAns === item.q.correctIndex;
      if (reviewFilter === 'wrong')
        return item.userAns !== undefined && item.userAns !== item.q.correctIndex;
      if (reviewFilter === 'skipped') return item.userAns === undefined;
      return true;
    });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Scoreboard Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-emerald-800 to-teal-700 p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300 font-bn">
                <Award className="h-4 w-4" /> ফলাফল প্রকাশিত • {studentName}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl font-bn">
                {selectedExam.title}
              </h1>
            </div>
            <div className="rounded-2xl bg-white/15 px-6 py-4 text-center backdrop-blur-sm">
              <div className="text-3xl font-extrabold text-amber-300 font-en">
                {resultMetrics.net} / {resultMetrics.maxScore}
              </div>
              <div className="text-xs font-semibold text-emerald-100 font-bn">
                চূড়ান্ত প্রাপ্ত নম্বর ({resultMetrics.pct}%)
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-5">
          <div className="rounded-2xl bg-emerald-50 p-4 text-center">
            <div className="text-2xl font-extrabold text-emerald-700 font-en">
              {resultMetrics.correct}
            </div>
            <div className="text-xs font-bold text-emerald-800 font-bn">সঠিক উত্তর (+{resultMetrics.positive})</div>
          </div>
          <div className="rounded-2xl bg-rose-50 p-4 text-center">
            <div className="text-2xl font-extrabold text-rose-600 font-en">
              {resultMetrics.wrong}
            </div>
            <div className="text-xs font-bold text-rose-700 font-bn">ভুল উত্তর</div>
          </div>
          <div className="rounded-2xl bg-rose-100/70 p-4 text-center">
            <div className="text-2xl font-extrabold text-rose-700 font-en">
              -{resultMetrics.penalty}
            </div>
            <div className="text-xs font-bold text-rose-800 font-bn">নেগেটিভ কাটা (-{negativeMark})</div>
          </div>
          <div className="rounded-2xl bg-slate-100 p-4 text-center">
            <div className="text-2xl font-extrabold text-slate-700 font-en">
              {resultMetrics.skipped}
            </div>
            <div className="text-xs font-bold text-slate-600 font-bn">উত্তর করেননি</div>
          </div>
          <div className="col-span-2 rounded-2xl bg-amber-50 p-4 text-center sm:col-span-1">
            <div className="text-2xl font-extrabold text-amber-700 font-en">
              {formatTime(elapsedSeconds)}
            </div>
            <div className="text-xs font-bold text-amber-800 font-bn">ব্যয়িত সময়</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
          <button
            onClick={() => setStage('setup')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 font-bn"
          >
            <RotateCcw className="h-4 w-4" />
            <span>আবার পরীক্ষা দিন / অন্য সেট বেছে নিন</span>
          </button>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `সব (${activeQuestions.length})` },
              { id: 'wrong', label: `ভুল (${resultMetrics.wrong})` },
              { id: 'correct', label: `সঠিক (${resultMetrics.correct})` },
              { id: 'skipped', label: `বাকি (${resultMetrics.skipped})` },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setReviewFilter(f.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold font-bn ${reviewFilter === f.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Solutions */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 font-bn">
          উত্তরপত্র পর্যালোচনা ও সঠিক সমাধান
        </h2>
        {filteredReview.map(({ q, idx, userAns }) => {
          const isCorrect = userAns === q.correctIndex;
          const isSkipped = userAns === undefined;
          return (
            <div
              key={idx}
              className={`rounded-2xl border bg-white p-5 shadow-sm ${isSkipped
                ? 'border-slate-200'
                : isCorrect
                  ? 'border-emerald-200'
                  : 'border-rose-200'
                }`}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-slate-900 font-bn">
                  {idx + 1}. {q.question}
                </h3>
                {isSkipped ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 font-bn">
                    <AlertTriangle className="h-3.5 w-3.5" /> উত্তর দেননি
                  </span>
                ) : isCorrect ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 font-bn">
                    <CheckCircle2 className="h-3.5 w-3.5" /> সঠিক (+1)
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 font-bn">
                    <XCircle className="h-3.5 w-3.5" /> ভুল (-{negativeMark})
                  </span>
                )}
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const isRightOpt = oIdx === q.correctIndex;
                  const isUserOpt = oIdx === userAns;
                  let cls = 'border-slate-100 bg-slate-50 text-slate-700';
                  if (isRightOpt) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                  else if (isUserOpt && !isRightOpt)
                    cls = 'border-rose-400 bg-rose-50 text-rose-800 font-semibold';
                  return (
                    <div key={oIdx} className={`rounded-xl border px-3.5 py-2 text-sm font-bn ${cls}`}>
                      {BN_LABELS[oIdx]}. {opt}
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <div className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 font-bn">
                  <strong>ব্যাখ্যা:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
