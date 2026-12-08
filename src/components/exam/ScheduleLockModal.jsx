import React from 'react';
import { Clock, Lock, X } from 'lucide-react';
import { formatCountdownLong } from './examUtils';

export function ScheduleLockModal({ exam, schedule, onClose }) {
  if (!exam || !schedule) return null;

  const isUpcoming = schedule.phase === 'upcoming';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                isUpcoming ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
              }`}
            >
              {isUpcoming ? <Clock className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 font-bn">
                {isUpcoming ? 'পরীক্ষা এখনো শুরু হয়নি' : 'পরীক্ষাটি এখন সচল নয়'}
              </h3>
              <p className="text-xs font-bold text-slate-500 font-bn">{exam.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className={`mt-4 rounded-2xl border p-4 text-sm font-bn ${
            isUpcoming
              ? 'border-amber-200 bg-amber-50 text-amber-950'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {isUpcoming ? (
            <>
              <p className="font-bold leading-relaxed">
                {exam.examWindow
                  ? `এই পরীক্ষাটি নির্ধারিত সময় (${exam.examWindow}) অনুযায়ী শুরু হবে।`
                  : 'এই পরীক্ষাটি নির্ধারিত সময়ে শুরু হবে।'}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-amber-800">
                অনুগ্রহপূর্বক অপেক্ষা করুন — নির্ধারিত সময়ের আগে পরীক্ষায় প্রবেশ করা যাবে না।
              </p>
              <div className="mt-3 rounded-xl bg-white/90 px-3 py-2 text-center">
                <div className="text-[11px] font-bold text-slate-500">পরীক্ষা শুরু হতে বাকি:</div>
                <div className="mt-0.5 text-sm font-extrabold text-amber-800">
                  {formatCountdownLong(schedule.remainingMs)}
                </div>
              </div>
            </>
          ) : (
            <p className="font-bold leading-relaxed">
              🔒 পরীক্ষাটি এখন সচল নয় — নির্ধারিত পরীক্ষার সময়সীমা শেষ হয়ে গেছে।
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 font-bn"
        >
          ঠিক আছে, বুঝেছি
        </button>
      </div>
    </div>
  );
}
