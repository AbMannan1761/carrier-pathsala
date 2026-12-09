import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  adminClearRegistrations,
  adminGetRegistrations,
  adminResetStudentPassword,
} from '../../services/platformApi';

const PAGE_SIZE = 25;

export function RegistrationsTableSection({ refreshKey = 0 }) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [deptSummary, setDeptSummary] = useState([]);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetTargetName, setResetTargetName] = useState('');
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const openResetModal = (reg = null) => {
    setResetTargetName(reg?.studentName || '');
    setResetIdentifier(reg?.mobile || reg?.email || '');
    setResetNewPassword('');
    setShowResetPassword(false);
    setResetError('');
    setResetSuccess('');
    setResetModalOpen(true);
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');
    if (!resetIdentifier.trim()) {
      setResetError('শিক্ষার্থীর মোবাইল নম্বর বা জিমেইল লিখুন।');
      return;
    }
    if (resetNewPassword.trim().length < 4) {
      setResetError('নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
      return;
    }
    setResetLoading(true);
    try {
      const res = await adminResetStudentPassword({
        identifier: resetIdentifier.trim(),
        newPassword: resetNewPassword.trim(),
      });
      setResetSuccess(
        `✓ ${res?.studentName || 'শিক্ষার্থীর'} (${res?.mobile || resetIdentifier}) পাসওয়ার্ড সফলভাবে রিসেট করা হয়েছে!`
      );
      setResetNewPassword('');
    } catch (err) {
      setResetError(err?.message || 'পাসওয়ার্ড রিসেট করা যায়নি।');
    } finally {
      setResetLoading(false);
    }
  };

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
      const res = await adminGetRegistrations({
        search: debouncedSearch,
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      });
      setItems(res.items);
      setTotalCount(res.totalCount);
    } catch {
      // Ignore transient errors
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    loadPage();
  }, [loadPage, refreshKey]);

  const loadDepartmentSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const allRows = [];
      let offset = 0;
      const chunk = 500;
      while (true) {
        const res = await adminGetRegistrations({
          search: debouncedSearch,
          limit: chunk,
          offset,
        });
        allRows.push(...res.items);
        if (allRows.length >= res.totalCount || res.items.length < chunk) break;
        offset += chunk;
      }
      const counts = new Map();
      allRows.forEach((r) => {
        const dept = (r.department || r.district || '').trim() || 'অনির্ধারিত';
        counts.set(dept, (counts.get(dept) || 0) + 1);
      });
      const total = allRows.length || 1;
      const list = Array.from(counts.entries())
        .map(([department, count]) => ({
          department,
          count,
          pct: Math.round((count / total) * 100),
        }))
        .sort((a, b) => b.count - a.count);
      setDeptSummary(list);
    } catch {
      // Ignore transient errors
    } finally {
      setSummaryLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    if (showSummary) {
      loadDepartmentSummary();
    }
  }, [showSummary, loadDepartmentSummary, refreshKey]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const allRows = [];
      let offset = 0;
      const chunk = 500;
      while (true) {
        const res = await adminGetRegistrations({
          search: debouncedSearch,
          limit: chunk,
          offset,
        });
        allRows.push(...res.items);
        if (allRows.length >= res.totalCount || res.items.length < chunk) break;
        offset += chunk;
      }

      const headers = ['SL', 'Name', 'Mobile', 'Department', 'Email', 'Exam', 'Date'];
      const rows = allRows.map((r, i) => [
        i + 1,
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
    } finally {
      setExporting(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('আপনি কি নিশ্চিত যে সকল নিবন্ধিত পরীক্ষার্থীর তালিকা মুছে ফেলতে চান?')) {
      return;
    }
    await adminClearRegistrations();
    setPage(0);
    loadPage();
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 font-en">
            <Users className="h-3.5 w-3.5" /> Examinee Registrations ({totalCount})
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
            নিবন্ধিত পরীক্ষার্থীদের তালিকা (ফর্ম পূরণকৃত তথ্য)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, মোবাইল বা ডিপার্টমেন্ট..."
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-medium focus:border-emerald-600 focus:outline-none font-bn"
            />
          </div>

          <button
            type="button"
            onClick={() => openResetModal(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 font-bn"
          >
            <KeyRound className="h-3.5 w-3.5 text-amber-700" />
            <span>শিক্ষার্থীর পাসওয়ার্ড রিসেট</span>
          </button>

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
                <span>পরীক্ষার্থীদের তথ্য CSV</span>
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

      {totalCount > 0 && (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-800 font-bn">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <BarChart3 className="h-4 w-4" />
              </span>
              <span>
                মোট নিবন্ধিত পরীক্ষার্থী:{' '}
                <span className="text-sm font-extrabold text-emerald-700 font-en">
                  {totalCount}
                </span>{' '}
                জন
              </span>
              {deptSummary.length > 0 && (
                <span className="text-slate-500">
                  • ডিপার্টমেন্ট সংখ্যা: <strong className="text-slate-800">{deptSummary.length}টি</strong>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowSummary((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-xs transition hover:bg-emerald-100 font-bn"
            >
              <BarChart3 className="h-3.5 w-3.5 text-emerald-600" />
              <span>{showSummary ? 'সামারি গুটিয়ে নিন' : 'বিস্তারিত সামারি দেখুন'}</span>
              {showSummary ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {showSummary && (
            <div className="mt-3 border-t border-emerald-200/80 pt-3">
              {summaryLoading ? (
                <div className="flex items-center gap-2 py-2 text-xs font-bold text-emerald-800 font-bn">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> ডিপার্টমেন্টভিত্তিক হিসাব তৈরি হচ্ছে...
                </div>
              ) : deptSummary.length === 0 ? (
                <div className="text-xs text-slate-500 font-bn">কোনো ডিপার্টমেন্ট তথ্য পাওয়া যায়নি।</div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {deptSummary.map((d) => (
                    <div
                      key={d.department}
                      className="rounded-xl border border-emerald-200/80 bg-white px-3 py-2.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-slate-800 font-bn">
                          {d.department}
                        </span>
                        <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 font-en">
                          {d.count} ({d.pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{ width: `${Math.max(4, d.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="mt-6 flex items-center justify-center gap-2 py-8 text-xs font-bold text-slate-500 font-bn">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> তালিকা লোড হচ্ছে...
        </div>
      ) : items.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500 font-bn">
          {debouncedSearch
            ? 'এই অনুসন্ধানের সাথে মিলে এমন কোনো পরীক্ষার্থী পাওয়া যায়নি।'
            : 'এখনো কোনো পরীক্ষার্থী ফর্ম পূরণ করেনি। পরীক্ষার্থীরা নিবন্ধন করলেই তাদের তথ্য এখানে জমা হবে।'}
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                  <th className="w-14 py-3 pr-3 text-center">ক্রমিক</th>
                  <th className="py-3 pr-4">পরীক্ষার্থীর নাম</th>
                  <th className="py-3 pr-4">মোবাইল নম্বর</th>
                  <th className="py-3 pr-4">ডিপার্টমেন্ট</th>
                  <th className="py-3 pr-4">ইমেইল</th>
                  <th className="py-3 pr-4">পরীক্ষা</th>
                  <th className="py-3 pr-4">সময়</th>
                  <th className="py-3 text-right">পাসওয়ার্ড</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bn">
                {items.map((reg, idx) => (
                  <tr key={reg.id}>
                    <td className="py-3 pr-3 text-center text-xs font-extrabold text-slate-500 font-en">
                      {page * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="py-3 pr-4 font-bold text-slate-900">{reg.studentName}</td>
                    <td className="py-3 pr-4 font-bold text-emerald-700 font-en">{reg.mobile}</td>
                    <td className="py-3 pr-4 font-semibold text-indigo-700">
                      {reg.department || reg.district || '—'}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 font-en">{reg.email || '—'}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{reg.examTitle}</td>
                    <td className="py-3 pr-4 text-xs text-slate-500">{reg.date}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openResetModal(reg)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100 font-bn"
                      >
                        <KeyRound className="h-3 w-3" /> রিসেট
                      </button>
                    </td>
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
      {resetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setResetModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 font-bn">
                  শিক্ষার্থীর পাসওয়ার্ড রিসেট করুন
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 font-bn">
                  {resetTargetName
                    ? `${resetTargetName}-এর জন্য নতুন অস্থায়ী পাসওয়ার্ড সেট করুন।`
                    : 'মোবাইল নম্বর বা জিমেইল দিয়ে যেকোনো শিক্ষার্থীর পাসওয়ার্ড রিসেট করুন।'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  শিক্ষার্থীর মোবাইল নম্বর বা জিমেইল *
                </label>
                <input
                  type="text"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="017XXXXXXXX বা example@gmail.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  নতুন পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর) *
                </label>
                <div className="relative mt-1">
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder="যেমন: 123456"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-3.5 pr-10 text-sm font-bold focus:border-emerald-600 focus:outline-none font-en"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-3 flex cursor-pointer items-center text-slate-400 hover:text-emerald-700"
                    title={showResetPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  >
                    {showResetPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {resetError && (
                <div className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 font-bn">
                  {resetError}
                </div>
              )}

              {resetSuccess && (
                <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 font-bn">
                  {resetSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={resetLoading}
                className="w-full cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 font-bn"
              >
                {resetLoading ? 'রিসেট হচ্ছে...' : 'পাসওয়ার্ড সেট করুন ✓'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
