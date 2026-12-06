import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Link2,
  PlusCircle,
  Printer,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { extractTextFromDocx, parseMCQText } from '../utils/questionParser';

const SAMPLE_PASTE = `1. বাংলাদেশের জাতীয় সংগীতের রচয়িতা কে?
ক. কাজী নজরুল ইসলাম
খ. রবীন্দ্রনাথ ঠাকুর
গ. জীবনানন্দ দাশ
ঘ. জসীমউদ্দীন
সঠিক উত্তর: খ. রবীন্দ্রনাথ ঠাকুর | ব্যাখ্যা: ১৯০৫ সালে রচিত 'আমার সোনার বাংলা' গানটি বাংলাদেশের জাতীয় সংগীত।`;

export function UploadAndFormsView({
  customExams,
  onAddCustomExam,
  onDeleteCustomExam,
  onStartExam,
  googleForms,
  onAddGoogleForm,
  onDeleteGoogleForm,
  teacherPin,
  onUpdateTeacherPin,
  registrations = [],
  onClearRegistrations,
  examHistory = [],
  isResultPublished = false,
  onToggleResultPublished,
  teachers = [],
  onAddTeacher,
  onDeleteTeacher,
  currentAdmin,
}) {
  const [resultExamFilter, setResultExamFilter] = useState('all');
  const [teacherName, setTeacherName] = useState('');
  const [teacherUserId, setTeacherUserId] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherMsg, setTeacherMsg] = useState('');
  const [showTeacherGuide, setShowTeacherGuide] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('LGED / Job Prep');
  const [duration, setDuration] = useState(30);
  const [negativeMark, setNegativeMark] = useState(0);
  const [rawText, setRawText] = useState('');
  const [statusMsg, setStatusMsg] = useState(null);

  // Google Form state
  const [formTitle, setFormTitle] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [activeEmbedUrl, setActiveEmbedUrl] = useState(googleForms[0]?.embedUrl || '');

  const parsedPreview = rawText.trim() ? parseMCQText(rawText, category) : [];
  const autoDuration = parsedPreview.length > 0 ? parsedPreview.length * 0.5 : Number(duration) || 30;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.toLowerCase().endsWith('.docx')) {
      try {
        const buffer = await file.arrayBuffer();
        const extracted = await extractTextFromDocx(buffer);
        setRawText(extracted);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.docx$/i, ''));
        }
        setStatusMsg({
          type: 'success',
          text: `"${file.name}" থেকে প্রশ্নপত্র লোড হয়েছে! নিচে যাচাই করে পাবলিশ করুন।`,
        });
      } catch {
        setStatusMsg({
          type: 'error',
          text: 'MS Word (.docx) ফাইলটি পড়া যায়নি। অনুগ্রহ করে ফরম্যাট যাচাই করুন বা কপি-পেস্ট করুন।',
        });
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result;
      if (typeof content !== 'string') return;
      if (file.name.endsWith('.json')) {
        try {
          const json = JSON.parse(content);
          if (Array.isArray(json)) {
            onAddCustomExam({
              id: `custom-${Date.now()}`,
              title: title.trim() || file.name.replace('.json', ''),
              subtitle: `JSON থেকে আপলোডকৃত • ${json.length}টি প্রশ্ন`,
              category,
              durationMinutes: json.length * 0.5,
              positiveMark: 1,
              negativeMark: Number(negativeMark),
              questions: json,
              isCustom: true,
            });
            setStatusMsg({ type: 'success', text: `সফলভাবে ${json.length}টি প্রশ্নের টেস্ট যুক্ত হয়েছে!` });
            return;
          }
        } catch {
          setStatusMsg({ type: 'error', text: 'JSON ফাইলটি সঠিক ফরম্যাটে নেই।' });
          return;
        }
      }
      setRawText(content);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handlePublishExam = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setStatusMsg({ type: 'error', text: 'অনুগ্রহ করে পরীক্ষার একটি শিরোনাম দিন।' });
      return;
    }
    if (parsedPreview.length === 0) {
      setStatusMsg({
        type: 'error',
        text: 'কোনো বৈধ MCQ প্রশ্ন পাওয়া যায়নি। নিচের ফরম্যাট অনুযায়ী প্রশ্ন দিন।',
      });
      return;
    }

    const newExam = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      subtitle: `আপলোডকৃত মডেল টেস্ট • ${parsedPreview.length}টি প্রশ্ন`,
      category,
      durationMinutes: autoDuration,
      positiveMark: 1,
      negativeMark: Number(negativeMark),
      questions: parsedPreview,
      isCustom: true,
    };

    onAddCustomExam(newExam);
    setTitle('');
    setRawText('');
    setStatusMsg({
      type: 'success',
      text: `"${newExam.title}" সফলভাবে তৈরি হয়েছে (${parsedPreview.length}টি প্রশ্ন)! এখন মডেল টেস্ট পাতা থেকে পরীক্ষা দিতে পারবেন।`,
    });
  };

  const handleSaveGoogleForm = (e) => {
    e.preventDefault();
    if (!formTitle.trim() || !formUrl.trim()) return;
    let embedUrl = formUrl.trim();
    if (embedUrl.includes('docs.google.com/forms') && !embedUrl.includes('embedded=true')) {
      embedUrl += (embedUrl.includes('?') ? '&' : '?') + 'embedded=true';
    }
    const item = {
      id: `gf-${Date.now()}`,
      title: formTitle.trim(),
      url: formUrl.trim(),
      embedUrl,
    };
    onAddGoogleForm(item);
    setActiveEmbedUrl(embedUrl);
    setFormTitle('');
    setFormUrl('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Compact Smart Toggle for Teacher-Only Instructions Portal */}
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
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 list-disc pl-4">
                <li>
                  একদম নিচের <strong>&ldquo;সম্মিলিত রেজাল্ট ও মেধাতালিকা (Merit List)&rdquo;</strong>{' '}
                  সেকশনে যান।
                </li>
                <li>
                  ড্রপডাউন থেকে নির্দিষ্ট পরীক্ষা (যেমন: <em>CAAB MODEL-1</em>) বেছে নিন।
                </li>
                <li>
                  সেখানে <code>SL, Name, Department, Correct, Wrong, Score, Remarks (1st/2nd/3rd)</code>{' '}
                  সাজানো থাকবে।
                </li>
                <li>
                  <strong>&ldquo;রেজাল্ট / মেধাতালিকা CSV&rdquo;</strong> ক্লিক করে Excel ফাইল অথবা{' '}
                  <strong>&ldquo;প্রিন্ট / PDF&rdquo;</strong> ক্লিক করে PDF সেভ করে গ্রুপে শেয়ার করুন।
                </li>
                <li className="text-rose-700 font-semibold">
                  সতর্কতা: &ldquo;নিবন্ধিত পরীক্ষার্থীদের তালিকা&rdquo; শুধু নাম, মোবাইল ও ডিপার্টমেন্ট
                  দেখার জন্য—ওখানে নম্বর থাকে না।
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4 font-bn">
              <h3 className="text-sm font-extrabold text-amber-900">
                ২. রেজাল্ট কীভাবে পাবলিশ ও নিয়ন্ত্রণ করবেন?
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 list-disc pl-4">
                <li>
                  পরীক্ষা শেষ করার সাথে সাথে শিক্ষার্থী শুধু তার <strong>নিজের নম্বর ও ভুল-সঠিক রিভিউ</strong>{' '}
                  দেখতে পায়।
                </li>
                <li>
                  কিন্তু <strong>সম্মিলিত মেধাতালিকা</strong> শিক্ষার্থীদের ড্যাশবোর্ডে লুকানো থাকে।
                </li>
                <li>
                  নিচের <strong>&ldquo;রেজাল্ট পাবলিশ কন্ট্রোল&rdquo;</strong> বক্স থেকে{' '}
                  <strong>&ldquo;সব শিক্ষার্থীর জন্য রেজাল্ট পাবলিশ করুন ✓&rdquo;</strong> বাটনে ক্লিক
                  করলেই সকল শিক্ষার্থী তাদের ড্যাশবোর্ডে মেধাতালিকা দেখতে পাবে।
                </li>
                <li>প্রয়োজনে আবার <strong>&ldquo;আনপাবলিশ&rdquo;</strong> বাটনে ক্লিক করে হাইডও করা যাবে।</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bn">
              <h3 className="text-sm font-extrabold text-slate-900">
                ৩. নতুন প্রশ্নপত্র আপলোড ও সময় নিয়ম
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 list-disc pl-4">
                <li>
                  Word/Text থেকে প্রশ্ন কপি করে <strong>&ldquo;MCQ প্রশ্ন সেট তৈরি করুন&rdquo;</strong>{' '}
                  বক্সে পেস্ট করুন (অথবা <code>.txt</code> / <code>.json</code> আপলোড করুন)।
                </li>
                <li>
                  <strong>স্বয়ংক্রিয় সময়:</strong> যতটি প্রশ্ন আপলোড করবেন, তার অর্ধেক মিনিট
                  (প্রতি মার্কে ০.৫ মিনিট—যেমন ৫০ প্রশ্নে ২৫ মিনিট) স্বয়ংক্রিয়ভাবে সেট হবে।
                </li>
                <li>
                  চাইলে নিচের <strong>Google Form</strong> পোর্টালে যেকোনো ফর্মের লিংকও এম্বেড করতে পারবেন।
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bn">
              <h3 className="text-sm font-extrabold text-slate-900">
                ৪. টিচার অ্যাড ও প্যানেল পরিচালনা
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 list-disc pl-4">
                <li>
                  <strong>&ldquo;টিচার অ্যাড ও অ্যাক্সেস ম্যানেজমেন্ট&rdquo;</strong> থেকে নতুন শিক্ষকদের জন্য
                  আলাদা User ID ও Password তৈরি করে দিতে পারবেন।
                </li>
                <li>অন্য কোনো সাধারণ শিক্ষার্থী বা বাইরের কেউ অ্যাডমিন প্যানেলে প্রবেশ করতে পারবে না।</li>
                <li>
                  প্রতিটি শিক্ষার্থী তার ১১ সংখ্যার মোবাইল নম্বর দিয়ে <strong>১ বারই</strong> প্রতিটি
                  পরীক্ষায় অংশ নিতে পারবে।
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Section 0: Result Publish Control & Authorized Teachers */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Result Publish Control */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold font-bn ${
                isResultPublished
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isResultPublished ? 'রেজাল্ট স্ট্যাটাস: পাবলিশড ✓' : 'রেজাল্ট স্ট্যাটাস: এখনো পাবলিশ হয়নি'}
            </span>
            <h2 className="mt-3 text-xl font-extrabold text-slate-900 font-bn">
              রেজাল্ট পাবলিশ কন্ট্রোল
            </h2>
            <p className="mt-1 text-sm text-slate-600 font-bn">
              {isResultPublished
                ? 'বর্তমানে স্টুডেন্ট প্যানেলে শিক্ষার্থীরা তাদের প্রাপ্ত নম্বর, উত্তরপত্র ও সম্মিলিত মেধাতালিকা দেখতে পাচ্ছে।'
                : 'বর্তমানে শিক্ষার্থীরা শুধু পরীক্ষা দিতে পারছে। আপনি নিচের বাটনে ক্লিক করে রেজাল্ট পাবলিশ করলেই শিক্ষার্থীরা ফলাফল দেখতে পাবে।'}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleResultPublished}
            className={`mt-6 w-full cursor-pointer rounded-xl py-3 text-sm font-bold text-white shadow-sm transition font-bn ${
              isResultPublished
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isResultPublished
              ? 'রেজাল্ট হাইড / আনপাবলিশ করুন'
              : 'সব শিক্ষার্থীর জন্য রেজাল্ট পাবলিশ করুন ✓'}
          </button>
        </div>

        {/* Add Authorized Teachers */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 font-bn">
                শুধুমাত্র অনুমোদিত টিচার ({teachers.length} জন)
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-slate-900 font-bn">
                টিচার অ্যাড ও অ্যাক্সেস ম্যানেজমেন্ট
              </h2>
            </div>
            {currentAdmin && (
              <span className="text-xs font-bold text-emerald-700 font-bn">
                লগইনকৃত: {currentAdmin.name} ({currentAdmin.userId})
              </span>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!teacherName.trim() || !teacherUserId.trim() || teacherPassword.trim().length < 4) {
                setTeacherMsg('টিচারের নাম, ইউজার আইডি ও কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড দিন।');
                return;
              }
              if (teachers.some((t) => t.userId === teacherUserId.trim())) {
                setTeacherMsg('এই ইউজার আইডি আগে থেকেই আছে!');
                return;
              }
              onAddTeacher({
                name: teacherName.trim(),
                userId: teacherUserId.trim(),
                password: teacherPassword.trim(),
              });
              setTeacherName('');
              setTeacherUserId('');
              setTeacherPassword('');
              setTeacherMsg('নতুন টিচার সফলভাবে অ্যাড করা হয়েছে ✓');
            }}
            className="mt-4 grid gap-2.5 sm:grid-cols-12"
          >
            <input
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder="টিচারের নাম"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium sm:col-span-4 focus:border-emerald-600 focus:outline-none font-bn"
            />
            <input
              type="text"
              value={teacherUserId}
              onChange={(e) => setTeacherUserId(e.target.value)}
              placeholder="ইউজার আইডি (User ID)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold sm:col-span-3 focus:border-emerald-600 focus:outline-none font-en"
            />
            <input
              type="password"
              value={teacherPassword}
              onChange={(e) => setTeacherPassword(e.target.value)}
              placeholder="পাসওয়ার্ড"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold sm:col-span-3 focus:border-emerald-600 focus:outline-none font-en"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 sm:col-span-2 font-bn"
            >
              টিচার অ্যাড
            </button>
          </form>

          {teacherMsg && (
            <p className="mt-2 text-xs font-bold text-emerald-700 font-bn">{teacherMsg}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {teachers.map((t) => (
              <div
                key={t.userId}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              >
                <span className="font-bold text-slate-900 font-bn">{t.name}</span>
                <span className="text-slate-500 font-en">({t.userId})</span>
                {t.userId !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => onDeleteTeacher(t.userId)}
                    className="cursor-pointer text-rose-500 hover:text-rose-700"
                    title="Remove teacher"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: Bulk MCQ Question Uploader */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 font-bn">
              অ্যাডমিন ও টিচার স্টুডিও
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl font-bn">
              নতুন প্রশ্নপত্র আপলোড ও গুগল ফর্ম ইন্টিগ্রেশন
            </h1>
            <p className="mt-1 text-sm text-slate-600 font-bn">
              আপনার Word/Text ফাইলের প্রশ্নগুলো নিচে পেস্ট করলেই স্বয়ংক্রিয়ভাবে নেগেটিভ মার্কিংসহ
              অনলাইন MCQ পরীক্ষা তৈরি হয়ে যাবে।
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handlePublishExam}
            className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 font-bn">
                <Upload className="h-5 w-5 text-emerald-600" />
                <span>MCQ প্রশ্ন সেট তৈরি করুন</span>
              </h2>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_PASTE)}
                className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 font-bn"
              >
                স্যাম্পল ফরম্যাট লোড করুন
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  মডেল টেস্টের নাম *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="যেমন: এলজিইডি মডেল টেস্ট-০২"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none font-bn"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">ক্যাটাগরি</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none font-bn"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">সময় (মিনিট)</label>
                <input
                  type="number"
                  min={1}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none font-en"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  নেগেটিভ মার্কিং (প্রতি ভুল)
                </label>
                <select
                  value={negativeMark}
                  onChange={(e) => setNegativeMark(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none font-en"
                >
                  <option value={0.25}>-0.25</option>
                  <option value={0.5}>-0.50</option>
                  <option value={0}>0 (No Negative)</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  প্রশ্ন পেস্ট করুন অথবা .docx (MS Word) / .txt / .json ফাইল আপলোড করুন
                </label>
                <label className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline font-bn">
                  <span>ফাইল নির্বাচন করুন</span>
                  <input
                    type="file"
                    accept=".docx,.txt,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={8}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={`1. প্রশ্ন লিখুন...\nক. অপশন ১\nখ. অপশন ২\nগ. অপশন ৩\nঘ. অপশন ৪\nসঠিক উত্তর: খ. অপশন ২`}
                className="mt-1.5 w-full rounded-2xl border border-slate-300 p-3.5 text-sm focus:border-emerald-600 focus:outline-none font-bn"
              />
            </div>

            {statusMsg && (
              <div
                className={`rounded-xl p-3 text-xs font-bold font-bn ${
                  statusMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {statusMsg.text}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-600 font-bn">
                শনাক্তকৃত বৈধ প্রশ্ন:{' '}
                <strong className="text-emerald-700">{parsedPreview.length}টি</strong>
              </span>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 font-bn"
              >
                <PlusCircle className="h-4 w-4" />
                <span>প্ল্যাটফর্মে পাবলিশ করুন</span>
              </button>
            </div>
          </form>

          {/* Uploaded Custom Exams List */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 font-bn">
                <FileText className="h-5 w-5 text-emerald-600" />
                <span>আপনার আপলোডকৃত প্রশ্ন সেটসমূহ ({customExams.length})</span>
              </h3>
              {customExams.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500 font-bn">
                  এখনো কোনো কাস্টম প্রশ্ন সেট আপলোড করা হয়নি। বাম পাশের ফর্ম ব্যবহার করে নতুন প্রশ্ন
                  যুক্ত করুন।
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {customExams.map((ex) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900 font-bn">{ex.title}</div>
                        <div className="text-xs text-slate-500 font-bn">
                          {ex.questions.length} প্রশ্ন • নেগেটিভ: -{ex.negativeMark}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onStartExam(ex.id)}
                          className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 font-bn"
                        >
                          টেস্ট দিন
                        </button>
                        <button
                          onClick={() => onDeleteCustomExam(ex.id)}
                          className="cursor-pointer rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900 space-y-2 font-bn">
              <div className="font-bold text-sm">সঠিক প্রশ্ন ফরম্যাট নির্দেশিকা:</div>
              <p>১. প্রতিটি প্রশ্নের শুরুতে নম্বর দিন (যেমন: <code>1.</code> বা <code>2.</code>)</p>
              <p>২. অপশনগুলো লিখুন <code>ক.</code> <code>খ.</code> <code>গ.</code> <code>ঘ.</code> অথবা <code>ক)</code> দিয়ে</p>
              <p>৩. উত্তর লাইনে লিখুন <code>সঠিক উত্তর: খ. ...</code> এবং চাইলে <code>| ব্যাখ্যা: ...</code></p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Google Form Integration */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 font-en">
              <Link2 className="h-3.5 w-3.5" /> Google Forms Integration
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
              গুগল ফর্ম (Google Form) লিংক ও এম্বেড পোর্টাল
            </h2>
            <p className="mt-1 text-sm text-slate-600 font-bn">
              যেকোনো Google Form-এর শেয়ার লিংক এখানে যুক্ত করলে শিক্ষার্থীরা সরাসরি Career Pathshala
              ওয়েবসাইটের ভেতরেই পরীক্ষা দিতে পারবে।
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveGoogleForm} className="mt-6 grid gap-3 sm:grid-cols-12">
          <input
            type="text"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="ফর্মের নাম (যেমন: সাপ্তাহিক লাইভ Google Form পরীক্ষা)"
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm sm:col-span-4 focus:border-emerald-600 focus:outline-none font-bn"
          />
          <input
            type="url"
            value={formUrl}
            onChange={(e) => setFormUrl(e.target.value)}
            placeholder="https://docs.google.com/forms/d/e/.../viewform"
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm sm:col-span-6 focus:border-emerald-600 focus:outline-none font-en"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 sm:col-span-2 font-bn"
          >
            ফর্ম যুক্ত করুন
          </button>
        </form>

        {googleForms.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {googleForms.map((gf) => (
              <div
                key={gf.id}
                className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-900"
              >
                <button
                  onClick={() => setActiveEmbedUrl(gf.embedUrl)}
                  className="cursor-pointer hover:underline font-bn"
                >
                  {gf.title}
                </button>
                <a
                  href={gf.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 hover:text-indigo-800"
                  title="Open in new tab"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  onClick={() => onDeleteGoogleForm(gf.id)}
                  className="cursor-pointer text-rose-500 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {activeEmbedUrl ? (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
            <iframe
              src={activeEmbedUrl}
              title="Embedded Google Form"
              className="h-[560px] w-full bg-slate-50"
            />
          </div>
        ) : (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500 font-bn">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>
              উপরে আপনার Google Form-এর লিংক পেস্ট করে &ldquo;ফর্ম যুক্ত করুন&rdquo; বাটনে ক্লিক করলে
              এখানে সরাসরি ফর্মটি লোড হবে।
            </span>
          </div>
        )}
      </section>

      {/* Section 3: Registered Examinees (Form Submissions) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 font-en">
              <Users className="h-3.5 w-3.5" /> Examinee Registrations ({registrations.length})
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
              নিবন্ধিত পরীক্ষার্থীদের তালিকা (ফর্ম পূরণকৃত তথ্য)
            </h2>
          </div>

          {registrations.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const headers = ['Name', 'Mobile', 'Department', 'Email', 'Exam', 'Date'];
                  const rows = registrations.map((r) => [
                    `"${(r.studentName || '').replace(/"/g, '""')}"`,
                    `"${(r.mobile || '').replace(/"/g, '""')}"`,
                    `"${(r.department || r.district || '').replace(/"/g, '""')}"`,
                    `"${(r.email || '').replace(/"/g, '""')}"`,
                    `"${(r.examTitle || '').replace(/"/g, '""')}"`,
                    `"${(r.date || '').replace(/"/g, '""')}"`,
                  ]);
                  const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
                  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'career-pathshala-examinees.csv';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 font-bn"
              >
                <Download className="h-4 w-4" />
                <span>পরীক্ষার্থীদের তথ্য CSV</span>
              </button>
              {onClearRegistrations && (
                <button
                  type="button"
                  onClick={onClearRegistrations}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
                >
                  <Trash2 className="h-3.5 w-3.5" /> তালিকা মুছুন
                </button>
              )}
            </div>
          )}
        </div>

        {registrations.length === 0 ? (
          <div className="mt-5 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500 font-bn">
            এখনো কোনো পরীক্ষার্থী ফর্ম পূরণ করেনি। পরীক্ষার্থীরা পরীক্ষা শুরু করার আগে ফর্ম পূরণ করলেই
            তাদের নাম, মোবাইল নম্বর ও তথ্য এখানে জমা হবে।
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                  <th className="py-3 pr-4">পরীক্ষার্থীর নাম</th>
                  <th className="py-3 pr-4">মোবাইল নম্বর</th>
                  <th className="py-3 pr-4">ডিপার্টমেন্ট</th>
                  <th className="py-3 pr-4">ইমেইল</th>
                  <th className="py-3 pr-4">পরীক্ষা</th>
                  <th className="py-3">সময়</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bn">
                {registrations.map((reg) => (
                  <tr key={reg.id}>
                    <td className="py-3 pr-4 font-bold text-slate-900">{reg.studentName}</td>
                    <td className="py-3 pr-4 font-bold text-emerald-700 font-en">{reg.mobile}</td>
                    <td className="py-3 pr-4 font-semibold text-indigo-700">
                      {reg.department || reg.district || '—'}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 font-en">{reg.email || '—'}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{reg.examTitle}</td>
                    <td className="py-3 text-xs text-slate-500">{reg.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 4: Combined Result / Merit List */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {(() => {
          const examTitles = Array.from(new Set(examHistory.map((r) => r.examTitle)));
          const rankedResults = [...examHistory]
            .filter((r) => resultExamFilter === 'all' || r.examTitle === resultExamFilter)
            .sort((a, b) => {
              if (b.netScore !== a.netScore) return b.netScore - a.netScore;
              if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
              return (a.timeSpentSeconds || 0) - (b.timeSpentSeconds || 0);
            });

          const uniqueScores = Array.from(new Set(rankedResults.map((r) => r.netScore))).sort(
            (a, b) => b - a
          );
          const getRemarks = (score) => {
            const rankIdx = uniqueScores.indexOf(score);
            if (rankIdx === 0) return '1st';
            if (rankIdx === 1) return '2nd';
            if (rankIdx === 2) return '3rd';
            return '';
          };

          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 font-en">
                    <Award className="h-3.5 w-3.5" /> Combined Merit List ({rankedResults.length})
                  </span>
                  <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
                    সম্মিলিত রেজাল্ট ও মেধাতালিকা (Merit List)
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {examTitles.length > 0 && (
                    <select
                      value={resultExamFilter}
                      onChange={(e) => setResultExamFilter(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-emerald-600 focus:outline-none font-bn"
                    >
                      <option value="all">সকল পরীক্ষা</option>
                      {examTitles.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}

                  {rankedResults.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const headers = [
                            'SL',
                            'Name',
                            'Mobile',
                            'Department',
                            'Exam Title',
                            'Correct',
                            'Wrong',
                            'Score',
                            'Remarks',
                          ];
                          const rows = rankedResults.map((r, i) => {
                            const matchedReg = registrations.find(
                              (reg) =>
                                (r.studentMobile && reg.mobile === r.studentMobile) ||
                                reg.studentName === r.studentName
                            );
                            const dept =
                              r.department ||
                              matchedReg?.department ||
                              matchedReg?.district ||
                              '';
                            const mob = r.studentMobile || matchedReg?.mobile || '';
                            return [
                              i + 1,
                              `"${(r.studentName || '').replace(/"/g, '""')}"`,
                              `"${mob}"`,
                              `"${dept.replace(/"/g, '""')}"`,
                              `"${(r.examTitle || '').replace(/"/g, '""')}"`,
                              r.correct,
                              r.wrong,
                              r.netScore,
                              getRemarks(r.netScore),
                            ];
                          });
                          const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
                          const blob = new Blob(['\uFEFF' + csv], {
                            type: 'text/csv;charset=utf-8;',
                          });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          const fileSlug =
                            resultExamFilter === 'all'
                              ? 'all-exams-merit-list'
                              : resultExamFilter.replace(/[^\w\u0980-\u09FF]+/g, '-');
                          a.download = `${fileSlug}-result.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 font-bn"
                      >
                        <Download className="h-4 w-4" />
                        <span>রেজাল্ট / মেধাতালিকা CSV</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 font-bn"
                      >
                        <Printer className="h-4 w-4" />
                        <span>প্রিন্ট / PDF</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {rankedResults.length === 0 ? (
                <div className="mt-5 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500 font-bn">
                  এখনো কোনো পরীক্ষার রেজাল্ট জমা হয়নি। পরীক্ষার্থীরা পরীক্ষা সাবমিট করলেই এখানে
                  মেধাক্রম অনুযায়ী সম্মিলিত রেজাল্ট তৈরি হয়ে যাবে।
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse border border-slate-300 text-sm">
                    <thead>
                      <tr className="bg-emerald-900 text-white text-xs font-en">
                        <th className="border border-slate-300 px-3 py-2.5 text-center">SL</th>
                        <th className="border border-slate-300 px-3 py-2.5 text-left">Name</th>
                        <th className="border border-slate-300 px-3 py-2.5 text-left">Department</th>
                        <th className="border border-slate-300 px-3 py-2.5 text-center">Correct</th>
                        <th className="border border-slate-300 px-3 py-2.5 text-center">Wrong</th>
                        <th className="border border-slate-300 px-3 py-2.5 text-center">Score</th>
                        <th className="border border-slate-300 px-3 py-2.5 text-center">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="font-bn">
                      {rankedResults.map((r, idx) => {
                        const matchedReg = registrations.find(
                          (reg) =>
                            (r.studentMobile && reg.mobile === r.studentMobile) ||
                            reg.studentName === r.studentName
                        );
                        const dept =
                          r.department || matchedReg?.department || matchedReg?.district || '—';
                        const remark = getRemarks(r.netScore);
                        return (
                          <tr
                            key={r.id || idx}
                            className={
                              remark
                                ? 'bg-amber-100/70 font-semibold'
                                : idx % 2 === 1
                                ? 'bg-slate-50'
                                : 'bg-white'
                            }
                          >
                            <td className="border border-slate-300 px-3 py-2 text-center font-bold text-slate-800 font-en">
                              {idx + 1}
                            </td>
                            <td className="border border-slate-300 px-3 py-2 font-bold text-slate-900">
                              {r.studentName}
                            </td>
                            <td className="border border-slate-300 px-3 py-2 text-xs text-slate-700">
                              {dept}
                            </td>
                            <td className="border border-slate-300 px-3 py-2 text-center font-bold text-emerald-700 font-en">
                              {r.correct}
                            </td>
                            <td className="border border-slate-300 px-3 py-2 text-center font-bold text-rose-600 font-en">
                              {r.wrong}
                            </td>
                            <td className="border border-slate-300 px-3 py-2 text-center font-extrabold text-slate-900 font-en">
                              {r.netScore}
                            </td>
                            <td className="border border-slate-300 px-3 py-2 text-center font-extrabold text-emerald-800 font-en">
                              {remark}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          );
        })()}
      </section>
    </div>
  );
}
