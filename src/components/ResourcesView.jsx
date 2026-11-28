import React from 'react';
import { BookOpen, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { STUDY_RESOURCES } from '../data/platformData';

export function ResourcesView({ onStartExam }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 font-bn">
          ফ্রি স্টাডি ম্যাটেরিয়ালস
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
          বিষয়ভিত্তিক লেকচার নোট ও শর্টকাট গাইড
        </h1>
        <p className="mt-1 text-sm text-slate-600 font-bn">
          পরীক্ষার আগে দ্রুত রিভিশন দেওয়ার জন্য গুরুত্বপূর্ণ তথ্যসমূহ একসাথে সাজানো হয়েছে।
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {STUDY_RESOURCES.map((res) => (
          <article
            key={res.id}
            className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700 font-en">
                  {res.category}
                </span>
                <span className="flex items-center gap-1 text-slate-500 font-bn">
                  <Clock className="h-3.5 w-3.5" /> {res.readTime}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-bold text-slate-900 font-bn">{res.title}</h2>
              <p className="mt-2 text-sm text-slate-600 font-bn">{res.summary}</p>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                {res.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-700 font-bn">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => onStartExam('lged-model-cp-full')}
              className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 font-bn"
            >
              <BookOpen className="h-4 w-4" />
              <span>নোট পড়ে মডেল টেস্ট দিন</span>
            </button>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 font-en">
              <Sparkles className="h-4 w-4" /> Daily Grammar &amp; Literature Tip
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-bn">
              আজকের বিশেষ প্রস্তুতি টিপস (LGED স্পেশাল)
            </h3>
            <p className="text-sm text-slate-700 font-bn">
              বাংলা সাহিত্যে ‘মঙ্গলকাব্য’, ‘বৈষ্ণব পদাবলি’, এবং ব্যাকরণে ‘কারক-বিভক্তি’, ‘সমাস’, ‘সন্ধি’
              ও ‘বানান শুদ্ধি’ থেকে প্রতি বছর সবচেয়ে বেশি প্রশ্ন আসে।
            </p>
          </div>
          <button
            onClick={() => onStartExam('lged-byakoron-mini')}
            className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 font-bn"
          >
            ব্যাকরণ স্পেশাল টেস্ট দিন (৩৭ প্রশ্ন)
          </button>
        </div>
      </div>
    </div>
  );
}
