import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  MessageCircle,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { COURSES } from '../data/platformData';

export function HomeView({ exams = [], onStartExam, onNavigate }) {
  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Section: Career Pathshala Overview First */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-800 text-white">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-400 blur-3xl" />
          <div className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-amber-400 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-4 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-sm font-bn">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Career Pathshala (ক্যারিয়ার পাঠশালা) — স্বপ্ন থেকে সাফল্যের পথে</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl font-bn">
              আপনার সরকারি ও কর্পোরেট ক্যারিয়ারের{' '}
              <span className="text-amber-300">স্মার্ট ডিজিটাল পাঠশালা</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg font-bn">
              CAAB, LGED, BCS, প্রাইমারি শিক্ষক, ব্যাংক জব এবং NTRCA-এর পূর্ণাঙ্গ অনলাইন মডেল
              টেস্ট, বিষয়ভিত্তিক কোর্স, স্টাডি নোটস এবং তাৎক্ষণিক ফলাফল ও মেধাতালিকা—সবকিছু এখন
              একই প্ল্যাটফর্মে।
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#all-exams"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:bg-amber-300 sm:w-auto sm:text-base font-bn"
              >
                <span>সকল পরীক্ষাসমূহ দেখুন</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </a>

              <button
                onClick={() => onNavigate('courses')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto sm:text-base font-bn"
              >
                <GraduationCap className="h-5 w-5 shrink-0 text-amber-300" />
                <span>সকল কোর্স দেখুন</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-6 sm:max-w-lg sm:gap-4">
              <div>
                <div className="text-lg font-extrabold text-amber-300 sm:text-2xl font-en">
                  12,500+
                </div>
                <div className="text-[11px] text-emerald-100/80 sm:text-xs font-bn">
                  সক্রিয় শিক্ষার্থী
                </div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-amber-300 sm:text-2xl font-en">
                  {exams.length}+ Sets
                </div>
                <div className="text-[11px] text-emerald-100/80 sm:text-xs font-bn">
                  লাইভ মডেল টেস্ট
                </div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-amber-300 sm:text-2xl font-en">
                  100% Free
                </div>
                <div className="text-[11px] text-emerald-100/80 sm:text-xs font-bn">
                  CAAB ও ফ্রী পরীক্ষা
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Career Pathshala Quick Portal Card */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex justify-end">
              <a
                href="./student-guide.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/15 px-4 py-2 text-xs font-bold text-amber-200 backdrop-blur-sm transition hover:bg-amber-400 hover:text-slate-950 font-bn"
              >
                <BookOpenCheck className="h-4 w-4" />
                <span>পরীক্ষার্থীদের নির্দেশনা ↗</span>
              </a>
            </div>

            <div className="rounded-3xl border border-white/20 bg-white/95 p-6 text-slate-900 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
                  চলমান ফ্রী পরীক্ষা • ২০২৬
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 font-bn">
                  <CheckCircle2 className="h-4 w-4" />
                  নেগেটিভ মার্ক নেই
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900 font-bn">
                CAAB MODEL-1 (বাংলা ব্যাকরণ ও সাহিত্য)
              </h2>
              <p className="mt-1 text-sm text-slate-600 font-bn">
                রাত ৮টা থেকে রাত ১২টা পর্যন্ত যেকোনো সময় ৫০ নম্বরের অনলাইন মডেল টেস্টে অংশগ্রহণ করুন।
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-center">
                <div>
                  <div className="text-lg font-extrabold text-emerald-700 font-en">50</div>
                  <div className="text-[11px] font-medium text-slate-500 font-bn">পূর্ণমান</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-emerald-700 font-en">40m</div>
                  <div className="text-[11px] font-medium text-slate-500 font-bn">সময়সীমা</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-emerald-700 font-en">0.00</div>
                  <div className="text-[11px] font-medium text-slate-500 font-bn">নেগেটিভ মার্ক</div>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-700 font-bn">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে একবার লগইন করলেই হবে</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>স্বয়ংক্রিয় টাইমার, রিভিউ মার্ক ও স্মার্ট OMR শিট</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>ফলাফল প্রকাশের পর ড্যাশবোর্ডে স্কোর ও মেধাতালিকা</span>
                </li>
              </ul>

              <button
                onClick={() => onStartExam('caab-model-1')}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 font-bn"
              >
                <span>CAAB মডেল-০১ পরীক্ষা দিন</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Organized Exam Hub: All Available Model Tests */}
      <section id="all-exams" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 font-en">
              Online Exam Center
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
              সকল মডেল টেস্ট ও অনলাইন পরীক্ষাসমূহ
            </h2>
            <p className="mt-1 text-sm text-slate-600 font-bn">
              আপনার পছন্দের পরীক্ষা বেছে নিয়ে এখনই অংশগ্রহণ করুন — CAAB, LGED ও বিষয়ভিত্তিক মডেল টেস্ট।
            </p>
          </div>
          <button
            onClick={() => onNavigate('exam')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700 font-bn"
          >
            <span>পরীক্ষা কেন্দ্রে যান</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((ex, idx) => (
            <div
              key={ex.id}
              className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                idx === 0
                  ? 'border-emerald-500 bg-gradient-to-b from-emerald-50/70 to-white ring-1 ring-emerald-500/20'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold font-en ${
                      ex.category === 'CAAB'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {ex.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-500 font-bn">
                    <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" />
                    {ex.questions.length}টি প্রশ্ন
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-slate-900 font-bn">{ex.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 font-bn">
                  {ex.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-700 font-bn">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" /> {ex.durationMinutes} মিনিট
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-800">
                    পূর্ণমান: {ex.questions.length}
                  </span>
                  {ex.examWindow && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800">
                      {ex.examWindow}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => onStartExam(ex.id)}
                className={`mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition font-bn ${
                  idx === 0
                    ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                    : 'bg-slate-900 text-white hover:bg-emerald-600'
                }`}
              >
                <span>পরীক্ষা দিন</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CAAB 2026 Free Model Exam Routine */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-md">
          <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 px-6 py-6 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 font-bn">
                  <Calendar className="h-3.5 w-3.5" /> পরীক্ষাগুলো সম্পূর্ণ ফ্রি
                </span>
                <h2 className="mt-2 text-xl font-extrabold sm:text-2xl font-bn">
                  CAAB অনলাইন ফ্রী মডেল পরীক্ষার রুটিন ২০২৬
                </h2>
                <p className="mt-1 text-xs text-emerald-100 sm:text-sm font-bn">
                  নন-ডিপার্টমেন্ট (MCQ) • পরীক্ষা শুরু: রাত ৮টা, চলবে রাত ১২টা পর্যন্ত • পূর্ণমান: ৫০
                </p>
              </div>

              <a
                href="https://wa.me/8801577777195"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-300 sm:text-sm font-bn"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp গ্রুপ: 01577777195</span>
              </a>
            </div>
          </div>

          <div className="overflow-x-auto p-4 sm:p-6">
            <table className="w-full min-w-[540px] border-collapse overflow-hidden rounded-2xl border border-emerald-100 text-left">
              <thead>
                <tr className="bg-emerald-900 text-xs text-white sm:text-sm font-bn">
                  <th className="px-4 py-3.5 font-bold">মডেল নং ও তারিখ</th>
                  <th className="px-4 py-3.5 font-bold">নন-ডিপার্টমেন্ট (MCQ)</th>
                  <th className="px-4 py-3.5 text-center font-bold">পূর্ণমান</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-100 text-sm font-bn">
                {[
                  {
                    model: 'মডেল – ০১',
                    date: '৫ ডিসেম্বর, (শনিবার) রাত ৮টা',
                    subject: 'বাংলা',
                    marks: '৫০',
                  },
                  {
                    model: 'মডেল – ০২',
                    date: '৯ ডিসেম্বর, (বুধবার) রাত ৮টা',
                    subject: 'ইংরেজি',
                    marks: '৫০',
                  },
                  {
                    model: 'মডেল – ০৩',
                    date: '১৩ ডিসেম্বর, (রবিবার) রাত ৮টা',
                    subject: 'সাধারণ জ্ঞান',
                    marks: '৫০',
                  },
                  {
                    model: 'মডেল – ০৪',
                    date: '১৭ ডিসেম্বর, (বৃহস্পতিবার) রাত ৮টা',
                    subject: 'গণিত',
                    marks: '৫০',
                  },
                ].map((row, idx) => (
                  <tr
                    key={row.model}
                    className={idx % 2 === 1 ? 'bg-emerald-50/60' : 'bg-white'}
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-extrabold text-slate-900">{row.model}</div>
                      <div className="text-xs text-slate-600">{row.date}</div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-emerald-800">{row.subject}</td>
                    <td className="px-4 py-3.5 text-center font-extrabold text-slate-900">
                      {row.marks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-bn">
              <span className="font-bold text-emerald-900">
                ফ্রী অনলাইন পরীক্ষায় অংশগ্রহণ করতে WhatsApp গ্রুপে জয়েন করুন (01577777195)
              </span>
              <button
                onClick={() => onStartExam('caab-model-1')}
                className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                CAAB মডেল-০১ পরীক্ষা দিন →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Platform Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 font-en">
            Why Career Pathshala
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
            একটি পূর্ণাঙ্গ EdTech প্ল্যাটফর্মের সকল সুবিধা
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ClipboardCheck,
              color: 'bg-emerald-50 text-emerald-600',
              title: 'স্মার্ট OMR পরীক্ষা সিস্টেম',
              desc: 'রিয়েল-টাইম কাউন্টডাউন টাইমার, প্রশ্ন রিভিউ মার্ক ও মোবাইল-বান্ধব OMR নেভিগেটর।',
            },
            {
              icon: FileSpreadsheet,
              color: 'bg-indigo-50 text-indigo-600',
              title: 'অ্যাডমিন ও বাল্ক আপলোড',
              desc: 'শিক্ষক/অ্যাডমিন প্যানেল থেকে নতুন প্রশ্ন আপলোড, টিচার অ্যাড এবং রেজাল্ট পাবলিশ কন্ট্রোল।',
            },
            {
              icon: BookOpenCheck,
              color: 'bg-amber-50 text-amber-600',
              title: 'কোর্স ও স্টাডি নোটস',
              desc: 'CAAB, LGED, BCS, Bank ও Primary-র বিষয়ভিত্তিক মডিউল, লেকচার নোট ও গাইড।',
            },
            {
              icon: TrendingUp,
              color: 'bg-sky-50 text-sky-600',
              title: 'সম্মিলিত মেধাতালিকা',
              desc: 'ফলাফল প্রকাশের পর প্রতিটি পরীক্ষার প্রাপ্ত নম্বর, সঠিকতা ও র‍্যাংকিংসহ ড্যাশবোর্ড।',
            },
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className={`inline-flex rounded-xl p-3 ${feat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 font-bn">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 font-bn">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Featured Courses Preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 font-en">
              Featured Programs
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
              জনপ্রিয় ক্যারিয়ার প্রস্তুতি কোর্সসমূহ
            </h2>
          </div>
          <button
            onClick={() => onNavigate('courses')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700 font-bn"
          >
            <span>সবগুলো কোর্স দেখুন</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {COURSES.slice(0, 3).map((course) => (
            <div
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 font-en">
                    {course.category}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 font-en">
                    {course.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 font-bn">{course.bnTitle}</h3>
                <p className="mt-1 text-xs font-medium text-slate-500 font-bn">
                  ইন্সট্রাক্টর: {course.instructor}
                </p>
                <p className="mt-3 text-sm text-slate-600 line-clamp-3 font-bn">
                  {course.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs text-slate-500 font-bn">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {course.students} শিক্ষার্থী
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {course.lessons} ক্লাস • {course.modelTests} টেস্ট
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-xl font-extrabold text-emerald-700 font-en">
                      ৳{course.price}
                    </span>
                    <span className="ml-2 text-xs text-slate-400 line-through font-en">
                      ৳{course.originalPrice}
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate('courses')}
                    className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-600 font-bn"
                  >
                    বিস্তারিত দেখুন
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Teacher / Admin Studio Callout */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:flex-row sm:p-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 font-en">
              <Award className="h-4 w-4" /> Admin &amp; Teacher Studio
            </div>
            <h3 className="text-2xl font-bold font-bn">
              শিক্ষক ও অ্যাডমিন প্যানেল থেকে নতুন পরীক্ষা ও রেজাল্ট পরিচালনা করুন
            </h3>
            <p className="max-w-2xl text-sm text-slate-300 font-bn">
              অনুমোদিত শিক্ষকরা অ্যাডমিন প্যানেলে লগইন করে নতুন MCQ প্রশ্ন আপলোড, সম্মিলিত মেধাতালিকা
              এবং রেজাল্ট পাবলিশ নিয়ন্ত্রণ করতে পারবেন।
            </p>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="shrink-0 cursor-pointer rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400 font-bn"
          >
            অ্যাডমিন প্যানেল খুলুন
          </button>
        </div>
      </section>
    </div>
  );
}
