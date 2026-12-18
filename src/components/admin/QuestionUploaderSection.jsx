import React, { useState } from 'react';
import { FileText, PlusCircle, Trash2, Upload } from 'lucide-react';
import { extractTextFromDocx, parseMCQText } from '../../utils/questionParser';

const SAMPLE_PASTE = `1. বাংলাদেশের জাতীয় সংগীতের রচয়িতা কে?
ক. কাজী নজরুল ইসলাম
খ. রবীন্দ্রনাথ ঠাকুর
গ. জীবনানন্দ দাশ
ঘ. জসীমউদ্দীন
সঠিক উত্তর: খ. রবীন্দ্রনাথ ঠাকুর | ব্যাখ্যা: ১৯০৫ সালে রচিত 'আমার সোনার বাংলা' গানটি বাংলাদেশের জাতীয় সংগীত।`;

export function QuestionUploaderSection({
  customExams,
  onAddCustomExam,
  onDeleteCustomExam,
  onStartExam,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('LGED / Job Prep');
  const [duration, setDuration] = useState(25);
  const [negativeMark, setNegativeMark] = useState(0);
  const [startTimeLocal, setStartTimeLocal] = useState('2026-12-13T20:00');
  const [endTimeLocal, setEndTimeLocal] = useState('2026-12-14T00:00');
  const [enableSchedule, setEnableSchedule] = useState(false);
  const [rawText, setRawText] = useState('');
  const [statusMsg, setStatusMsg] = useState(null);

  const parsedPreview = rawText.trim() ? parseMCQText(rawText, category) : [];
  const autoDuration =
    parsedPreview.length > 0 ? Math.max(1, Math.round(parsedPreview.length * 0.5)) : Number(duration) || 30;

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
    reader.onload = async (ev) => {
      const content = ev.target?.result;
      if (typeof content !== 'string') return;
      if (file.name.endsWith('.json')) {
        try {
          const json = JSON.parse(content);
          if (Array.isArray(json)) {
            await onAddCustomExam({
              id: `custom-${Date.now()}`,
              title: title.trim() || file.name.replace('.json', ''),
              subtitle: `JSON থেকে আপলোডকৃত • ${json.length}টি প্রশ্ন`,
              category,
              durationMinutes: Math.max(1, Math.round(json.length * 0.5)),
              positiveMark: 1,
              negativeMark: Number(negativeMark),
              questions: json,
              isCustom: true,
            });
            setStatusMsg({
              type: 'success',
              text: `সফলভাবে ${json.length}টি প্রশ্নের টেস্ট যুক্ত হয়েছে!`,
            });
            return;
          }
        } catch (err) {
          setStatusMsg({
            type: 'error',
            text: err?.message || 'JSON ফাইলটি সঠিক ফরম্যাটে নেই।',
          });
          return;
        }
      }
      setRawText(content);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handlePublishExam = async (e) => {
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

    const schedulePayload =
      enableSchedule && startTimeLocal && endTimeLocal
        ? {
            startTimeISO: `${startTimeLocal}:00+06:00`,
            endTimeISO: `${endTimeLocal}:00+06:00`,
            examWindow: `রবিবার, ১৩ই ডিসেম্বর ২০২৬ • রাত ৮:০০ টা – রাত ১২:০০ টা (${autoDuration} মিনিট)`,
          }
        : {};

    const newExam = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      subtitle: `আপলোডকৃত মডেল টেস্ট • ${parsedPreview.length}টি প্রশ্ন`,
      category,
      durationMinutes: autoDuration,
      positiveMark: 1,
      negativeMark: Number(negativeMark),
      ...schedulePayload,
      questions: parsedPreview,
      isCustom: true,
    };

    try {
      await onAddCustomExam(newExam);
      setTitle('');
      setRawText('');
      setStatusMsg({
        type: 'success',
        text: `"${newExam.title}" সফলভাবে তৈরি হয়েছে (${parsedPreview.length}টি প্রশ্ন)! এখন মডেল টেস্ট পাতা থেকে পরীক্ষা দিতে পারবেন।`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'পরীক্ষা পাবলিশ করা যায়নি।',
      });
    }
  };

  return (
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
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {['CAAB', 'LGED', 'গণিত', 'ইংরেজি', 'বাংলা', 'সাধারণ জ্ঞান'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCategory(preset)}
                    className={`cursor-pointer rounded-lg px-2 py-0.5 text-[11px] font-bold transition font-bn ${
                      category === preset
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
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

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-emerald-950 font-bn">
                <input
                  type="checkbox"
                  checked={enableSchedule}
                  onChange={(e) => setEnableSchedule(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>নির্ধারিত সময়ে পরীক্ষা রিভিল ও লক চালু করুন</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setEnableSchedule(true);
                  setStartTimeLocal('2026-12-13T20:00');
                  setEndTimeLocal('2026-12-14T00:00');
                  setDuration(25);
                }}
                className="cursor-pointer rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 font-bn"
              >
                আজ রাত ৮:০০ – ১২:০০ (২৫ মি.)
              </button>
            </div>
            {enableSchedule && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 font-bn">
                    শুরুর সময় (রিভিল)
                  </label>
                  <input
                    type="datetime-local"
                    value={startTimeLocal}
                    onChange={(e) => setStartTimeLocal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-en"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 font-bn">
                    শেষ হওয়ার সময় (৩০ মি. উইন্ডো)
                  </label>
                  <input
                    type="datetime-local"
                    value={endTimeLocal}
                    onChange={(e) => setEndTimeLocal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-en"
                  />
                </div>
              </div>
            )}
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

          <div className="space-y-2 rounded-3xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900 font-bn">
            <div className="text-sm font-bold">সঠিক প্রশ্ন ফরম্যাট নির্দেশিকা:</div>
            <p>
              ১. প্রতিটি প্রশ্নের শুরুতে নম্বর দিন (যেমন: <code>1.</code> বা <code>2.</code>)
            </p>
            <p>
              ২. অপশনগুলো লিখুন <code>ক.</code> <code>খ.</code> <code>গ.</code> <code>ঘ.</code> অথবা{' '}
              <code>ক)</code> দিয়ে
            </p>
            <p>
              ৩. উত্তর লাইনে লিখুন <code>সঠিক উত্তর: খ. ...</code> এবং চাইলে <code>| ব্যাখ্যা: ...</code>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
