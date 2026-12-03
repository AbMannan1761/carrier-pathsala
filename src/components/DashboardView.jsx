import React from 'react';
import { Award, BookOpen, CheckCircle2, Trash2, TrendingUp } from 'lucide-react';
import { COURSES } from '../data/platformData';

export function DashboardView({
  enrolledIds,
  examHistory,
  onClearHistory,
  onStartExam,
  onNavigate,
}) {
  const enrolledCourses = COURSES.filter((c) => enrolledIds.includes(c.id));
  const avgAccuracy = examHistory.length
    ? Math.round(examHistory.reduce((acc, r) => acc + r.accuracy, 0) / examHistory.length)
    : 0;
  const bestScore = examHistory.length
    ? Math.max(...examHistory.map((r) => r.netScore))
    : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
          শিক্ষার্থী ড্যাশবোর্ড
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
          আপনার লার্নিং প্রোগ্রেস ও পরীক্ষার ফলাফল
        </h1>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold font-bn">ভর্তিকৃত কোর্স</span>
            <BookOpen className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 font-en">
            {enrolledCourses.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold font-bn">মোট মডেল টেস্ট</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 font-en">
            {examHistory.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold font-bn">সর্বোচ্চ নেট স্কোর</span>
            <Award className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-700 font-en">{bestScore}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold font-bn">গড় সঠিকতার হার</span>
            <TrendingUp className="h-5 w-5 text-sky-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 font-en">
            {avgAccuracy}%
          </div>
        </div>
      </div>

      {/* Exam History & Combined Merit List */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 font-bn">
            সম্মিলিত রেজাল্ট ও মেধাতালিকা (Merit List)
          </h2>
          {examHistory.length > 0 && (
            <button
              onClick={onClearHistory}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
            >
              <Trash2 className="h-3.5 w-3.5" /> ইতিহাস মুছুন
            </button>
          )}
        </div>

        {examHistory.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-slate-50 p-8 text-center">
            <p className="text-sm text-slate-600 font-bn">
              আপনি এখনো কোনো মডেল টেস্ট দেননি। এলজিইডি মডেল টেস্ট দিয়ে আপনার প্রস্তুতি যাচাই করুন!
            </p>
            <button
              onClick={() => onStartExam('lged-model-cp-full')}
              className="mt-4 cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 font-bn"
            >
              এলজিইডি মডেল টেস্ট শুরু করুন
            </button>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                  <th className="py-3 pr-4">পরীক্ষার নাম</th>
                  <th className="py-3 pr-4">শিক্ষার্থী</th>
                  <th className="py-3 pr-4">সঠিক / ভুল</th>
                  <th className="py-3 pr-4">নেগেটিভ কাটা</th>
                  <th className="py-3 pr-4">নেট স্কোর</th>
                  <th className="py-3">তারিখ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {examHistory.map((item) => (
                  <tr key={item.id} className="font-bn">
                    <td className="py-3.5 pr-4 font-bold text-slate-900">{item.examTitle}</td>
                    <td className="py-3.5 pr-4 text-slate-600">{item.studentName}</td>
                    <td className="py-3.5 pr-4 font-en">
                      <span className="font-bold text-emerald-700">{item.correct}</span> /{' '}
                      <span className="font-bold text-rose-600">{item.wrong}</span>
                    </td>
                    <td className="py-3.5 pr-4 font-bold text-rose-600 font-en">
                      -{item.penalty}
                    </td>
                    <td className="py-3.5 pr-4 font-extrabold text-emerald-700 font-en">
                      {item.netScore} / {item.totalPossible}
                    </td>
                    <td className="py-3.5 text-xs text-slate-500">{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enrolled Courses */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 font-bn">আপনার এনরোল করা কোর্সসমূহ</h2>
          <button
            onClick={() => onNavigate('courses')}
            className="cursor-pointer text-xs font-bold text-emerald-600 hover:underline font-bn"
          >
            আরো কোর্স দেখুন
          </button>
        </div>

        {enrolledCourses.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500 font-bn">
            এখনো কোনো কোর্সে এনরোল করা হয়নি। &ldquo;কোর্সসমূহ&rdquo; ট্যাব থেকে পছন্দের কোর্সে ভর্তি হোন।
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrolledCourses.map((c) => (
              <div key={c.id} className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                <span className="text-[11px] font-bold text-emerald-700 font-en">{c.category}</span>
                <h3 className="mt-1 font-bold text-slate-900 font-bn">{c.bnTitle}</h3>
                <p className="mt-1 text-xs text-slate-600 font-bn">{c.lessons}টি লেকচার • {c.modelTests}টি টেস্ট</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
