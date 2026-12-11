import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  FileText,
  Loader2,
  Save,
  Upload,
} from 'lucide-react';
import {
  adminGetWrittenSubmissions,
  adminListWrittenExams,
  adminUpsertWrittenExam,
  uploadWrittenPdfFile,
} from '../../services/platformApi';

export function WrittenExamsAdminSection({ refreshKey = 0 }) {
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [uploadingId, setUploadingId] = useState('');
  const [filterExamId, setFilterExamId] = useState('all');
  const [notice, setNotice] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [examRows, subRows] = await Promise.all([
        adminListWrittenExams(),
        adminGetWrittenSubmissions('all'),
      ]);
      setExams(examRows);
      setSubmissions(subRows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll, refreshKey]);

  const handleFieldChange = (id, field, value) => {
    setExams((prev) => prev.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex)));
  };

  const handleSaveExam = async (exam) => {
    setSavingId(exam.id);
    setNotice('');
    try {
      const saved = await adminUpsertWrittenExam(exam);
      setExams((prev) => prev.map((ex) => (ex.id === exam.id ? { ...ex, ...saved } : ex)));
      setNotice(`✓ "${exam.title}" সফলভাবে সেভ করা হয়েছে!`);
    } catch (err) {
      setNotice(`ত্রুটি: ${err?.message || 'সেভ করা যায়নি।'}`);
    } finally {
      setSavingId('');
    }
  };

  const handleUploadQuestionPdf = async (exam, file) => {
    if (!file) return;
    setUploadingId(exam.id);
    setNotice('');
    try {
      const uploaded = await uploadWrittenPdfFile(file, 'questions');
      const nextExam = {
        ...exam,
        questionPdfUrl: uploaded.url,
        questionPdfName: uploaded.name,
      };
      const saved = await adminUpsertWrittenExam(nextExam);
      setExams((prev) => prev.map((ex) => (ex.id === exam.id ? { ...ex, ...saved } : ex)));
      setNotice(`✓ "${exam.title}"-এর প্রশ্নপত্র (PDF) আপলোড ও সেভ সম্পন্ন হয়েছে!`);
    } catch (err) {
      setNotice(`ত্রুটি: ${err?.message || 'PDF আপলোড করা যায়নি।'}`);
    } finally {
      setUploadingId('');
    }
  };

  const visibleSubmissions =
    filterExamId === 'all'
      ? submissions
      : submissions.filter((s) => s.writtenExamId === filterExamId);

  return (
    <section className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 font-en">
            <FileText className="h-3.5 w-3.5" /> Written Exam Portal Manager (8 Models)
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
            লিখিত পরীক্ষার প্রশ্নপত্র (PDF) ও উত্তরপত্র ব্যবস্থাপনা
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 font-bn">
            এখান থেকে প্রতিটি মডেলের প্রশ্ন PDF আপলোড করুন — নির্ধারিত সময়ে (সন্ধ্যা ৭:০০ টা) শিক্ষার্থীর পোর্টালে স্বয়ংক্রিয়ভাবে প্রকাশিত হবে।
          </p>
        </div>
      </div>

      {notice && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 font-bn">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="mt-6 flex items-center justify-center gap-2 py-8 text-xs font-bold text-slate-500 font-bn">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" /> লোড হচ্ছে...
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          <div className="space-y-3">
            {exams.map((ex) => (
              <div
                key={ex.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 font-bn"
              >
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-indigo-700 px-2 py-0.5 text-xs font-bold text-white">
                        মডেল {ex.modelNo}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                        {ex.examDateLabel}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={ex.title}
                      onChange={(e) => handleFieldChange(ex.id, 'title', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 focus:border-indigo-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-50">
                      {uploadingId === ex.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>{ex.questionPdfUrl ? 'প্রশ্ন PDF বদলান' : 'প্রশ্ন PDF আপলোড'}</span>
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        className="hidden"
                        onChange={(e) => handleUploadQuestionPdf(ex, e.target.files?.[0])}
                      />
                    </label>

                    {ex.questionPdfUrl && (
                      <a
                        href={ex.questionPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>দেখুন ({ex.questionPdfName || 'PDF'})</span>
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={savingId === ex.id}
                      onClick={() => handleSaveExam(ex)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {savingId === ex.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>সেভ</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Student Answer Submissions */}
          <div className="border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-extrabold text-slate-900 font-bn">
                শিক্ষার্থীদের জমাকৃত উত্তরপত্র (PDF) ({visibleSubmissions.length}টি)
              </h3>
              <select
                value={filterExamId}
                onChange={(e) => setFilterExamId(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 focus:border-indigo-600 focus:outline-none font-bn"
              >
                <option value="all">সকল মডেল</option>
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    মডেল {ex.modelNo}
                  </option>
                ))}
              </select>
            </div>

            {visibleSubmissions.length === 0 ? (
              <div className="mt-3 rounded-2xl bg-slate-50 p-5 text-center text-xs font-semibold text-slate-500 font-bn">
                এখনো কোনো শিক্ষার্থী লিখিত উত্তরপত্র (PDF) আপলোড করেনি।
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-bn">
                      <th className="py-2.5 pr-3">মডেল</th>
                      <th className="py-2.5 pr-3">শিক্ষার্থী</th>
                      <th className="py-2.5 pr-3">মোবাইল ও ইমেইল</th>
                      <th className="py-2.5 pr-3">উত্তরপত্র PDF</th>
                      <th className="py-2.5">জমার সময়</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-bn">
                    {visibleSubmissions.map((sub) => (
                      <tr key={sub.id}>
                        <td className="py-2.5 pr-3 font-bold text-indigo-700">
                          {sub.writtenExamId}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-slate-900">{sub.studentName}</td>
                        <td className="py-2.5 pr-3 font-en">
                          <div>{sub.mobile}</div>
                          <div className="text-[11px] text-slate-500">{sub.email}</div>
                        </td>
                        <td className="py-2.5 pr-3">
                          <a
                            href={sub.answerPdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            download={sub.answerPdfName}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-100"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>{sub.answerPdfName || 'উত্তরপত্র দেখুন'}</span>
                          </a>
                        </td>
                        <td className="py-2.5 text-slate-500">{sub.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
