import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Link2, Trash2 } from 'lucide-react';

export function GoogleFormsSection({ googleForms, onAddGoogleForm, onDeleteGoogleForm }) {
  const [formTitle, setFormTitle] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [activeEmbedUrl, setActiveEmbedUrl] = useState(googleForms[0]?.embedUrl || '');

  const handleSaveGoogleForm = async (e) => {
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
    await onAddGoogleForm(item);
    setActiveEmbedUrl(embedUrl);
    setFormTitle('');
    setFormUrl('');
  };

  return (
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
          className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none sm:col-span-4 font-bn"
        />
        <input
          type="url"
          value={formUrl}
          onChange={(e) => setFormUrl(e.target.value)}
          placeholder="https://docs.google.com/forms/d/e/.../viewform"
          className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none sm:col-span-6 font-en"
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
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            উপরে আপনার Google Form-এর লিংক পেস্ট করে &ldquo;ফর্ম যুক্ত করুন&rdquo; বাটনে ক্লিক করলে
            এখানে সরাসরি ফর্মটি লোড হবে।
          </span>
        </div>
      )}
    </section>
  );
}
