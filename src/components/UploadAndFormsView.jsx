import React, { useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Eye,
  FileSpreadsheet,
  FileText,
  Link2,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { CourseEnrollmentsSection } from './admin/CourseEnrollmentsSection';
import { ExamQuestionPreviewSection } from './admin/ExamQuestionPreviewSection';
import { GoogleFormsSection } from './admin/GoogleFormsSection';
import { MeritListSection } from './admin/MeritListSection';
import { QuestionUploaderSection } from './admin/QuestionUploaderSection';
import { RegistrationsTableSection } from './admin/RegistrationsTableSection';
import { ResultControlAndTeachersSection } from './admin/ResultControlAndTeachersSection';
import { TeacherGuideSection } from './admin/TeacherGuideSection';
import { WrittenExamsAdminSection } from './admin/WrittenExamsAdminSection';

const ADMIN_MODULES = [
  {
    id: 'result-control',
    title: 'রেজাল্ট পাবলিশ ও শিক্ষক নিয়ন্ত্রণ',
    subtitle: 'ফলাফল প্রকাশ ও টিচার/অ্যাডমিন পিন ব্যবস্থাপনা',
    icon: ShieldCheck,
    accent: 'emerald',
  },
  {
    id: 'question-uploader',
    title: 'নতুন প্রশ্নপত্র আপলোড (MCQ)',
    subtitle: 'Word/Text থেকে নতুন MCQ মডেল টেস্ট তৈরি',
    icon: Upload,
    accent: 'teal',
  },
  {
    id: 'question-preview',
    title: 'প্রশ্নপত্র ও উত্তর প্রিভিউ',
    subtitle: 'সকল পরীক্ষার প্রশ্ন ও সঠিক উত্তর যাচাই',
    icon: Eye,
    accent: 'cyan',
  },
  {
    id: 'google-forms',
    title: 'গুগল ফর্ম ও লিংক এমবেড পোর্টাল',
    subtitle: 'লিখিত পরীক্ষা ও এক্সটার্নাল ফর্ম যুক্ত করুন',
    icon: Link2,
    accent: 'indigo',
  },
  {
    id: 'registrations',
    title: 'নিবন্ধিত পরীক্ষার্থীদের তালিকা',
    subtitle: 'সকল সাইন-আপ ও অ্যাকাউন্ট তালিকা ও CSV',
    icon: Users,
    accent: 'sky',
  },
  {
    id: 'bkash-enrollments',
    title: 'কোর্স ও বিকাশ পেমেন্ট রেজিস্ট্রেশন',
    subtitle: 'TrxID ভেরিফিকেশন, পোর্টাল লিংক ও ম্যানুয়াল এন্ট্রি',
    icon: CreditCard,
    accent: 'rose',
  },
  {
    id: 'written-manager',
    title: 'LGED লিখিত পরীক্ষা (প্রশ্ন ও উত্তরপত্র)',
    subtitle: '৮টি মডেল প্রশ্ন PDF, মডেলভিত্তিক খাতা ও লাল-কলম মূল্যায়ন',
    icon: FileText,
    accent: 'amber',
  },
  {
    id: 'merit-list',
    title: 'সমন্বিত রেজাল্ট ও মেধাতালিকা',
    subtitle: 'সকল পরীক্ষার প্রাপ্ত নম্বর, র‍্যাংকিং ও CSV',
    icon: Award,
    accent: 'violet',
  },
];

export function UploadAndFormsView({
  customExams,
  onAddCustomExam,
  onDeleteCustomExam,
  onStartExam,
  googleForms,
  onAddGoogleForm,
  onDeleteGoogleForm,
  isResultPublished = false,
  onToggleResultPublished,
  teachers = [],
  onAddTeacher,
  onDeleteTeacher,
  currentAdmin,
  dataRefreshKey = 0,
  onClearedResults,
}) {
  const [activeModule, setActiveModule] = useState('');

  const toggleModule = (id) => {
    setActiveModule((prev) => (prev === id ? '' : id));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <TeacherGuideSection />

      {/* Organized Collapsible Admin Control Hub */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 font-bn">
              <FileSpreadsheet className="h-3.5 w-3.5" /> অ্যাডমিন ও টিচার কন্ট্রোল হাব
            </span>
            <h1 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl font-bn">
              প্রয়োজনীয় প্যানেল নির্বাচন করুন
            </h1>
            <p className="text-xs text-slate-500 font-bn">
              যেকোনো হেডলাইনে ক্লিক করলে শুধুমাত্র সেই প্যানেলটি বড় হয়ে খুলবে, আবার ক্লিক করলে গুটিয়ে যাবে।
            </p>
          </div>
          {activeModule && (
            <button
              type="button"
              onClick={() => setActiveModule('')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 font-bn"
            >
              <ChevronUp className="h-4 w-4" />
              <span>প্যানেল বন্ধ করুন</span>
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ADMIN_MODULES.map((mod) => {
            const Icon = mod.icon;
            const isOpen = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => toggleModule(mod.id)}
                className={`flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-4 text-left transition font-bn ${
                  isOpen
                    ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 hover:border-emerald-300 hover:bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isOpen
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-emerald-700 border border-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 leading-snug">
                      {mod.title}
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-slate-500 leading-snug">
                      {mod.subtitle}
                    </div>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Selected Panel */}
      {activeModule === 'result-control' && (
        <ResultControlAndTeachersSection
          isResultPublished={isResultPublished}
          onToggleResultPublished={onToggleResultPublished}
          teachers={teachers}
          onAddTeacher={onAddTeacher}
          onDeleteTeacher={onDeleteTeacher}
          currentAdmin={currentAdmin}
        />
      )}

      {activeModule === 'question-uploader' && (
        <QuestionUploaderSection
          customExams={customExams}
          onAddCustomExam={onAddCustomExam}
          onDeleteCustomExam={onDeleteCustomExam}
          onStartExam={onStartExam}
        />
      )}

      {activeModule === 'question-preview' && (
        <ExamQuestionPreviewSection customExams={customExams} />
      )}

      {activeModule === 'google-forms' && (
        <GoogleFormsSection
          googleForms={googleForms}
          onAddGoogleForm={onAddGoogleForm}
          onDeleteGoogleForm={onDeleteGoogleForm}
        />
      )}

      {activeModule === 'registrations' && (
        <RegistrationsTableSection refreshKey={dataRefreshKey} />
      )}

      {activeModule === 'bkash-enrollments' && (
        <CourseEnrollmentsSection refreshKey={dataRefreshKey} />
      )}

      {activeModule === 'written-manager' && (
        <WrittenExamsAdminSection refreshKey={dataRefreshKey} />
      )}

      {activeModule === 'merit-list' && (
        <MeritListSection refreshKey={dataRefreshKey} onClearedResults={onClearedResults} />
      )}
    </div>
  );
}
