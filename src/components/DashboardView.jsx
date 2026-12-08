import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  LogOut,
  Trash2,
  TrendingUp,
  User,
} from 'lucide-react';
import { COURSES } from '../data/platformData';
import {
  adminGetResults,
  fetchMyResults,
  fetchPublishedMeritList,
} from '../services/platformApi';

const PAGE_SIZE = 25;

export function DashboardView({
  enrolledIds,
  onClearHistory,
  onStartExam,
  onNavigate,
  studentAccount,
  onOpenStudentLogin,
  onLogoutStudent,
  isResultPublished = false,
  role = 'student',
  dataRefreshKey = 0,
}) {
  const enrolledCourses = COURSES.filter((c) => enrolledIds.includes(c.id));

  // Personal results state (paginated)
  const [myExams, setMyExams] = useState([]);
  const [myTotal, setMyTotal] = useState(0);
  const [myLoading, setMyLoading] = useState(false);

  // Merit list state (paginated)
  const [meritItems, setMeritItems] = useState([]);
  const [meritTotal, setMeritTotal] = useState(0);
  const [meritExamTitles, setMeritExamTitles] = useState([]);
  const [meritExamFilter, setMeritExamFilter] = useState('all');
  const [meritPage, setMeritPage] = useState(0);
  const [meritLoading, setMeritLoading] = useState(false);

  const loadPersonal = useCallback(async () => {
    if (!studentAccount) {
      setMyExams([]);
      setMyTotal(0);
      return;
    }
    setMyLoading(true);
    try {
      const res = await fetchMyResults({ limit: 100, offset: 0, studentAccount });
      setMyExams(res.items);
      setMyTotal(res.totalCount);
    } catch {
      // Ignore transient errors
    } finally {
      setMyLoading(false);
    }
  }, [studentAccount]);

  const loadMeritList = useCallback(async () => {
    if (!isResultPublished && role !== 'teacher') {
      setMeritItems([]);
      setMeritTotal(0);
      return;
    }
    setMeritLoading(true);
    try {
      const res =
        role === 'teacher'
          ? await adminGetResults({
              examTitle: meritExamFilter,
              limit: PAGE_SIZE,
              offset: meritPage * PAGE_SIZE,
            })
          : await fetchPublishedMeritList({
              examTitle: meritExamFilter,
              limit: PAGE_SIZE,
              offset: meritPage * PAGE_SIZE,
            });
      setMeritItems(res.items || []);
      setMeritTotal(res.totalCount || 0);
      setMeritExamTitles(res.examTitles || []);
    } catch {
      // Ignore transient errors
    } finally {
      setMeritLoading(false);
    }
  }, [isResultPublished, role, meritExamFilter, meritPage]);

  useEffect(() => {
    loadPersonal();
  }, [loadPersonal, dataRefreshKey]);

  useEffect(() => {
    loadMeritList();
  }, [loadMeritList, dataRefreshKey]);

  const displayList = studentAccount ? myExams : meritItems;
  const avgAccuracy = displayList.length
    ? Math.round(displayList.reduce((acc, r) => acc + r.accuracy, 0) / displayList.length)
    : 0;
  const bestScore = displayList.length ? Math.max(...displayList.map((r) => r.netScore)) : 0;
  const totalMeritPages = Math.max(1, Math.ceil(meritTotal / PAGE_SIZE));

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
            {studentAccount ? myTotal : meritTotal}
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
            আমার দেওয়া পরীক্ষাসমূহ ও প্রাপ্ত নম্বর ({myTotal}টি)
          </h2>

          {myLoading ? (
            <div className="mt-4 flex items-center justify-center gap-2 py-6 text-xs font-bold text-slate-500 font-bn">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> ফলাফল লোড হচ্ছে...
            </div>
          ) : myExams.length === 0 ? (
            <div className="mt-4 rounded-2xl bg-slate-50 p-6 text-center">
              <p className="text-sm text-slate-600 font-bn">
                আপনি এই অ্যাকাউন্ট থেকে এখনো কোনো পরীক্ষা দেননি।
              </p>
              <button
                onClick={() => onStartExam('lged-model-cp-full')}
                className="mt-3 cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 font-bn"
              >
                মডেল টেস্ট পরীক্ষা দিন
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
                      <td className="py-3 text-xs text-slate-500">{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Combined Merit List */}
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

          <div className="flex flex-wrap items-center gap-2">
            {(isResultPublished || role === 'teacher') && meritExamTitles.length > 0 && (
              <select
                value={meritExamFilter}
                onChange={(e) => {
                  setMeritExamFilter(e.target.value);
                  setMeritPage(0);
                }}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 focus:border-emerald-600 focus:outline-none font-bn"
              >
                <option value="all">সকল পরীক্ষা</option>
                {meritExamTitles.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            )}

            {role === 'teacher' && meritTotal > 0 && (
              <button
                onClick={onClearHistory}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
              >
                <Trash2 className="h-3.5 w-3.5" /> ইতিহাস মুছুন
              </button>
            )}
          </div>
        </div>

        {!isResultPublished && role !== 'teacher' ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
            <p className="text-sm font-bold text-amber-900 font-bn">
              অ্যাডমিন / শিক্ষক রেজাল্ট পাবলিশ করলে এখানে সম্মিলিত মেধাতালিকা ও সবার স্কোর দেখা যাবে।
            </p>
          </div>
        ) : meritLoading ? (
          <div className="mt-6 flex items-center justify-center gap-2 py-8 text-xs font-bold text-slate-500 font-bn">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> মেধাতালিকা লোড হচ্ছে...
          </div>
        ) : meritItems.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-slate-50 p-8 text-center">
            <p className="text-sm text-slate-600 font-bn">
              এখনো কোনো মডেল টেস্টের রেজাল্ট নেই। এলজিইডি মডেল টেস্ট দিয়ে আপনার প্রস্তুতি যাচাই করুন!
            </p>
            <button
              onClick={() => onStartExam('lged-model-cp-full')}
              className="mt-4 cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 font-bn"
            >
              এলজিইডি মডেল টেস্ট শুরু করুন
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                    <th className="py-3 pr-4">ক্রম</th>
                    <th className="py-3 pr-4">পরীক্ষার নাম</th>
                    <th className="py-3 pr-4">শিক্ষার্থী</th>
                    <th className="py-3 pr-4">সঠিক / ভুল</th>
                    <th className="py-3 pr-4">নেগেটিভ কাটা</th>
                    <th className="py-3 pr-4">নেট স্কোর</th>
                    <th className="py-3">তারিখ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {meritItems.map((item, idx) => (
                    <tr key={item.id || idx} className="font-bn">
                      <td className="py-3.5 pr-4 font-bold text-slate-600 font-en">
                        #{meritPage * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-slate-900">{item.examTitle}</td>
                      <td className="py-3.5 pr-4 text-slate-700">
                        {item.studentName}
                        {item.department && (
                          <span className="ml-1.5 text-[11px] text-slate-400">
                            ({item.department})
                          </span>
                        )}
                      </td>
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

            {totalMeritPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600 font-bn">
                <span>
                  পৃষ্ঠা {meritPage + 1} / {totalMeritPages} (মোট {meritTotal}টি ফলাফল)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={meritPage === 0}
                    onClick={() => setMeritPage((p) => Math.max(0, p - 1))}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> পূর্ববর্তী
                  </button>
                  <button
                    type="button"
                    disabled={meritPage + 1 >= totalMeritPages}
                    onClick={() => setMeritPage((p) => p + 1)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40"
                  >
                    পরবর্তী <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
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
            এখনো কোনো কোর্সে এনরোল করা হয়নি। &ldquo;কোর্সসমূহ&rdquo; ট্যাব থেকে পছন্দের কোর্সে ভর্তি
            হোন।
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrolledCourses.map((c) => (
              <div key={c.id} className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                <span className="text-[11px] font-bold text-emerald-700 font-en">{c.category}</span>
                <h3 className="mt-1 font-bold text-slate-900 font-bn">{c.bnTitle}</h3>
                <p className="mt-1 text-xs text-slate-600 font-bn">
                  {c.lessons}টি লেকচার • {c.modelTests}টি টেস্ট
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
