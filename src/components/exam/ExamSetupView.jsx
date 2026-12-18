import React, { useRef, useState } from 'react';
import {
  Check,
  Clock,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Play,
  Share2,
  ShieldAlert,
  Shuffle,
} from 'lucide-react';
import { buildShareableExamUrl, copyTextToClipboard } from '../../utils/router';
import {
  formatCountdownCompact,
  formatCountdownLong,
  getExamScheduleStatus,
} from './examUtils';
import { ScheduleLockModal } from './ScheduleLockModal';

export function ExamSetupView({
  exams,
  selectedExam,
  onSelectExam,
  onDownloadCSV,
  studentAccount,
  authMode,
  setAuthMode,
  loginMethod = 'password',
  setLoginMethod,
  studentMobile,
  setStudentMobile,
  studentPassword,
  setStudentPassword,
  otpCode = '',
  setOtpCode,
  studentName,
  setStudentName,
  studentDistrict,
  setStudentDistrict,
  studentEmail,
  setStudentEmail,
  otpSent,
  setOtpSent,
  otpLoading,
  otpInfo,
  setOtpInfo,
  otpCooldownSec = 0,
  emailVerifiedForSync,
  onSendOtp,
  formError,
  setFormError,
  examMode,
  setExamMode,
  shuffleQuestions,
  setShuffleQuestions,
  alreadyTaken,
  checkingAttempt,
  submittingStart,
  nowMs,
  scheduleStatus,
  isTeacher,
  onStartExam,
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const configCardRef = useRef(null);

  const categories = ['ALL', ...Array.from(new Set(exams.map((ex) => ex.category).filter(Boolean)))];
  const filteredExams =
    selectedCategory === 'ALL'
      ? exams
      : exams.filter((ex) => ex.category === selectedCategory);

  const handleExamCardClick = (examId) => {
    onSelectExam(examId);
    setTimeout(() => {
      configCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleCopyLink = async () => {
    if (!selectedExam) return;
    try {
      await copyTextToClipboard(buildShareableExamUrl(selectedExam.id));
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore
    }
  };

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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 font-bn"
          >
            {copiedLink ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Share2 className="h-4 w-4 text-emerald-600" />
            )}
            <span>{copiedLink ? 'পরীক্ষার লিংক কপি হয়েছে ✓' : 'পরীক্ষার সরাসরি লিংক কপি'}</span>
          </button>
          <button
            type="button"
            onClick={onDownloadCSV}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 font-bn"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>প্রশ্নপত্র CSV ডাউনলোড</span>
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Exam List (below config card on mobile so login/start is immediately visible) */}
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 font-en">
              Available Question Sets ({filteredExams.length})
            </h2>
          </div>

          {/* Dynamic Category Filter Tabs (includes teacher-uploaded exams) */}
          <div className="flex flex-wrap gap-2 font-bn">
            {categories.map((cat) => {
              const count =
                cat === 'ALL' ? exams.length : exams.filter((ex) => ex.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <span>{cat === 'ALL' ? 'সকল পরীক্ষা' : cat}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold font-en ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredExams.map((ex) => {
            const isSelected = ex.id === selectedExam.id;
            return (
              <button
                key={ex.id}
                onClick={() => handleExamCardClick(ex.id)}
                className={`w-full cursor-pointer rounded-2xl border p-5 text-left transition ${
                  isSelected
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
                {(() => {
                  const st = getExamScheduleStatus(ex, nowMs);
                  if (!st.hasSchedule) return null;
                  if (st.phase === 'upcoming') {
                    return (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 font-bn">
                        ⏳ পরীক্ষা শুরু হতে বাকি: {formatCountdownCompact(st.remainingMs)}
                      </div>
                    );
                  }
                  if (st.phase === 'live') {
                    return (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 font-bn">
                        🟢 পরীক্ষা এখন চলছে • সময় বাকি: {formatCountdownCompact(st.remainingMs)}
                      </div>
                    );
                  }
                  return (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 font-bn">
                      🔒 পরীক্ষাটি এখন সচল নয় • পরীক্ষার সময়সীমা শেষ
                    </div>
                  );
                })()}
              </button>
            );
          })}
        </div>

        {/* Configuration Card (first on mobile so student immediately sees Login & Start Exam) */}
        <div ref={configCardRef} className="order-1 scroll-mt-20 lg:order-2 lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 font-bn">
              <div className="text-[11px] font-bold text-emerald-700">নির্বাচিত পরীক্ষা:</div>
              <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                {selectedExam.title}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-slate-600">
                {selectedExam.questions.length}টি প্রশ্ন • {selectedExam.durationMinutes} মিনিট
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-900 font-bn">
              {isTeacher
                ? 'অ্যাডমিন / পরীক্ষক প্রিভিউ'
                : studentAccount
                  ? 'পরীক্ষার সেটিংস কনফিগার করুন'
                  : 'পরীক্ষার্থী লগইন ও পরীক্ষা শুরু'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 font-bn">
              {isTeacher
                ? 'আপনি অ্যাডমিন/পরীক্ষক হিসেবে লগইন আছেন — স্টুডেন্ট লগইন ছাড়াই পরীক্ষা টেস্ট করতে পারবেন।'
                : studentAccount
                  ? 'আপনার অ্যাকাউন্ট লগইন করা আছে — সরাসরি পরীক্ষা শুরু করুন।'
                  : 'জিমেইল (বা মোবাইল) ও পাসওয়ার্ড দিয়ে লগইন করে সরাসরি পরীক্ষা শুরু করুন।'}
            </p>

            <div className="mt-4 space-y-3.5">
              {isTeacher ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 font-bn">
                  <div className="text-xs font-bold text-amber-900">
                    🛡️ অ্যাডমিন / পরীক্ষক মোড সক্রিয় ✓
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-amber-800">
                    যেকোনো পরীক্ষা সরাসরি শুরু ও যাচাই করা যাবে।
                  </div>
                </div>
              ) : studentAccount ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 font-bn">
                  <div className="text-xs font-bold text-emerald-800">লগইনকৃত পরীক্ষার্থী ✓</div>
                  <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                    {studentAccount.studentName}
                  </div>
                  <div className="text-xs font-bold text-emerald-700 font-en">
                    {studentAccount.mobile}
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setLoginMethod?.('password');
                        setFormError('');
                        setOtpSent(false);
                        setOtpInfo('');
                        setOtpCode?.('');
                        setStudentPassword('');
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
                        setLoginMethod?.('password');
                        setFormError('');
                        setOtpSent(false);
                        setOtpInfo('');
                        setOtpCode?.('');
                        setStudentPassword('');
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

                  {authMode === 'login' && loginMethod === 'reset' && (
                    <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bn">
                      <span className="font-bold text-amber-900">
                        জিমেইল OTP দিয়ে পাসওয়ার্ড রিসেট
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginMethod?.('password');
                          setOtpSent(false);
                          setOtpInfo('');
                          setOtpCode?.('');
                          setStudentPassword('');
                          setFormError('');
                        }}
                        className="cursor-pointer font-bold text-emerald-700 hover:underline"
                      >
                        ← লগইনে ফিরুন
                      </button>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700 font-bn">
                        {authMode === 'login' && loginMethod === 'password'
                          ? 'ইউজার আইডি (জিমেইল বা মোবাইল) *'
                          : authMode === 'login' && loginMethod === 'reset'
                            ? 'আপনার নিবন্ধিত জিমেইল / ইমেইল *'
                            : 'জিমেইল / ইমেইল *'}
                      </label>
                      {otpSent && (
                        <button
                          type="button"
                          onClick={() => {
                            setOtpSent(false);
                            setOtpInfo('');
                            setOtpCode?.('');
                            setFormError('');
                          }}
                          className="cursor-pointer text-[11px] font-bold text-emerald-700 hover:underline font-bn"
                        >
                          ইমেইল পরিবর্তন
                        </button>
                      )}
                    </div>
                    <input
                      type={authMode === 'login' && loginMethod === 'password' ? 'text' : 'email'}
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      disabled={otpSent}
                      autoComplete="off"
                      placeholder={
                        authMode === 'login' && loginMethod === 'password'
                          ? 'example@gmail.com বা 017XXXXXXXX'
                          : 'example@gmail.com'
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold focus:border-emerald-600 focus:outline-none disabled:bg-slate-100 font-en"
                    />
                  </div>

                  {((authMode === 'login' && loginMethod === 'password') ||
                    (authMode === 'register' && !emailVerifiedForSync)) && (
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-slate-700 font-bn">
                          পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর) *
                        </label>
                        {authMode === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setLoginMethod?.('reset');
                              setStudentPassword('');
                              setOtpCode?.('');
                              setOtpSent(false);
                              setOtpInfo('');
                              setFormError('');
                            }}
                            className="cursor-pointer text-[11px] font-bold text-emerald-700 hover:underline font-bn"
                          >
                            পাসওয়ার্ড ভুলে গেছেন? OTP দিয়ে রিসেট
                          </button>
                        )}
                      </div>
                      <div className="relative mt-1">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={studentPassword}
                          onChange={(e) => setStudentPassword(e.target.value)}
                          autoComplete="new-password"
                          placeholder="আপনার পাসওয়ার্ড লিখুন"
                          className="w-full rounded-xl border border-slate-300 py-2 pl-3.5 pr-10 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                          title={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                          className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center text-slate-400 hover:text-emerald-700"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {authMode === 'register' && !otpSent && (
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
                            মোবাইল নম্বর (১১ সংখ্যা) *
                          </label>
                          <input
                            type="tel"
                            value={studentMobile}
                            onChange={(e) => setStudentMobile(e.target.value)}
                            placeholder="017XXXXXXXX"
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold focus:border-emerald-600 focus:outline-none font-en"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 font-bn">
                            ডিপার্টমেন্ট (Department) *
                          </label>
                          <select
                            value={studentDistrict}
                            onChange={(e) => setStudentDistrict(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-emerald-600 focus:outline-none font-bn"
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

                  {otpInfo && !otpSent && (
                    <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 font-bn">
                      {otpInfo}
                    </div>
                  )}

                  {otpSent && (
                    <>
                      {otpInfo && (
                        <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 font-bn">
                          {otpInfo}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-slate-700 font-bn">
                            ইমেইলে পাওয়া OTP কোড (৬–৮ ডিজিট) *
                          </label>
                          <button
                            type="button"
                            onClick={onSendOtp}
                            disabled={otpLoading || otpCooldownSec > 0}
                            className="cursor-pointer text-[11px] font-bold text-emerald-700 hover:underline disabled:cursor-not-allowed disabled:opacity-60 font-bn"
                          >
                            {otpLoading
                              ? 'পাঠানো হচ্ছে...'
                              : otpCooldownSec > 0
                                ? `পুনরায় পাঠান (${otpCooldownSec}s)`
                                : 'পুনরায় কোড পাঠান'}
                          </button>
                        </div>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={10}
                          value={otpCode}
                          onChange={(e) => setOtpCode?.(e.target.value)}
                          placeholder="ইমেইলে পাওয়া OTP কোড লিখুন"
                          className="mt-1 w-full rounded-xl border border-emerald-400 px-3.5 py-2 text-center text-base font-extrabold tracking-widest focus:border-emerald-600 focus:outline-none font-en"
                        />
                      </div>
                      {authMode === 'login' && loginMethod === 'reset' && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 font-bn">
                            নতুন পাসওয়ার্ড সেট করুন (কমপক্ষে ৪ অক্ষর) *
                          </label>
                          <div className="relative mt-1">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={studentPassword}
                              onChange={(e) => setStudentPassword(e.target.value)}
                              placeholder="নতুন পাসওয়ার্ড লিখুন"
                              className="w-full rounded-xl border border-slate-300 py-2 pl-3.5 pr-10 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                              title={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                              className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center text-slate-400 hover:text-emerald-700"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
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
                  পরীক্ষার ধরন (Exam Mode)
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setExamMode('exam')}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                      examMode === 'exam'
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
                    className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                      examMode === 'practice'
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

              {scheduleStatus?.hasSchedule && (
                <div
                  className={`rounded-2xl border p-3.5 text-center font-bn ${
                    scheduleStatus.phase === 'upcoming'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : scheduleStatus.phase === 'live'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  {scheduleStatus.phase === 'upcoming' && (
                    <>
                      <div className="text-xs font-bold">⏳ পরীক্ষা শুরু হতে বাকি:</div>
                      <div className="mt-1 text-sm font-extrabold tracking-tight">
                        {formatCountdownLong(scheduleStatus.remainingMs)}
                      </div>
                      {selectedExam.examWindow && (
                        <div className="mt-1 text-[11px] font-medium opacity-80">
                          নির্ধারিত সময়: {selectedExam.examWindow}
                        </div>
                      )}
                    </>
                  )}
                  {scheduleStatus.phase === 'live' && (
                    <>
                      <div className="text-xs font-bold">
                        🟢 পরীক্ষা এখন চলছে! পরীক্ষা দেওয়ার সময় বাকি আছে:
                      </div>
                      <div className="mt-1 text-sm font-extrabold tracking-tight">
                        {formatCountdownLong(scheduleStatus.remainingMs)}
                      </div>
                    </>
                  )}
                  {scheduleStatus.phase === 'ended' && (
                    <div className="text-xs font-extrabold">
                      🔒 পরীক্ষাটি এখন সচল নয় — পরীক্ষার সময়সীমা শেষ হয়ে গেছে।
                    </div>
                  )}
                </div>
              )}

              {checkingAttempt ? (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs font-bold text-slate-600 font-bn">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                  <span>পরীক্ষার স্ট্যাটাস যাচাই হচ্ছে...</span>
                </div>
              ) : alreadyTaken ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center text-xs font-bold text-amber-900 font-bn">
                  ✓ আপনি এই পরীক্ষায় ইতিমধ্যেই অংশগ্রহণ করেছেন। একজন পরীক্ষার্থী প্রতিটি পরীক্ষা ১
                  বারই দিতে পারবে।
                </div>
              ) : scheduleStatus?.isLocked && !isTeacher ? (
                <button
                  type="button"
                  onClick={() => setShowLockModal(true)}
                  className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition font-bn ${
                    scheduleStatus.phase === 'upcoming'
                      ? 'border border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-200'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {scheduleStatus.phase === 'upcoming'
                      ? 'নির্ধারিত সময়ে পরীক্ষা শুরু হবে (বিস্তারিত দেখুন)'
                      : 'পরীক্ষাটি এখন সচল নয় • সময়সীমা শেষ'}
                  </span>
                </button>
              ) : (
                <button
                  onClick={onStartExam}
                  disabled={
                    submittingStart ||
                    otpLoading ||
                    (!studentAccount && authMode === 'login' && loginMethod === 'reset' && !otpSent && otpCooldownSec > 0)
                  }
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 font-bn"
                >
                  {submittingStart || otpLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Play className="h-5 w-5" />
                  )}
                  <span>
                    {!studentAccount &&
                    !isTeacher &&
                    ((authMode === 'login' && loginMethod === 'password') ||
                      (authMode === 'register' && !emailVerifiedForSync))
                      ? `পরীক্ষা শুরু করুন (${selectedExam.questions.length}টি প্রশ্ন)`
                      : !studentAccount && !isTeacher && emailVerifiedForSync && authMode === 'register'
                        ? 'অ্যাকাউন্ট সিঙ্ক করে পরীক্ষা শুরু করুন'
                        : !studentAccount && !isTeacher && !otpSent
                          ? otpCooldownSec > 0
                            ? `অপেক্ষা করুন (${otpCooldownSec} সেকেন্ড)`
                            : 'জিমেইলে রিসেট OTP পাঠান'
                          : !studentAccount && !isTeacher && otpSent
                            ? 'পাসওয়ার্ড রিসেট করে পরীক্ষা শুরু করুন'
                            : `পরীক্ষা শুরু করুন (${selectedExam.questions.length}টি প্রশ্ন)`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <ScheduleLockModal
        exam={showLockModal ? selectedExam : null}
        schedule={showLockModal ? scheduleStatus : null}
        onClose={() => setShowLockModal(false)}
      />
    </div>
  );
}
