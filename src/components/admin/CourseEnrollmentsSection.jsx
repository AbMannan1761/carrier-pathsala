import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  Eye,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  adminClearCourseEnrollments,
  adminDeleteCourseEnrollment,
  adminGetCourseEnrollments,
  adminVerifyCourseEnrollment,
  submitCourseEnrollment,
} from '../../services/platformApi';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import { buildHashUrl, copyTextToClipboard } from '../../utils/router';
import { validateBDMobile, validateEmail, validateStudentName } from '../../utils/validation';
import { WrittenExamPortalView } from '../WrittenExamPortalView';

const PAGE_SIZE = 25;

export function CourseEnrollmentsSection({ refreshKey = 0 }) {
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [verifyingId, setVerifyingId] = useState(null);
  const [emailingId, setEmailingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [previewStudent, setPreviewStudent] = useState(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualMobile, setManualMobile] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualTrxId, setManualTrxId] = useState('');
  const [manualPaymentNumber, setManualPaymentNumber] = useState('');
  const [manualAutoVerify, setManualAutoVerify] = useState(true);
  const [manualSaving, setManualSaving] = useState(false);
  const [manualError, setManualError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadPage = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const res = await adminGetCourseEnrollments({
          search: debouncedSearch,
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
        });
        setItems(res.items);
        setTotalCount(res.totalCount);
      } catch (err) {
        if (!silent) {
          setActionError(err?.message || 'তালিকা লোড করা যায়নি।');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [debouncedSearch, page]
  );

  useEffect(() => {
    loadPage();
  }, [loadPage, refreshKey]);

  // Auto-refresh every 25 seconds & when tab regains focus for real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      loadPage({ silent: true });
    }, 25_000);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        loadPage({ silent: true });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [loadPage]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const getPortalUrl = (token) => {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}${buildHashUrl('written-portal', token)}`;
  };

  const handleSendPortalEmail = async (row, { autoTriggered = false } = {}) => {
    if (!row?.portalToken) return;
    const portalUrl = getPortalUrl(row.portalToken);
    setEmailingId(row.id);

    if (isSupabaseConfigured && supabase && row.email) {
      try {
        const { data, error } = await supabase.functions.invoke('send-portal-email', {
          body: {
            to: row.email,
            studentName: row.studentName,
            trxId: row.trxId,
            portalUrl,
          },
        });
        if (!error && data?.sent) {
          setEmailingId(null);
          setActionSuccess(
            `✓ ${row.studentName}-এর ইমেইলে (${row.email}) carrierpathsala@gmail.com থেকে পোর্টাল লিংক পাঠানো হয়েছে!`
          );
          return true;
        }
      } catch {
        // Fall back to mailto below if Edge Function is not deployed yet
      }
    }

    setEmailingId(null);
    const subject = encodeURIComponent('Career Pathshala — আপনার লিখিত পরীক্ষা পোর্টাল সক্রিয় হয়েছে ✓');
    const body = encodeURIComponent(
      `আসসালামু আলাইকুম ${row.studentName},\n\n` +
        `আপনার LGED / HED লিখিত অনলাইন মডেল পরীক্ষার রেজিস্ট্রেশন ও বিকাশ পেমেন্ট (TrxID: ${row.trxId}) সফলভাবে ভেরিফাই করা হয়েছে।\n\n` +
        `আপনার ব্যক্তিগত লিখিত পরীক্ষা পোর্টাল (Exam Center) লিংক:\n${portalUrl}\n\n` +
        `নির্ধারিত তারিখে সন্ধ্যা ৭:০০ টা – রাত ১২:০০ টার মধ্যে এই পোর্টালে প্রবেশ করে প্রশ্নপত্র (PDF) দেখে উত্তরপত্র (PDF) আপলোড করতে পারবেন।\n\n` +
        `শুভেচ্ছান্তে,\nCareer Pathshala (ক্যারিয়ার পাঠশালা)`
    );
    window.location.href = `mailto:${encodeURIComponent(row.email || '')}?subject=${subject}&body=${body}`;
    if (!autoTriggered) {
      setActionSuccess(`ইমেইল অ্যাপে ${row.email}-এর জন্য পোর্টাল লিংক মেইল প্রস্তুত করা হয়েছে।`);
    }
    return false;
  };

  const handleVerify = async (row) => {
    setVerifyingId(row.id);
    setActionError('');
    setActionSuccess('');
    try {
      const updated = await adminVerifyCourseEnrollment(row.id);
      const nextRow = updated ? { ...row, ...updated, status: 'verified' } : { ...row, status: 'verified' };
      setItems((prev) => prev.map((it) => (it.id === row.id ? nextRow : it)));
      const autoSent = await handleSendPortalEmail(nextRow, { autoTriggered: true });
      if (!autoSent) {
        setActionSuccess(
          `✓ "${row.studentName}" ভেরিফাইড হয়েছে! স্বয়ংক্রিয় ব্যাকগ্রাউন্ড মেইল চালু করতে send-portal-email Edge Function ডিপ্লয় করুন (অথবা ওপেন হওয়া ইমেইল অ্যাপ থেকে পাঠিয়ে দিন)।`
        );
      }
    } catch (err) {
      setActionError(err?.message || 'ভেরিফাই করা যায়নি। অনুগ্রহ করে Supabase SQL Editor-এ নতুন schema রান করুন।');
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDeleteRow = async (row) => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে "${row.studentName}"-এর রেজিস্ট্রেশনটি ডিলিট করতে চান?`)) {
      return;
    }
    setDeletingId(row.id);
    setActionError('');
    setActionSuccess('');
    try {
      await adminDeleteCourseEnrollment(row.id);
      setActionSuccess(`"${row.studentName}"-এর রেজিস্ট্রেশন মুছে ফেলা হয়েছে।`);
      loadPage();
    } catch (err) {
      setActionError(err?.message || 'ডিলিট করা যায়নি।');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyPortal = async (row) => {
    if (!row?.portalToken) return;
    try {
      await copyTextToClipboard(getPortalUrl(row.portalToken));
      setCopiedId(row.id);
      setTimeout(() => setCopiedId((prev) => (prev === row.id ? null : prev)), 2000);
    } catch {
      // Ignore
    }
  };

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
        'Status',
        'Portal Link',
        'Date',
      ];
      const rows = allRows.map((r, i) => [
        i + 1,
        `"${(r.studentName || '').replace(/"/g, '""')}"`,
        `"${(r.mobile || '').replace(/"/g, '""')}"`,
        `"${(r.email || '').replace(/"/g, '""')}"`,
        `"${(r.trxId || '').replace(/"/g, '""')}"`,
        `"${(r.paymentNumber || '').replace(/"/g, '""')}"`,
        r.status === 'verified' ? 'Verified' : 'Pending',
        r.portalToken ? getPortalUrl(r.portalToken) : '',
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

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setManualError('');
    setActionError('');
    setActionSuccess('');

    const nameCheck = validateStudentName(manualName);
    if (!nameCheck.valid) {
      setManualError(nameCheck.message);
      return;
    }
    const mobCheck = validateBDMobile(manualMobile);
    if (!mobCheck.valid) {
      setManualError(mobCheck.message);
      return;
    }
    const emailCheck = validateEmail(manualEmail);
    if (!emailCheck.valid) {
      setManualError(emailCheck.message);
      return;
    }
    if (manualTrxId.trim().length < 5) {
      setManualError('সঠিক বিকাশ ট্রানজ্যাকশন আইডি (TrxID) লিখুন।');
      return;
    }
    const payCheck = validateBDMobile(manualPaymentNumber);
    if (!payCheck.valid) {
      setManualError('যে বিকাশ নম্বর থেকে পেমেন্ট করা হয়েছে, সেই ১১ সংখ্যার নম্বরটি লিখুন।');
      return;
    }

    setManualSaving(true);
    try {
      const saved = await submitCourseEnrollment({
        courseId: 'lged-hed-written',
        courseTitle: 'LGED / HED লিখিত অনলাইন মডেল পরীক্ষা (৮টি পরীক্ষা • ১০০ টাকা)',
        studentName: nameCheck.value,
        mobile: mobCheck.value,
        email: emailCheck.value,
        trxId: manualTrxId.trim().toUpperCase(),
        paymentNumber: payCheck.value,
      });

      if (manualAutoVerify && saved?.id) {
        const updated = await adminVerifyCourseEnrollment(saved.id);
        const verifiedRow = updated ? { ...saved, ...updated, status: 'verified' } : { ...saved, status: 'verified' };
        const autoSent = await handleSendPortalEmail(verifiedRow, { autoTriggered: true });
        if (!autoSent) {
          setActionSuccess(
            `✓ "${nameCheck.value}" (TrxID: ${manualTrxId.trim().toUpperCase()}) ম্যানুয়ালি যুক্ত ও ভেরিফাইড হয়েছে!`
          );
        }
      } else {
        setActionSuccess(
          `✓ "${nameCheck.value}" (TrxID: ${manualTrxId.trim().toUpperCase()}) ম্যানুয়ালি তালিকায় যুক্ত হয়েছে।`
        );
      }

      setManualName('');
      setManualMobile('');
      setManualEmail('');
      setManualTrxId('');
      setManualPaymentNumber('');
      setShowManualForm(false);
      setPage(0);
      await loadPage();
    } catch (err) {
      setManualError(err?.message || 'ম্যানুয়ালি যুক্ত করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setManualSaving(false);
    }
  };

  return (
    <section className="rounded-3xl border border-rose-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 font-en">
            <CreditCard className="h-3.5 w-3.5" /> bKash Course Enrollments ({totalCount})
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 font-bn">
            কোর্স ও বিকাশ পেমেন্ট রেজিস্ট্রেশন তালিকা (ভেরিফিকেশন ও পোর্টাল লিংক)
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

          <button
            type="button"
            onClick={() => {
              setShowManualForm((prev) => !prev);
              setManualError('');
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 font-bn"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{showManualForm ? 'ফর্ম বন্ধ করুন' : 'ম্যানুয়ালি যোগ করুন'}</span>
          </button>

          <button
            type="button"
            onClick={() => loadPage()}
            disabled={loading}
            title="নতুন রেজিস্ট্রেশন দেখতে রিফ্রেশ করুন"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60 font-bn"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
            <span>রিফ্রেশ</span>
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
                <span>বিকাশ তালিকা CSV</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 font-bn"
              >
                <Trash2 className="h-3.5 w-3.5" /> সব মুছুন
              </button>
            </>
          )}
        </div>
      </div>

      {showManualForm && (
        <form
          onSubmit={handleManualSubmit}
          className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-emerald-950 font-bn">
                অ্যাডমিন ম্যানুয়াল পেমেন্ট ও শিক্ষার্থী এন্ট্রি
              </h3>
              <p className="text-xs text-slate-600 font-bn">
                কোনো শিক্ষার্থী ফর্ম পূরণ করতে না পারলে আপনি নিজেই এখান থেকে তার তথ্য ও বিকাশ TrxID যুক্ত করতে পারবেন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowManualForm(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-700"
              title="বন্ধ করুন"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 font-bn">
                শিক্ষার্থীর নাম *
              </label>
              <input
                type="text"
                required
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="যেমন: Haseeb Khan"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 font-bn">
                মোবাইল নম্বর *
              </label>
              <input
                type="tel"
                required
                value={manualMobile}
                onChange={(e) => setManualMobile(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 font-bn">
                ইমেইল / জিমেইল *
              </label>
              <input
                type="email"
                required
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
                placeholder="student@gmail.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 font-bn">
                বিকাশ TrxID *
              </label>
              <input
                type="text"
                required
                value={manualTrxId}
                onChange={(e) => setManualTrxId(e.target.value.toUpperCase())}
                placeholder="DLD4RBL2LM"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold uppercase text-slate-900 focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <label className="block text-xs font-bold text-slate-700 font-bn">
                  পেমেন্ট নম্বর *
                </label>
                {manualMobile.trim() && (
                  <button
                    type="button"
                    onClick={() => setManualPaymentNumber(manualMobile.trim())}
                    className="cursor-pointer text-[11px] font-bold text-emerald-700 hover:underline font-bn"
                  >
                    একই নম্বর
                  </button>
                )}
              </div>
              <input
                type="tel"
                required
                value={manualPaymentNumber}
                onChange={(e) => setManualPaymentNumber(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>
          </div>

          {manualError && (
            <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 font-bn">
              {manualError}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700 font-bn">
              <input
                type="checkbox"
                checked={manualAutoVerify}
                onChange={(e) => setManualAutoVerify(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>সাথে সাথে ভেরিফাই করে ইমেইলে পোর্টাল লিংক পাঠান</span>
            </label>

            <button
              type="submit"
              disabled={manualSaving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 font-bn"
            >
              {manualSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              <span>{manualSaving ? 'সেভ হচ্ছে...' : 'তালিকায় যোগ করুন'}</span>
            </button>
          </div>
        </form>
      )}

      {actionError && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 font-bn">
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 font-bn">
          {actionSuccess}
        </div>
      )}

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
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 font-bn">
                  <th className="w-12 py-3 pr-2 text-center">ক্রমিক</th>
                  <th className="py-3 pr-3">নাম</th>
                  <th className="py-3 pr-3">ফোন ও ইমেইল</th>
                  <th className="py-3 pr-3">বিকাশ TrxID ও নম্বর</th>
                  <th className="py-3 pr-3">স্ট্যাটাস</th>
                  <th className="py-3 pr-3">সময়</th>
                  <th className="py-3 text-right">ভেরিফাই / ডিলিট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bn">
                {items.map((row, idx) => {
                  const isVerified = row.status === 'verified';
                  return (
                    <tr key={row.id}>
                      <td className="py-3 pr-2 text-center text-xs font-extrabold text-slate-500 font-en">
                        {page * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="py-3 pr-3 font-bold text-slate-900">{row.studentName}</td>
                      <td className="py-3 pr-3">
                        <div className="text-xs font-bold text-emerald-700 font-en">
                          {row.mobile}
                        </div>
                        <div className="text-[11px] text-slate-500 font-en">{row.email}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="text-xs font-extrabold text-rose-700 font-en">
                          {row.trxId}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-600 font-en">
                          {row.paymentNumber}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-500">{row.date}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewStudent(row)}
                            title="স্টুডেন্ট প্যানেল কেমন দেখাচ্ছে তা দেখুন"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100"
                          >
                            <Eye className="h-3 w-3" />
                            <span>স্টুডেন্ট প্যানেল</span>
                          </button>
                          {!isVerified ? (
                            <button
                              type="button"
                              disabled={verifyingId === row.id}
                              onClick={() => handleVerify(row)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                              {verifyingId === row.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Check className="h-3 w-3" />
                              )}
                              <span>ভেরিফাই</span>
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={emailingId === row.id}
                                onClick={() => handleSendPortalEmail(row)}
                                title="carrierpathsala@gmail.com থেকে পোর্টাল লিংক পাঠান"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                              >
                                {emailingId === row.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Mail className="h-3 w-3" />
                                )}
                                <span>{emailingId === row.id ? 'পাঠাচ্ছে...' : 'ইমেইল'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyPortal(row)}
                                title="পোর্টাল লিংক কপি করুন"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                              >
                                {copiedId === row.id ? (
                                  <Check className="h-3 w-3 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                <span>{copiedId === row.id ? 'কপি' : 'লিংক'}</span>
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            disabled={deletingId === row.id}
                            onClick={() => handleDeleteRow(row)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                          >
                            {deletingId === row.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                            <span>ডিলিট</span>
                          </button>
                        </div>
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
      {previewStudent && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/70 p-3 backdrop-blur-xs sm:p-6"
          onClick={() => setPreviewStudent(null)}
        >
          <div
            className="relative my-4 w-full max-w-6xl rounded-3xl bg-slate-50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-3xl border-b border-slate-200 bg-white px-5 py-3.5">
              <div className="text-sm font-extrabold text-slate-900 font-bn">
                স্টুডেন্ট প্যানেল প্রিভিউ: {previewStudent.studentName}
              </div>
              <button
                type="button"
                onClick={() => setPreviewStudent(null)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 font-bn"
              >
                <X className="h-4 w-4" /> বন্ধ করুন
              </button>
            </div>
            <WrittenExamPortalView
              portalToken={previewStudent.portalToken || ''}
              previewEnrollment={previewStudent}
              isAdminPreview={true}
            />
          </div>
        </div>
      )}
    </section>
  );
}
