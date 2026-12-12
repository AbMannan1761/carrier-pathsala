import React, { useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { Logo } from './Logo';

const BASE_NAV_ITEMS = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'exam', label: 'মডেল টেস্ট (MCQ)', icon: ClipboardCheck },
  { id: 'lged-written', label: 'LGED লিখিত', icon: FileSpreadsheet },
  { id: 'courses', label: 'কোর্সসমূহ', icon: GraduationCap },
  { id: 'resources', label: 'স্টাডি নোটস', icon: BookOpen },
  { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { id: 'upload', label: 'অ্যাডমিন', icon: FileSpreadsheet, teacherOnly: true },
];

export function Navbar({
  activeTab,
  setActiveTab,
  enrolledCount,
  examCount,
  role,
  currentAdmin,
  onOpenTeacherLogin,
  onLogoutTeacher,
  studentAccount,
  onLogoutStudent,
  onOpenStudentLogin,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const TAB_LABELS = {
    home: 'হোম পেজ',
    exam: 'মডেল টেস্ট (MCQ)',
    'lged-written': 'LGED লিখিত ফর্ম',
    'written-portal': 'লিখিত পরীক্ষা পোর্টাল',
    courses: 'কোর্সসমূহ',
    resources: 'স্টাডি নোটস',
    dashboard: 'শিক্ষার্থী ড্যাশবোর্ড',
    upload: 'অ্যাডমিন কন্ট্রোল প্যানেল',
  };

  const visibleNavItems = BASE_NAV_ITEMS.filter(
    (item) => !item.teacherOnly || role === 'teacher'
  );

  const handleNav = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Fixed Active Panel & Logged-In Identity Strip */}
      <div
        className={`border-b px-4 py-1.5 text-[11px] font-bold sm:px-6 lg:px-8 font-bn ${
          role === 'teacher'
            ? 'border-emerald-800 bg-emerald-900 text-white'
            : studentAccount
              ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
              : 'border-slate-200 bg-slate-100 text-slate-700'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {role === 'teacher' ? (
              <>
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                  <ShieldCheck className="h-3 w-3" />
                  {currentAdmin?.isPrimary ? 'অ্যাডমিন প্যানেল' : 'পরীক্ষক প্যানেল'}
                </span>
                <span>
                  লগইন: <strong>{currentAdmin?.name || currentAdmin?.userId || 'Admin'}</strong>
                </span>
              </>
            ) : studentAccount ? (
              <>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  <User className="h-3 w-3" />
                  শিক্ষার্থী প্যানেল
                </span>
                <span>
                  লগইন:{' '}
                  <strong className="text-emerald-900">{studentAccount.studentName}</strong>
                  <span className="ml-1 text-emerald-700 font-en">
                    ({studentAccount.mobile || studentAccount.email})
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-700 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  ভিজিটর মোড
                </span>
                <span>কোনো অ্যাকাউন্ট লগইন করা নেই</span>
              </>
            )}
            <span className="hidden opacity-60 sm:inline">•</span>
            <span className="hidden opacity-90 sm:inline">
              বর্তমান অবস্থান: <strong>{TAB_LABELS[activeTab] || 'হোম পেজ'}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {role === 'teacher' ? (
              <button
                type="button"
                onClick={onLogoutTeacher}
                className="cursor-pointer rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-rose-600"
              >
                অ্যাডমিন লগআউট
              </button>
            ) : studentAccount ? (
              <button
                type="button"
                onClick={onLogoutStudent}
                className="cursor-pointer rounded-md border border-rose-200 bg-white px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-50"
              >
                লগআউট / অ্যাকাউন্ট বদলান
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenStudentLogin}
                className="cursor-pointer rounded-md bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-700"
              >
                শিক্ষার্থী লগইন করুন
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button
          onClick={() => handleNav('home')}
          className="cursor-pointer text-left focus:outline-none"
          aria-label="Career Pathshala Home"
        >
          <Logo size={38} />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs lg:text-sm font-semibold transition-all font-bn ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{item.label}</span>
                {item.id === 'courses' && enrolledCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {enrolledCount}
                  </span>
                )}
                {item.id === 'dashboard' && examCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {examCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Role Switcher / Teacher Login */}
        <div className="hidden items-center gap-2 lg:flex">
          <a
            href="./student-guide.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 font-bn whitespace-nowrap"
          >
            <span>নির্দেশনা</span>
          </a>
          {role === 'teacher' ? (
            <button
              onClick={onLogoutTeacher}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 font-bn whitespace-nowrap"
              title="লগআউট"
            >
              <LogOut className="h-3.5 w-3.5" /> লগআউট
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={studentAccount ? () => handleNav('dashboard') : onOpenStudentLogin}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50 font-bn whitespace-nowrap"
              >
                <User className="h-3.5 w-3.5 text-emerald-600" />
                <span>{studentAccount ? studentAccount.studentName : 'শিক্ষার্থী লগইন'}</span>
              </button>
              <button
                onClick={onOpenTeacherLogin}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 font-bn whitespace-nowrap"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>শিক্ষক লগইন</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="shrink-0 cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold font-bn ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="border-t border-slate-100 pt-2 space-y-2">
            <a
              href="./student-guide.html"
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-800 font-bn"
            >
              পরীক্ষার্থীদের নির্দেশনা ↗
            </a>
            {role === 'teacher' ? (
              <button
                onClick={() => {
                  onLogoutTeacher();
                  setMobileOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-50 py-2.5 text-xs font-bold text-rose-700 font-bn"
              >
                <LogOut className="h-4 w-4" /> পরীক্ষক লগআউট (শিক্ষার্থী মোড)
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    if (studentAccount) handleNav('dashboard');
                    else onOpenStudentLogin();
                    setMobileOpen(false);
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white font-bn"
                >
                  <User className="h-4 w-4" />
                  <span>{studentAccount ? studentAccount.studentName : 'শিক্ষার্থী লগইন'}</span>
                </button>
                <button
                  onClick={() => {
                    onOpenTeacherLogin();
                    setMobileOpen(false);
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 font-bn"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> শিক্ষক লগইন
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
