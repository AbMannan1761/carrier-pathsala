import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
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
import { parseMCQText } from '../utils/questionParser';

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
}) {
  const [newPin, setNewPin] = useState(teacherPin || '2026');
  const [pinSaved, setPinSaved] = useState(false);
  const [resultExamFilter, setResultExamFilter] = useState('all');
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

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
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
              durationMinutes: Number(duration) || 30,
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
      durationMinutes: Number(duration) || 30,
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
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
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

          {onUpdateTeacherPin && (
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
              <span className="text-xs font-bold text-slate-600 font-bn pl-1">শিক্ষক পিন:</span>
              <input
                type="text"
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value);
                  setPinSaved(false);
                }}
                className="w-24 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none font-en"
              />
              <button
                type="button"
                onClick={() => {
                  if (newPin.trim()) {
                    onUpdateTeacherPin(newPin.trim());
                    setPinSaved(true);
                  }
                }}
                className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-600 font-bn"
              >
                {pinSaved ? 'সেভ হয়েছে ✓' : 'পিন বদলান'}
              </button>
            </div>
          )}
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
                  প্রশ্ন পেস্ট করুন অথবা .txt / .json ফাইল আপলোড করুন
                </label>
                <label className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline font-bn">
                  <span>ফাইল নির্বাচন করুন</span>
                  <input
                    type="file"
                    accept=".txt,.json"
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
                  const headers = ['Name', 'Mobile', 'Email', 'District', 'Exam', 'Date'];
                  const rows = registrations.map((r) => [
                    `"${(r.studentName || '').replace(/"/g, '""')}"`,
                    `"${(r.mobile || '').replace(/"/g, '""')}"`,
                    `"${(r.email || '').replace(/"/g, '""')}"`,
                    `"${(r.district || '').replace(/"/g, '""')}"`,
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
                <span>CSV ডাউনলোড (Excel)</span>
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
                  <th className="py-3 pr-4">ইমেইল</th>
                  <th className="py-3 pr-4">জেলা / প্রতিষ্ঠান</th>
                  <th className="py-3 pr-4">পরীক্ষা</th>
                  <th className="py-3">সময়</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bn">
                {registrations.map((reg) => (
                  <tr key={reg.id}>
                    <td className="py-3 pr-4 font-bold text-slate-900">{reg.studentName}</td>
                    <td className="py-3 pr-4 font-bold text-emerald-700 font-en">{reg.mobile}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600 font-en">{reg.email || '—'}</td>
                    <td className="py-3 pr-4 text-slate-700">{reg.district || '—'}</td>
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
                            'Rank',
                            'Student Name',
                            'Exam Title',
                            'Correct',
                            'Wrong',
                            'Score',
                            'Total Marks',
                            'Accuracy (%)',
                            'Date',
                          ];
                          const rows = rankedResults.map((r, i) => [
                            i + 1,
                            `"${(r.studentName || '').replace(/"/g, '""')}"`,
                            `"${(r.examTitle || '').replace(/"/g, '""')}"`,
                            r.correct,
                            r.wrong,
                            r.netScore,
                            r.totalPossible,
                            r.accuracy,
                            `"${(r.date || '').replace(/"/g, '""')}"`,
                          ]);
                          const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
                          const blob = new Blob(['\uFEFF' + csv], {
                            type: 'text/csv;charset=utf-8;',
                          });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'career-pathshala-merit-list.csv';
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 font-bn"
                      >
                        <Download className="h-4 w-4" />
                        <span>মেধাতালিকা CSV</span>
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
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                        <th className="py-3 pr-4">মেধাক্রম</th>
                        <th className="py-3 pr-4">পরীক্ষার্থীর নাম</th>
                        <th className="py-3 pr-4">পরীক্ষার নাম</th>
                        <th className="py-3 pr-4">সঠিক / ভুল</th>
                        <th className="py-3 pr-4">প্রাপ্ত নম্বর</th>
                        <th className="py-3 pr-4">সঠিকতা</th>
                        <th className="py-3">তারিখ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-bn">
                      {rankedResults.map((r, idx) => (
                        <tr key={r.id || idx} className={idx < 3 ? 'bg-amber-50/40' : ''}>
                          <td className="py-3 pr-4 font-extrabold text-emerald-700 font-en">
                            #{idx + 1}
                          </td>
                          <td className="py-3 pr-4 font-bold text-slate-900">{r.studentName}</td>
                          <td className="py-3 pr-4 text-xs text-slate-600">{r.examTitle}</td>
                          <td className="py-3 pr-4 font-en">
                            <span className="font-bold text-emerald-700">{r.correct}</span> /{' '}
                            <span className="font-bold text-rose-600">{r.wrong}</span>
                          </td>
                          <td className="py-3 pr-4 font-extrabold text-emerald-700 font-en">
                            {r.netScore} / {r.totalPossible}
                          </td>
                          <td className="py-3 pr-4 font-bold text-slate-700 font-en">
                            {r.accuracy}%
                          </td>
                          <td className="py-3 text-xs text-slate-500">{r.date}</td>
                        </tr>
                      ))}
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
