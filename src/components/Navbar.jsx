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
  UserCheck,
  X,
} from 'lucide-react';
import { Logo } from './Logo';

const BASE_NAV_ITEMS = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'exam', label: 'মডেল টেস্ট (MCQ)', icon: ClipboardCheck },
  { id: 'courses', label: 'কোর্সসমূহ', icon: GraduationCap },
  { id: 'resources', label: 'স্টাডি নোটস', icon: BookOpen },
  { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { id: 'upload', label: 'প্রশ্ন আপলোড ও ফর্ম', icon: FileSpreadsheet, teacherOnly: true },
];

export function Navbar({
  activeTab,
  setActiveTab,
  enrolledCount,
  examCount,
  role,
  onOpenTeacherLogin,
  onLogoutTeacher,
  studentAccount,
  onOpenStudentLogin,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNavItems = BASE_NAV_ITEMS.filter(
    (item) => !item.teacherOnly || role === 'teacher'
  );

  const handleNav = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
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
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 font-bn">
                <UserCheck className="h-3.5 w-3.5" /> পরীক্ষক মোড
              </span>
              <button
                onClick={onLogoutTeacher}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700 font-bn"
                title="শিক্ষার্থী মোডে ফিরুন"
              >
                <LogOut className="h-3.5 w-3.5" /> লগআউট
              </button>
            </div>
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
