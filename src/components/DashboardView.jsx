import React from 'react';
import { Award, BookOpen, CheckCircle2, LogOut, Trash2, TrendingUp, User } from 'lucide-react';
import { COURSES } from '../data/platformData';

export function DashboardView({
  enrolledIds,
  examHistory,
  onClearHistory,
  onStartExam,
  onNavigate,
  studentAccount,
  onOpenStudentLogin,
  onLogoutStudent,
  isResultPublished = false,
  role = 'student',
}) {
  const enrolledCourses = COURSES.filter((c) => enrolledIds.includes(c.id));

  const myExams = studentAccount
    ? examHistory.filter(
        (r) =>
          (r.studentMobile && r.studentMobile === studentAccount.mobile) ||
          (!r.studentMobile && r.studentName === studentAccount.studentName)
      )
    : [];

  const displayList = studentAccount ? myExams : examHistory;
  const avgAccuracy = displayList.length
    ? Math.round(displayList.reduce((acc, r) => acc + r.accuracy, 0) / displayList.length)
    : 0;
  const bestScore = displayList.length ? Math.max(...displayList.map((r) => r.netScore)) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
            শিক্ষার্থী ড্যাশবোর্ড
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
            আপনার অ্যাকাউন্ট ও পরীক্ষার ফলাফল
          </h1>
        </div>

        {studentAccount ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
            <User className="h-5 w-5 text-emerald-700" />
            <div className="font-bn">
              <div className="text-sm font-bold text-slate-900">{studentAccount.studentName}</div>
              <div className="text-xs font-bold text-emerald-700 font-en">{studentAccount.mobile}</div>
            </div>
            <button
              onClick={onLogoutStudent}
              className="ml-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
            >
              <LogOut className="h-3.5 w-3.5" /> লগআউট
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenStudentLogin}
            className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 font-bn"
          >
            নাম ও মোবাইল দিয়ে লগইন করুন
          </button>
        )}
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
            <span className="text-xs font-bold font-bn">
              {studentAccount ? 'এই অ্যাকাউন্টে মোট পরীক্ষা' : 'মোট মডেল টেস্ট'}
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 font-en">
            {displayList.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold font-bn">সর্বোচ্চ প্রাপ্ত নম্বর</span>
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

      {/* Personal Exam History */}
      {studentAccount && (
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 font-bn">
            আমার দেওয়া পরীক্ষাসমূহ ও প্রাপ্ত নম্বর ({myExams.length}টি)
          </h2>

          {myExams.length === 0 ? (
            <div className="mt-4 rounded-2xl bg-slate-50 p-6 text-center">
              <p className="text-sm text-slate-600 font-bn">
                আপনি এই অ্যাকাউন্ট থেকে এখনো কোনো পরীক্ষা দেননি।
              </p>
              <button
                onClick={() => onStartExam('caab-model-1')}
                className="mt-3 cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 font-bn"
              >
                CAAB মডেল-০১ পরীক্ষা দিন
              </button>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                    <th className="py-3 pr-4">পরীক্ষার নাম</th>
                    <th className="py-3 pr-4">সঠিক / ভুল</th>
                    <th className="py-3 pr-4">প্রাপ্ত নম্বর</th>
                    <th className="py-3 pr-4">সঠিকতা</th>
                    <th className="py-3">তারিখ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-bn">
                  {myExams.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-bold text-slate-900">{item.examTitle}</td>
                      {isResultPublished || role === 'teacher' ? (
                        <>
                          <td className="py-3 pr-4 font-en">
                            <span className="font-bold text-emerald-700">{item.correct}</span> /{' '}
                            <span className="font-bold text-rose-600">{item.wrong}</span>
                          </td>
                          <td className="py-3 pr-4 font-extrabold text-emerald-700 font-en">
                            {item.netScore} / {item.totalPossible}
                          </td>
                          <td className="py-3 pr-4 font-bold text-slate-700 font-en">
                            {item.accuracy}%
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-3 pr-4 text-xs font-bold text-amber-700">জমা হয়েছে ✓</td>
                          <td className="py-3 pr-4 text-xs font-bold text-amber-700">
                            ফলাফল অপেক্ষমাণ
                          </td>
                          <td className="py-3 pr-4 text-xs text-slate-400">—</td>
                        </>
                      )}
                      <td className="py-3 text-xs text-slate-500">{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Exam History & Combined Merit List */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-900 font-bn">
              সম্মিলিত রেজাল্ট ও মেধাতালিকা (Merit List)
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold font-bn ${
                isResultPublished
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isResultPublished ? 'রেজাল্ট পাবলিশড ✓' : 'ফলাফল এখনো প্রকাশিত হয়নি'}
            </span>
          </div>
          {role === 'teacher' && examHistory.length > 0 && (
            <button
              onClick={onClearHistory}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
            >
              <Trash2 className="h-3.5 w-3.5" /> ইতিহাস মুছুন
            </button>
          )}
        </div>

        {!isResultPublished && role !== 'teacher' ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
            <p className="text-sm font-bold text-amber-900 font-bn">
              অ্যাডমিন / শিক্ষক রেজাল্ট পাবলিশ করলে এখানে সম্মিলিত মেধাতালিকা ও সবার স্কোর দেখা যাবে।
            </p>
          </div>
        ) : examHistory.length === 0 ? (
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
