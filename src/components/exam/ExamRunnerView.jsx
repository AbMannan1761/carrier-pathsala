import React from 'react';
import { ChevronLeft, ChevronRight, Clock, Flag } from 'lucide-react';
import { BN_LABELS, formatTime } from './examUtils';

export function ExamRunnerView({
  selectedExam,
  activeQuestions,
  currentIdx,
  setCurrentIdx,
  answers,
  flagged,
  negativeMark,
  examMode,
  secondsLeft,
  resumedBanner,
  onSelectOption,
  onClearOption,
  onToggleFlag,
  onFinishExam,
}) {
  const q = activeQuestions[currentIdx];
  if (!q) return null;

  const answeredCount = Object.keys(answers).length;
  const userChoice = answers[currentIdx];
  const isPracticeAnswered = examMode === 'practice' && userChoice !== undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {resumedBanner && (
        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 font-bn">
          ✓ নেটওয়ার্ক সংযোগ বিচ্ছিন্ন বা পেজ রিলোড হওয়ায় আপনার আগের উত্তরগুলো সংরক্ষিত ছিল — আপনি
          ঠিক যেখান থেকে ছেড়েছিলেন সেখান থেকেই পরীক্ষা চালিয়ে যাচ্ছেন!
        </div>
      )}

      {/* Sticky Exam Bar */}
      <div className="sticky top-14 z-30 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur-md sm:top-16 sm:mb-6 sm:p-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 sm:text-base font-bn">
            {selectedExam.title}
          </h2>
          <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-bn">
            <span>
              উত্তর দিয়েছেন: <strong className="text-emerald-700">{answeredCount}</strong> /{' '}
              {activeQuestions.length}
            </span>
            <span className="font-semibold text-rose-600">নেগেটিভ মার্কিং: -{negativeMark}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {examMode === 'exam' && (
            <div
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-extrabold font-en ${
                secondsLeft < 180
                  ? 'animate-pulse bg-rose-100 text-rose-700'
                  : 'bg-emerald-50 text-emerald-800'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatTime(secondsLeft)}</span>
            </div>
          )}
          <button
            onClick={onFinishExam}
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
                onClick={() => onToggleFlag(currentIdx)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition font-bn ${
                  flagged[currentIdx]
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
                    styleClass =
                      'border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600';
                  } else if (isSelected && !isCorrect) {
                    styleClass = 'border-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-500';
                  }
                } else if (isSelected) {
                  styleClass =
                    'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-600/20';
                }

                return (
                  <button
                    key={oIdx}
                    onClick={() => onSelectOption(currentIdx, oIdx)}
                    className={`flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-4 text-left transition font-bn ${styleClass}`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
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
                    onClick={() => onClearOption(currentIdx)}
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
                  onClick={onFinishExam}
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
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-40">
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
                    className={`h-9 cursor-pointer rounded-lg text-xs font-en transition ${bg} ${
                      isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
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
