import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Eye, Search } from 'lucide-react';
import { DEFAULT_EXAMS } from '../../data/platformData';

const BN_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export function ExamQuestionPreviewSection({ customExams = [] }) {
  const allExams = useMemo(() => {
    return [...(customExams || []), ...DEFAULT_EXAMS];
  }, [customExams]);

  const [selectedId, setSelectedId] = useState('caab-model-3');
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState('');

  const selectedExam = useMemo(() => {
    return allExams.find((ex) => ex.id === selectedId) || allExams[0] || null;
  }, [allExams, selectedId]);

  const filteredQuestions = useMemo(() => {
    const list = selectedExam?.questions || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        (item.question || '').toLowerCase().includes(q) ||
        (item.options || []).some((opt) => (opt || '').toLowerCase().includes(q))
    );
  }, [selectedExam, search]);

  if (!selectedExam) return null;

  return (
    <section className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 font-bn">
            <Eye className="h-3.5 w-3.5" /> অ্যাডমিন প্রশ্নপত্র প্রিভিউ
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
            সকল পরীক্ষার প্রশ্ন ও সঠিক উত্তর যাচাই করুন
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 font-bn">
            শিক্ষার্থীদের জন্য পরীক্ষা লক থাকলেও আপনি অ্যাডমিন হিসেবে এখান থেকে যেকোনো সেটের সব প্রশ্ন ও উত্তর দেখতে পারবেন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 font-bn"
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          <span>{expanded ? 'প্রিভিউ গুটিয়ে নিন' : 'প্রশ্নগুলো দেখুন'}</span>
        </button>
      </div>

      {expanded && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex flex-1 flex-wrap items-center gap-2 min-w-[220px]">
              <BookOpen className="h-4 w-4 text-emerald-600 shrink-0" />
              <select
                value={selectedExam.id}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setSearch('');
                }}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none font-bn"
              >
                {allExams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.title} ({ex.questions?.length || 0}টি প্রশ্ন • {ex.durationMinutes} মি.)
                  </option>
                ))}
              </select>
            </div>

            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="প্রশ্ন বা অপশন খুঁজুন..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-medium focus:border-emerald-600 focus:outline-none font-bn"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600 font-bn">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1">
              মোট প্রশ্ন: {selectedExam.questions?.length || 0}টি
            </span>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-800">
              সময়: {selectedExam.durationMinutes} মিনিট
            </span>
            {selectedExam.examWindow && (
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-900">
                শিডিউল: {selectedExam.examWindow}
              </span>
            )}
          </div>

          <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
            {filteredQuestions.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs font-bold text-slate-500 font-bn">
                এই অনুসন্ধানের সাথে মিলে এমন কোনো প্রশ্ন পাওয়া যায়নি।
              </div>
            ) : (
              filteredQuestions.map((item, idx) => {
                const qNum = item.id || idx + 1;
                return (
                  <div
                    key={`${selectedExam.id}-${qNum}-${idx}`}
                    className="rounded-2xl border border-slate-200 bg-white p-4"
                  >
                    <div className="text-sm font-bold text-slate-900 font-bn">
                      <span className="mr-1.5 text-emerald-700">{qNum}।</span>
                      {item.question}
                    </div>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {(item.options || []).map((opt, optIdx) => {
                        const isCorrect = optIdx === item.correctIndex;
                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bn ${
                              isCorrect
                                ? 'border-emerald-400 bg-emerald-50 font-bold text-emerald-900'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span>
                              {BN_LABELS[optIdx] || optIdx + 1}) {opt}
                            </span>
                            {isCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </section>
  );
}
