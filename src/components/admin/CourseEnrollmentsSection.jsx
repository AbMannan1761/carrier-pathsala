import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react';
import {
  adminClearCourseEnrollments,
  adminGetCourseEnrollments,
} from '../../services/platformApi';

const PAGE_SIZE = 25;

export function CourseEnrollmentsSection({ refreshKey = 0 }) {
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminGetCourseEnrollments({
        search: debouncedSearch,
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      });
      setItems(res.items);
      setTotalCount(res.totalCount);
    } catch {
      // Keep UI responsive
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    loadPage();
  }, [loadPage, refreshKey]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const allRows = [];
      let offset = 0;
      const chunk = 500;
      while (true) {
        const res = await adminGetCourseEnrollments({
          search: debouncedSearch,
          limit: chunk,
          offset,
        });
        allRows.push(...res.items);
        if (allRows.length >= res.totalCount || res.items.length < chunk) break;
        offset += chunk;
      }

      const headers = [
        'SL',
        'Name',
        'Mobile',
        'Email',
        'bKash TrxID',
        'Payment Number',
        'Course',
        'Date',
      ];
      const rows = allRows.map((r, i) => [
        i + 1,
        `"${(r.studentName || '').replace(/"/g, '""')}"`,
        `"${(r.mobile || '').replace(/"/g, '""')}"`,
        `"${(r.email || '').replace(/"/g, '""')}"`,
        `"${(r.trxId || '').replace(/"/g, '""')}"`,
        `"${(r.paymentNumber || '').replace(/"/g, '""')}"`,
        `"${(r.courseTitle || '').replace(/"/g, '""')}"`,
        `"${(r.date || '').replace(/"/g, '""')}"`,
      ]);
      const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'career-pathshala-bkash-enrollments.csv';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('আপনি কি নিশ্চিত যে সকল বিকাশ কোর্স রেজিস্ট্রেশন তালিকা মুছে ফেলতে চান?')) {
      return;
    }
    await adminClearCourseEnrollments();
    setPage(0);
    loadPage();
  };

  return (
    <section className="rounded-3xl border border-rose-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 font-en">
            <CreditCard className="h-3.5 w-3.5" /> bKash Course Enrollments ({totalCount})
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
            কোর্স ও বিকাশ পেমেন্ট রেজিস্ট্রেশন তালিকা (LGED / HED)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, মোবাইল, ইমেইল বা TrxID..."
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-medium focus:border-emerald-600 focus:outline-none font-bn"
            />
          </div>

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
                <span>বিকাশ তালিকা CSV</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
              >
                <Trash2 className="h-3.5 w-3.5" /> তালিকা মুছুন
              </button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div className="mt-6 flex items-center justify-center gap-2 py-8 text-xs font-bold text-slate-500 font-bn">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> তালিকা লোড হচ্ছে...
        </div>
      ) : items.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500 font-bn">
          {debouncedSearch
            ? 'এই অনুসন্ধানের সাথে মিলে এমন কোনো বিকাশ রেজিস্ট্রেশন পাওয়া যায়নি।'
            : 'এখনো কোনো শিক্ষার্থী LGED/HED বিকাশ ফর্ম পূরণ করেনি। ফর্ম পূরণ করলেই এখানে নাম, ফোন, ইমেইল, TrxID ও পেমেন্ট নম্বর জমা হবে।'}
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                  <th className="w-14 py-3 pr-3 text-center">ক্রমিক</th>
                  <th className="py-3 pr-4">নাম</th>
                  <th className="py-3 pr-4">ফোন নম্বর</th>
                  <th className="py-3 pr-4">ইমেইল</th>
                  <th className="py-3 pr-4">বিকাশ TrxID</th>
                  <th className="py-3 pr-4">পেমেন্ট নম্বর</th>
                  <th className="py-3">সময়</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bn">
                {items.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-3 text-center text-xs font-extrabold text-slate-500 font-en">
                      {page * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="py-3 pr-4 font-bold text-slate-900">{row.studentName}</td>
                    <td className="py-3 pr-4 font-bold text-emerald-700 font-en">{row.mobile}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600 font-en">{row.email}</td>
                    <td className="py-3 pr-4 font-extrabold text-rose-700 font-en">{row.trxId}</td>
                    <td className="py-3 pr-4 font-bold text-slate-800 font-en">
                      {row.paymentNumber}
                    </td>
                    <td className="py-3 text-xs text-slate-500">{row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600 font-bn">
              <span>
                পৃষ্ঠা {page + 1} / {totalPages} (মোট {totalCount} জন)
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
