import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isPrimaryAdmin = role === 'teacher' && Boolean(currentAdmin?.isPrimary);
  const isTeacher = role === 'teacher';
  const badgeCode = isPrimaryAdmin ? 'AD' : isTeacher ? 'TR' : studentAccount ? 'ST' : '';
  const roleLabel = isPrimaryAdmin
    ? 'অ্যাডমিন প্যানেল'
    : isTeacher
      ? 'পরীক্ষক প্যানেল'
      : studentAccount
        ? 'শিক্ষার্থী প্যানেল'
        : 'অতিথি (লগইন নেই)';
  const displayName = isTeacher
    ? currentAdmin?.name || currentAdmin?.userId || 'Admin'
    : studentAccount?.studentName || 'লগইন করা নেই';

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
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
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

        {/* Right-Corner Circular Role Badge + Menu (Desktop & Mobile) */}
        <div className="flex items-center gap-2">
          <a
            href="./student-guide.html"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 lg:inline-flex font-bn whitespace-nowrap"
          >
            <span>নির্দেশনা</span>
          </a>

          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              title={`${roleLabel}: ${displayName}`}
              aria-label="অ্যাকাউন্ট ও প্যানেল মেনু"
              className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-xs transition hover:scale-105 font-en ${
                isPrimaryAdmin
                  ? 'border-amber-400 bg-emerald-900 text-amber-300'
                  : isTeacher
                    ? 'border-emerald-400 bg-teal-800 text-white'
                    : studentAccount
                      ? 'border-emerald-500 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-slate-100 text-slate-600 hover:border-emerald-400'
              }`}
            >
              {badgeCode || <User className="h-4 w-4" />}
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                  isTeacher || studentAccount ? 'bg-emerald-400' : 'bg-slate-400'
                }`}
              />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl z-50 font-bn">
                <div className="border-b border-slate-100 pb-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                        isPrimaryAdmin
                          ? 'bg-amber-100 text-amber-900'
                          : isTeacher
                            ? 'bg-teal-100 text-teal-900'
                            : studentAccount
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {roleLabel} {badgeCode ? `(${badgeCode})` : ''}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {TAB_LABELS[activeTab] || 'হোম পেজ'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-extrabold text-slate-900">
                    {displayName}
                  </div>
                  {studentAccount && !isTeacher && (
                    <div className="text-[11px] font-semibold text-slate-500 font-en">
                      {studentAccount.mobile || studentAccount.email}
                    </div>
                  )}
                </div>

                <div className="mt-2.5 space-y-1.5 text-xs font-bold">
                  {isTeacher ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          handleNav('upload');
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                        <span>অ্যাডমিন প্যানেল খুলুন</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogoutTeacher();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>লগআউট ({badgeCode})</span>
                      </button>
                    </>
                  ) : studentAccount ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          handleNav('dashboard');
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        <LayoutDashboard className="h-4 w-4 text-emerald-600" />
                        <span>শিক্ষার্থী ড্যাশবোর্ড</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogoutStudent();
                          onOpenStudentLogin();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-700 hover:bg-amber-50 hover:text-amber-900"
                      >
                        <ArrowLeftRight className="h-4 w-4 text-amber-600" />
                        <span>অ্যাকাউন্ট বদলান</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenTeacherLogin();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-700 hover:bg-slate-100"
                      >
                        <ShieldCheck className="h-4 w-4 text-emerald-700" />
                        <span>শিক্ষক / অ্যাডমিন লগইন</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogoutStudent();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>লগআউট</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenStudentLogin();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-left text-emerald-800 hover:bg-emerald-100"
                      >
                        <User className="h-4 w-4 text-emerald-600" />
                        <span>শিক্ষার্থী লগইন (ST)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenTeacherLogin();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-700 hover:bg-slate-100"
                      >
                        <ShieldCheck className="h-4 w-4 text-emerald-700" />
                        <span>শিক্ষক / অ্যাডমিন লগইন (AD/TR)</span>
                      </button>
                    </>
                  )}
                </div>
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
