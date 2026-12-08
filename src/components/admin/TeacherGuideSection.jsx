import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

export function TeacherGuideSection() {
  const [showTeacherGuide, setShowTeacherGuide] = useState(false);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowTeacherGuide((prev) => !prev)}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold shadow-sm transition font-bn ${
            showTeacherGuide
              ? 'border-emerald-700 bg-emerald-700 text-white'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>শিক্ষকদের জন্য নির্দেশনা</span>
          {showTeacherGuide ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {showTeacherGuide && (
        <div className="mt-4 grid gap-4 rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 font-bn">
            <h3 className="text-sm font-extrabold text-emerald-900">
              ১. পরীক্ষার রেজাল্ট কীভাবে দেখবেন ও ডাউনলোড করবেন?
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              <li>
                একদম নিচের <strong>&ldquo;সম্মিলিত রেজাল্ট ও মেধাতালিকা (Merit List)&rdquo;</strong>{' '}
                সেকশনে যান।
              </li>
              <li>ড্রপডাউন থেকে নির্দিষ্ট পরীক্ষা (যেমন: <em>CAAB MODEL-1</em>) বেছে নিন।</li>
              <li>
                সেখানে <code>SL, Name, Department, Correct, Wrong, Score, Remarks (1st/2nd/3rd)</code>{' '}
                সাজানো থাকবে।
              </li>
              <li>
                <strong>&ldquo;রেজাল্ট / মেধাতালিকা CSV&rdquo;</strong> ক্লিক করে Excel ফাইল অথবা{' '}
                <strong>&ldquo;প্রিন্ট / PDF&rdquo;</strong> ক্লিক করে PDF সেভ করে গ্রুপে শেয়ার করুন।
              </li>
              <li className="font-semibold text-rose-700">
                সতর্কতা: &ldquo;নিবন্ধিত পরীক্ষার্থীদের তালিকা&rdquo; শুধু নাম, মোবাইল ও ডিপার্টমেন্ট
                দেখার জন্য—ওখানে নম্বর থাকে না।
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4 font-bn">
            <h3 className="text-sm font-extrabold text-amber-900">
              ২. রেজাল্ট কীভাবে পাবলিশ ও নিয়ন্ত্রণ করবেন?
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              <li>
                পরীক্ষা শেষ করার সাথে সাথে শিক্ষার্থী শুধু তার{' '}
                <strong>নিজের নম্বর ও ভুল-সঠিক রিভিউ</strong> দেখতে পায়।
              </li>
              <li>
                কিন্তু <strong>সম্মিলিত মেধাতালিকা</strong> শিক্ষার্থীদের ড্যাশবোর্ডে লুকানো থাকে।
              </li>
              <li>
                নিচের <strong>&ldquo;রেজাল্ট পাবলিশ কন্ট্রোল&rdquo;</strong> বক্স থেকে{' '}
                <strong>&ldquo;সব শিক্ষার্থীর জন্য রেজাল্ট পাবলিশ করুন ✓&rdquo;</strong> বাটনে ক্লিক
                করলেই সকল শিক্ষার্থী তাদের ড্যাশবোর্ডে মেধাতালিকা দেখতে পাবে।
              </li>
              <li>
                প্রয়োজনে আবার <strong>&ldquo;আনপাবলিশ&rdquo;</strong> বাটনে ক্লিক করে হাইডও করা যাবে।
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bn">
            <h3 className="text-sm font-extrabold text-slate-900">
              ৩. নতুন প্রশ্নপত্র আপলোড ও সময় নিয়ম
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              <li>
                Word/Text থেকে প্রশ্ন কপি করে <strong>&ldquo;MCQ প্রশ্ন সেট তৈরি করুন&rdquo;</strong>{' '}
                বক্সে পেস্ট করুন (অথবা <code>.docx</code> / <code>.txt</code> / <code>.json</code>{' '}
                আপলোড করুন)।
              </li>
              <li>
                <strong>স্বয়ংক্রিয় সময়:</strong> যতটি প্রশ্ন আপলোড করবেন, তার অর্ধেক মিনিট (প্রতি
                মার্কে ০.৫ মিনিট—যেমন ৫০ প্রশ্নে ২৫ মিনিট) স্বয়ংক্রিয়ভাবে সেট হবে।
              </li>
              <li>
                চাইলে নিচের <strong>Google Form</strong> পোর্টালে যেকোনো ফর্মের লিংকও এম্বেড করতে
                পারবেন।
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bn">
            <h3 className="text-sm font-extrabold text-slate-900">
              ৪. টিচার অ্যাড ও সিকিউরিটি পরিচালনা
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              <li>
                <strong>&ldquo;টিচার অ্যাড ও অ্যাক্সেস ম্যানেজমেন্ট&rdquo;</strong> থেকে নতুন শিক্ষকদের
                জন্য আলাদা User ID ও Password তৈরি করে দিতে পারবেন।
              </li>
              <li>
                সব পাসওয়ার্ড ডাটাবেসে নিরাপদ bcrypt হ্যাশে সংরক্ষিত থাকে এবং টিচার মুছে ফেললে তার সেশন
                সাথে সাথে বাতিল হয়।
              </li>
              <li>
                প্রতিটি শিক্ষার্থী তার ১১ সংখ্যার মোবাইল নম্বর দিয়ে <strong>১ বারই</strong> প্রতিটি
                পরীক্ষায় অংশ নিতে পারবে।
              </li>
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
