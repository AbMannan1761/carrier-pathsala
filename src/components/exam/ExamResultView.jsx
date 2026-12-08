import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Loader2,
  Mail,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import { BN_LABELS, formatTime } from './examUtils';

export function ExamResultView({
  selectedExam,
  studentName,
  studentEmail = '',
  activeQuestions,
  answers,
  negativeMark,
  elapsedSeconds,
  resultMetrics,
  reviewFilter,
  setReviewFilter,
  saveError,
  onReturnToSetup,
}) {
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState('');

  const handleSendResultEmail = async () => {
    setSendingEmail(true);
    setEmailStatus('');
    const targetEmail = (studentEmail || '').trim();

    if (isSupabaseConfigured && supabase && targetEmail) {
      try {
        const { data, error } = await supabase.functions.invoke('send-exam-result', {
          body: {
            to: targetEmail,
            studentName,
            examTitle: selectedExam.title,
            netScore: resultMetrics.net,
            maxScore: resultMetrics.maxScore,
            pct: resultMetrics.pct,
            correct: resultMetrics.correct,
            wrong: resultMetrics.wrong,
            penalty: resultMetrics.penalty,
            skipped: resultMetrics.skipped,
            elapsedTime: formatTime(elapsedSeconds),
          },
        });
        if (!error && data?.sent) {
          setSendingEmail(false);
          setEmailStatus(`✓ আপনার ফলাফল সফলভাবে ${targetEmail}-এ পাঠানো হয়েছে!`);
          return;
        }
      } catch {
        // Fallback to mailto below if Edge Function is not deployed yet
      }
    }

    const subject = encodeURIComponent(`Career Pathshala ফলাফল: ${selectedExam.title}`);
    const body = encodeURIComponent(
      `আসসালামু আলাইকুম ${studentName},\n\n` +
        `আপনার "${selectedExam.title}" পরীক্ষার ফলাফল:\n` +
        `• চূড়ান্ত প্রাপ্ত নম্বর: ${resultMetrics.net} / ${resultMetrics.maxScore} (${resultMetrics.pct}%)\n` +
        `• সঠিক উত্তর: ${resultMetrics.correct} (+${resultMetrics.positive})\n` +
        `• ভুল উত্তর: ${resultMetrics.wrong} (নেগেটিভ কাটা: -${resultMetrics.penalty})\n` +
        `• উত্তর করেননি: ${resultMetrics.skipped}\n` +
        `• ব্যয়িত সময়: ${formatTime(elapsedSeconds)}\n\n` +
        `শুভেচ্ছান্তে,\nCareer Pathshala (ক্যারিয়ার পাঠশালা)`
    );
    window.location.href = `mailto:${encodeURIComponent(targetEmail)}?subject=${subject}&body=${body}`;
    setSendingEmail(false);
    setEmailStatus(
      targetEmail
        ? `ইমেইল অ্যাপে ${targetEmail}-এর জন্য রেজাল্ট কার্ড প্রস্তুত করা হয়েছে।`
        : 'ইমেইল অ্যাপে আপনার রেজাল্ট কার্ড প্রস্তুত করা হয়েছে।'
    );
  };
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
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {saveError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900 font-bn">
          সতর্কতা: {saveError}
        </div>
      )}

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
            <div className="text-xs font-bold text-emerald-800 font-bn">
              সঠিক উত্তর (+{resultMetrics.positive})
            </div>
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
            <div className="text-xs font-bold text-rose-800 font-bn">
              নেগেটিভ কাটা (-{negativeMark})
            </div>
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
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onReturnToSetup}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 font-bn"
            >
              <RotateCcw className="h-4 w-4" />
              <span>আবার পরীক্ষা দিন / অন্য সেট বেছে নিন</span>
            </button>
            <button
              type="button"
              onClick={handleSendResultEmail}
              disabled={sendingEmail}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 font-bn"
            >
              {sendingEmail ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
              <span>ইমেইলে রেজাল্ট পাঠান</span>
            </button>
          </div>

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
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold font-bn ${
                  reviewFilter === f.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        {emailStatus && (
          <div className="border-t border-emerald-100 bg-emerald-50 px-6 py-2.5 text-xs font-bold text-emerald-800 font-bn">
            {emailStatus}
          </div>
        )}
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
              className={`rounded-2xl border bg-white p-5 shadow-sm ${
                isSkipped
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
                    <CheckCircle2 className="h-3.5 w-3.5" /> সঠিক (+{selectedExam?.positiveMark || 1})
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
