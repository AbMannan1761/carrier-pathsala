import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { COURSES } from '../data/platformData';

export function HomeView({ onStartExam, onNavigate }) {
  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-800 text-white">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-400 blur-3xl" />
          <div className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-amber-400 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-4 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-sm font-bn">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Career Pathshala — বাংলাদেশের আধুনিক EdTech ও স্মার্ট MCQ প্ল্যাটফর্ম</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl font-bn">
              স্বপ্নের ক্যারিয়ার গড়ুন{' '}
              <span className="text-amber-300">স্মার্ট প্রস্তুতি</span> ও{' '}
              <span className="underline decoration-emerald-400 decoration-4 underline-offset-8">
                নেগেটিভ মার্কিং
              </span>{' '}
              মডেল টেস্টের সাথে
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg font-bn">
              LGED, BCS, প্রাইমারি শিক্ষক, ব্যাংক জব এবং NTRCA-এর পূর্ণাঙ্গ কোর্স, স্টাডি নোটস,
              রিয়েল-টাইম নেগেটিভ মার্কিং (-০.২৫ / -০.৫০) MCQ পরীক্ষা এবং গুগল ফর্ম ইন্টিগ্রেশন—সবকিছু
              এখন এক প্ল্যাটফর্মে।
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                onClick={() => onStartExam('lged-model-cp-full')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:bg-amber-300 sm:w-auto sm:text-base font-bn"
              >
                <span>এলজিইডি মডেল টেস্ট শুরু করুন (৬০ প্রশ্ন)</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </button>

              <button
                onClick={() => onNavigate('courses')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto sm:text-base font-bn"
              >
                <GraduationCap className="h-5 w-5 text-amber-300 shrink-0" />
                <span>সকল কোর্স দেখুন</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-6 sm:max-w-lg sm:gap-4">
              <div>
                <div className="text-lg font-extrabold text-amber-300 sm:text-2xl font-en">12,500+</div>
                <div className="text-[11px] text-emerald-100/80 sm:text-xs font-bn">সক্রিয় শিক্ষার্থী</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-amber-300 sm:text-2xl font-en">60+ MCQs</div>
                <div className="text-[11px] text-emerald-100/80 sm:text-xs font-bn">LGED লাইভ প্রশ্ন সেট</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-amber-300 sm:text-2xl font-en">0.00</div>
                <div className="text-[11px] text-emerald-100/80 sm:text-xs font-bn">নেগেটিভ মার্ক নেই</div>
              </div>
            </div>
          </div>

          {/* Spotlight Card: LGED Model Test */}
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
                  লাইভ মডেল টেস্ট • আপলোডকৃত
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 font-bn">
                  <CheckCircle2 className="h-4 w-4" />
                  নেগেটিভ মার্ক নেই (0.00)
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900 font-bn">
                এলজিইডি মডেল CP (বাংলা সাহিত্য ও বাংলা ব্যাকরণ)
              </h2>
              <p className="mt-1 text-sm text-slate-600 font-bn">
                আপনার প্রদত্ত প্রশ্নপত্র থেকে তৈরি পূর্ণাঙ্গ ৬০ নম্বরের অনলাইন OMR মডেল টেস্ট।
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-3.5 text-center border border-slate-100">
                <div>
                  <div className="text-lg font-extrabold text-emerald-700 font-en">60</div>
                  <div className="text-[11px] font-medium text-slate-500 font-bn">মোট প্রশ্ন</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-emerald-700 font-en">45m</div>
                  <div className="text-[11px] font-medium text-slate-500 font-bn">সময়সীমা</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-emerald-700 font-en">0.00</div>
                  <div className="text-[11px] font-medium text-slate-500 font-bn">নেগেটিভ মার্ক নেই</div>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-700 font-bn">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>বাংলা সাহিত্য (২৩টি) ও বাংলা ব্যাকরণ (৩৭টি) প্রশ্ন</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>স্বয়ংক্রিয় টাইমার, রিভিউ মার্ক ও প্রশ্ন নেভিগেটর</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>সাবমিটের সাথে সাথে সঠিক উত্তর ও ব্যাখ্যাসহ ফলাফল</span>
                </li>
              </ul>

              <button
                onClick={() => onStartExam('lged-model-cp-full')}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 font-bn"
              >
                <span>এখনই পরীক্ষা দিন</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CAAB 2026 Free Model Exam Routine */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-md">
          <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 px-6 py-6 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-300/30 font-bn">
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
                <tr className="bg-emerald-900 text-white text-xs sm:text-sm font-bn">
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

      {/* Core Platform Pillars */}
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
              icon: ShieldAlert,
              color: 'bg-rose-50 text-rose-600',
              title: 'স্মার্ট নেগেটিভ মার্কিং',
              desc: 'প্রতিটি ভুল উত্তরে -০.২৫ বা -০.৫০ নম্বর কাটার বাস্তব পরীক্ষার অভিজ্ঞতা ও অ্যানালিটিক্স।',
            },
            {
              icon: FileSpreadsheet,
              color: 'bg-emerald-50 text-emerald-600',
              title: 'গুগল ফর্ম ও বাল্ক আপলোড',
              desc: 'Word/Text থেকে কপি-পেস্ট করে সেকেন্ডেই নতুন MCQ টেস্ট তৈরি করুন অথবা Google Form যুক্ত করুন।',
            },
            {
              icon: BookOpenCheck,
              color: 'bg-amber-50 text-amber-600',
              title: 'কোর্স ও স্টাডি নোটস',
              desc: 'LGED, BCS, Bank ও Primary-র বিষয়ভিত্তিক মডিউল, লেকচার নোট এবং শর্টকাট টিপস।',
            },
            {
              icon: TrendingUp,
              color: 'bg-sky-50 text-sky-600',
              title: 'পারফরম্যান্স ড্যাশবোর্ড',
              desc: 'আপনার অর্জিত নম্বর, সঠিকতার হার, এবং বিগত পরীক্ষার ইতিহাস সংরক্ষিত থাকে।',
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

      {/* Featured Courses Preview */}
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

      {/* Quick Callout for Google Form & Question Upload */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:flex-row sm:p-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 font-en">
              <Award className="h-4 w-4" /> Admin &amp; Teacher Studio
            </div>
            <h3 className="text-2xl font-bold font-bn">
              নিজের প্রশ্নপত্র আপলোড করতে চান বা Google Form যুক্ত করতে চান?
            </h3>
            <p className="max-w-2xl text-sm text-slate-300 font-bn">
              আপনার Word/PDF ফাইলের প্রশ্নগুলো কপি করে পেস্ট করলেই সাথে সাথে নেগেটিভ মার্কিংসহ নতুন
              মডেল টেস্ট তৈরি হয়ে যাবে, অথবা যেকোনো Google Form লিংক সরাসরি এম্বেড করতে পারবেন।
            </p>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="shrink-0 cursor-pointer rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400 font-bn"
          >
            প্রশ্ন আপলোড প্যানেল খুলুন
          </button>
        </div>
      </section>
    </div>
  );
}
