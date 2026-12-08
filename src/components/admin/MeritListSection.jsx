import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Loader2,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { adminClearResults, adminGetResults } from '../../services/platformApi';

const PAGE_SIZE = 50;

export function MeritListSection({ refreshKey = 0, onClearedResults }) {
  const [examFilter, setExamFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState([]);
  const [examTitles, setExamTitles] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(id);
  }, [search]);

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminGetResults({
        examTitle: examFilter,
        search: debouncedSearch,
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      });
      setItems(res.items);
      setTotalCount(res.totalCount);
      setExamTitles(res.examTitles || []);
    } catch {
      // Ignore transient errors
    } finally {
      setLoading(false);
    }
  }, [examFilter, debouncedSearch, page]);

  useEffect(() => {
    loadPage();
  }, [loadPage, refreshKey]);

  const loadDepartmentAnalysis = useCallback(async () => {
    setAnalysisLoading(true);
    try {
      const allRows = [];
      let offset = 0;
      const chunk = 1000;
      while (true) {
        const res = await adminGetResults({
          examTitle: examFilter,
          search: debouncedSearch,
          limit: chunk,
          offset,
        });
        allRows.push(...res.items);
        if (allRows.length >= res.totalCount || res.items.length < chunk) break;
        offset += chunk;
      }

      if (allRows.length === 0) {
        setAnalysisData({ total: 0, maxScore: 0, minScore: 0, avgScore: 0, departments: [] });
        return;
      }

      const deptMap = new Map();
      let overallMax = -Infinity;
      let overallMin = Infinity;
      let overallSum = 0;

      allRows.forEach((r) => {
        const score = Number(r.netScore) || 0;
        const correct = Number(r.correct) || 0;
        if (score > overallMax) overallMax = score;
        if (score < overallMin) overallMin = score;
        overallSum += score;

        const dept = (r.department || '').trim() || 'অনির্ধারিত';
        const cur = deptMap.get(dept) || {
          department: dept,
          count: 0,
          sumScore: 0,
          sumCorrect: 0,
          maxScore: -Infinity,
          minScore: Infinity,
        };
        cur.count += 1;
        cur.sumScore += score;
        cur.sumCorrect += correct;
        if (score > cur.maxScore) cur.maxScore = score;
        if (score < cur.minScore) cur.minScore = score;
        deptMap.set(dept, cur);
      });

      const total = allRows.length;
      const departments = Array.from(deptMap.values())
        .map((d) => ({
          department: d.department,
          count: d.count,
          pct: Math.round((d.count / total) * 100),
          avgScore: Number((d.sumScore / d.count).toFixed(2)),
          avgCorrect: Number((d.sumCorrect / d.count).toFixed(1)),
          maxScore: d.maxScore,
          minScore: d.minScore,
        }))
        .sort((a, b) => b.count - a.count || b.avgScore - a.avgScore);

      setAnalysisData({
        total,
        maxScore: overallMax,
        minScore: overallMin,
        avgScore: Number((overallSum / total).toFixed(2)),
        departments,
      });
    } catch {
      // Ignore transient errors
    } finally {
      setAnalysisLoading(false);
    }
  }, [examFilter, debouncedSearch]);

  useEffect(() => {
    if (showAnalysis) {
      loadDepartmentAnalysis();
    }
  }, [showAnalysis, loadDepartmentAnalysis, refreshKey]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const getRankBadge = (globalIndex) => {
    if (globalIndex === 0) return '1st';
    if (globalIndex === 1) return '2nd';
    if (globalIndex === 2) return '3rd';
    return '';
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const allRows = [];
      let offset = 0;
      const chunk = 1000;
      while (true) {
        const res = await adminGetResults({
          examTitle: examFilter,
          search: debouncedSearch,
          limit: chunk,
          offset,
        });
        allRows.push(...res.items);
        if (allRows.length >= res.totalCount || res.items.length < chunk) break;
        offset += chunk;
      }

      const uniqueScores = Array.from(new Set(allRows.map((r) => r.netScore))).sort((a, b) => b - a);
      const getRemarks = (score) => {
        const rankIdx = uniqueScores.indexOf(score);
        if (rankIdx === 0) return '1st';
        if (rankIdx === 1) return '2nd';
        if (rankIdx === 2) return '3rd';
        return '';
      };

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
      const rows = allRows.map((r, i) => [
        i + 1,
        `"${(r.studentName || '').replace(/"/g, '""')}"`,
        `"${(r.studentMobile || '').replace(/"/g, '""')}"`,
        `"${(r.department || '').replace(/"/g, '""')}"`,
        `"${(r.examTitle || '').replace(/"/g, '""')}"`,
        r.correct,
        r.wrong,
        r.netScore,
        getRemarks(r.netScore),
      ]);
      const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const fileSlug =
        examFilter === 'all'
          ? 'all-exams-merit-list'
          : examFilter.replace(/[^\w\u0980-\u09FF]+/g, '-');
      a.download = `${fileSlug}-result.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('আপনি কি নিশ্চিত যে সকল পরীক্ষার ফলাফল ও মেধাতালিকা মুছে ফেলতে চান?')) {
      return;
    }
    await adminClearResults();
    setPage(0);
    loadPage();
    if (onClearedResults) onClearedResults();
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 font-en">
            <Award className="h-3.5 w-3.5" /> Combined Merit List ({totalCount})
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
            সম্মিলিত রেজাল্ট ও মেধাতালিকা (Merit List)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="শিক্ষার্থীর নাম বা মোবাইল..."
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-medium focus:border-emerald-600 focus:outline-none font-bn"
            />
          </div>

          {examTitles.length > 0 && (
            <select
              value={examFilter}
              onChange={(e) => {
                setExamFilter(e.target.value);
                setPage(0);
              }}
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

          {totalCount > 0 && (
            <>
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportCSV}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 font-bn"
              >
                {exporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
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

              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
              >
                <Trash2 className="h-3.5 w-3.5" /> সব মুছুন
              </button>
            </>
          )}
        </div>
      </div>

      {totalCount > 0 && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-800 font-bn">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white">
                <BarChart3 className="h-4 w-4" />
              </span>
              <span>
                মোট পরীক্ষার্থী:{' '}
                <span className="text-sm font-extrabold text-amber-800 font-en">{totalCount}</span> জন
              </span>
              {analysisData && (
                <span className="text-slate-600">
                  • সর্বোচ্চ নম্বর: <strong className="text-emerald-700 font-en">{analysisData.maxScore}</strong>{' '}
                  • গড় নম্বর: <strong className="text-slate-900 font-en">{analysisData.avgScore}</strong>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowAnalysis((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-900 shadow-xs transition hover:bg-amber-100 font-bn"
            >
              <BarChart3 className="h-3.5 w-3.5 text-amber-600" />
              <span>
                {showAnalysis ? 'অ্যানালাইসিস গুটিয়ে নিন' : 'ডিপার্টমেন্ট অ্যানালাইসিস দেখুন'}
              </span>
              {showAnalysis ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {showAnalysis && (
            <div className="mt-3 border-t border-amber-200/80 pt-3">
              {analysisLoading ? (
                <div className="flex items-center gap-2 py-2 text-xs font-bold text-amber-900 font-bn">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> ডিপার্টমেন্টভিত্তিক রেজাল্ট বিশ্লেষণ হচ্ছে...
                </div>
              ) : !analysisData || analysisData.departments.length === 0 ? (
                <div className="text-xs text-slate-500 font-bn">বিশ্লেষণের জন্য পর্যাপ্ত তথ্য পাওয়া যায়নি।</div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-xl border border-amber-200/80 bg-white px-3 py-2 text-center">
                      <div className="text-[11px] font-bold text-slate-500 font-bn">মোট অংশগ্রহণ</div>
                      <div className="text-base font-extrabold text-slate-900 font-en">
                        {analysisData.total} জন
                      </div>
                    </div>
                    <div className="rounded-xl border border-amber-200/80 bg-white px-3 py-2 text-center">
                      <div className="text-[11px] font-bold text-slate-500 font-bn">সর্বোচ্চ নম্বর</div>
                      <div className="text-base font-extrabold text-emerald-700 font-en">
                        {analysisData.maxScore}
                      </div>
                    </div>
                    <div className="rounded-xl border border-amber-200/80 bg-white px-3 py-2 text-center">
                      <div className="text-[11px] font-bold text-slate-500 font-bn">গড় নম্বর</div>
                      <div className="text-base font-extrabold text-amber-700 font-en">
                        {analysisData.avgScore}
                      </div>
                    </div>
                    <div className="rounded-xl border border-amber-200/80 bg-white px-3 py-2 text-center">
                      <div className="text-[11px] font-bold text-slate-500 font-bn">সর্বনিম্ন নম্বর</div>
                      <div className="text-base font-extrabold text-rose-600 font-en">
                        {analysisData.minScore}
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-amber-200/80 bg-white">
                    <table className="w-full min-w-[520px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bn">
                          <th className="px-3 py-2">ডিপার্টমেন্ট</th>
                          <th className="px-3 py-2 text-center">পরীক্ষার্থী</th>
                          <th className="px-3 py-2 text-center">সর্বোচ্চ নম্বর</th>
                          <th className="px-3 py-2 text-center">গড় নম্বর</th>
                          <th className="px-3 py-2 text-center">সর্বনিম্ন নম্বর</th>
                          <th className="px-3 py-2 text-center">গড় সঠিক</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-bn">
                        {analysisData.departments.map((d) => (
                          <tr key={d.department} className="hover:bg-amber-50/40">
                            <td className="px-3 py-2 font-bold text-slate-800">{d.department}</td>
                            <td className="px-3 py-2 text-center font-bold text-indigo-700 font-en">
                              {d.count} জন ({d.pct}%)
                            </td>
                            <td className="px-3 py-2 text-center font-extrabold text-emerald-700 font-en">
                              {d.maxScore}
                            </td>
                            <td className="px-3 py-2 text-center font-extrabold text-slate-900 font-en">
                              {d.avgScore}
                            </td>
                            <td className="px-3 py-2 text-center font-bold text-rose-600 font-en">
                              {d.minScore}
                            </td>
                            <td className="px-3 py-2 text-center font-semibold text-slate-700 font-en">
                              {d.avgCorrect}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="mt-6 flex items-center justify-center gap-2 py-8 text-xs font-bold text-slate-500 font-bn">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> মেধাতালিকা লোড হচ্ছে...
        </div>
      ) : items.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500 font-bn">
          {debouncedSearch
            ? 'এই অনুসন্ধানের সাথে মিলে এমন কোনো ফলাফল পাওয়া যায়নি।'
            : 'এখনো কোনো পরীক্ষার রেজাল্ট জমা হয়নি। পরীক্ষার্থীরা পরীক্ষা সাবমিট করলেই এখানে মেধাক্রম অনুযায়ী সম্মিলিত রেজাল্ট তৈরি হয়ে যাবে।'}
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse border border-slate-300 text-sm">
              <thead>
                <tr className="bg-emerald-900 text-xs text-white font-en">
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
                {items.map((r, idx) => {
                  const globalIdx = page * PAGE_SIZE + idx;
                  const remark = !debouncedSearch ? getRankBadge(globalIdx) : '';
                  return (
                    <tr
                      key={r.id || globalIdx}
                      className={
                        remark
                          ? 'bg-amber-100/70 font-semibold'
                          : idx % 2 === 1
                          ? 'bg-slate-50'
                          : 'bg-white'
                      }
                    >
                      <td className="border border-slate-300 px-3 py-2 text-center font-bold text-slate-800 font-en">
                        {globalIdx + 1}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 font-bold text-slate-900">
                        <div>{r.studentName}</div>
                        {r.studentMobile && (
                          <div className="text-[11px] font-medium text-slate-500 font-en">
                            {r.studentMobile}
                          </div>
                        )}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-xs text-slate-700">
                        {r.department || '—'}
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

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600 font-bn">
              <span>
                পৃষ্ঠা {page + 1} / {totalPages} (মোট {totalCount}টি ফলাফল)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> পূর্ববর্তী
                </button>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40"
                >
                  পরবর্তী <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
