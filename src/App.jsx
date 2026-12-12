import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { FloatingAdPoster } from './components/FloatingAdPoster';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { StudentAuthModal } from './components/StudentAuthModal';
import { TeacherLoginModal } from './components/TeacherLoginModal';
import { DEFAULT_EXAMS } from './data/platformData';
import {
  adminAddGoogleForm,
  adminAddTeacher,
  adminClearResults,
  adminDeleteExam,
  adminDeleteGoogleForm,
  adminDeleteTeacher,
  adminListTeachers,
  adminSetResultPublished,
  adminUpsertExam,
  fetchInitialPublicData,
  fetchMyResults,
  logoutStudentSession,
  logoutTeacherSession,
  purgeLegacyInsecureStorage,
  restoreSessions,
  submitExamResult,
} from './services/platformApi';
import { navigateHash, parseHashRoute } from './utils/router';

const CoursesView = lazy(() =>
  import('./components/CoursesView').then((m) => ({ default: m.CoursesView }))
);
const LgedWrittenPanelView = lazy(() =>
  import('./components/LgedWrittenPanelView').then((m) => ({
    default: m.LgedWrittenPanelView,
  }))
);
const WrittenExamPortalView = lazy(() =>
  import('./components/WrittenExamPortalView').then((m) => ({
    default: m.WrittenExamPortalView,
  }))
);
const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView }))
);
const ExamEngine = lazy(() =>
  import('./components/ExamEngine').then((m) => ({ default: m.ExamEngine }))
);
const ResourcesView = lazy(() =>
  import('./components/ResourcesView').then((m) => ({ default: m.ResourcesView }))
);
const UploadAndFormsView = lazy(() =>
  import('./components/UploadAndFormsView').then((m) => ({ default: m.UploadAndFormsView }))
);

export default function App() {
  const initialRoute = parseHashRoute();
  const [activeTab, setActiveTab] = useState(
    initialRoute.tab === 'upload' ? 'home' : initialRoute.tab
  );
  const [pendingAdminNav, setPendingAdminNav] = useState(initialRoute.tab === 'upload');
  const [selectedExamId, setSelectedExamId] = useState(initialRoute.examId || 'caab-model-1');

  // Auth & Role state (backed by server-verified tokens — zero plaintext passwords in state)
  const [role, setRole] = useState('student');
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [teachers, setTeachers] = useState([]);
  const [studentAccount, setStudentAccount] = useState(null);
  const [myExamCount, setMyExamCount] = useState(0);

  // Modals & status
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [schemaNeedsUpgrade, setSchemaNeedsUpgrade] = useState(false);
  const [dataRefreshKey, setDataRefreshKey] = useState(0);

  // Public catalog state
  const [isResultPublished, setIsResultPublished] = useState(false);
  const [customExams, setCustomExams] = useState([]);
  const [googleForms, setGoogleForms] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_enrolled_courses') || '["lged-master-batch"]');
    } catch {
      return ['lged-master-batch'];
    }
  });

  // Persist enrolled courses locally
  useEffect(() => {
    localStorage.setItem('cp_enrolled_courses', JSON.stringify(enrolledIds));
  }, [enrolledIds]);

  // Initial load: wipe legacy insecure localStorage keys, load public data, verify sessions
  useEffect(() => {
    purgeLegacyInsecureStorage();

    let cancelled = false;
    async function bootstrap() {
      const [publicData, sessions] = await Promise.all([
        fetchInitialPublicData(),
        restoreSessions(),
      ]);

      if (cancelled) return;

      setHasAdmin(publicData.hasAdmin);
      setIsResultPublished(publicData.resultPublished);
      setCustomExams(publicData.customExams);
      setGoogleForms(publicData.googleForms);
      setSchemaNeedsUpgrade(publicData.schemaNeedsUpgrade);

      if (sessions.teacher) {
        setRole('teacher');
        setCurrentAdmin(sessions.teacher);
        if (pendingAdminNav) {
          setActiveTab('upload');
          setPendingAdminNav(false);
        }
        try {
          const list = await adminListTeachers();
          if (!cancelled) setTeachers(list);
        } catch {
          // Ignore
        }
      } else if (pendingAdminNav) {
        setLoginModalOpen(true);
      }

      if (sessions.student) {
        setStudentAccount(sessions.student);
        try {
          const mine = await fetchMyResults({
            limit: 1,
            offset: 0,
            studentAccount: sessions.student,
          });
          if (!cancelled) setMyExamCount(mine.totalCount);
        } catch {
          // Ignore
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hash-based URL routing listener (supports browser Back/Forward & direct exam links)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed.tab === 'upload' && role !== 'teacher') {
        setPendingAdminNav(true);
        setLoginModalOpen(true);
        return;
      }
      if (parsed.tab === 'exam' && parsed.examId) {
        setSelectedExamId(parsed.examId);
      }
      setActiveTab(parsed.tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [role]);

  const allExams = [...DEFAULT_EXAMS, ...customExams];

  const handleNavigate = useCallback(
    (tab, examId = null) => {
      if (tab === 'upload' && role !== 'teacher') {
        setPendingAdminNav(true);
        setLoginModalOpen(true);
        return;
      }
      if (tab === 'exam' && examId) {
        setSelectedExamId(examId);
      }
      setActiveTab(tab);
      navigateHash(tab, tab === 'exam' ? examId || selectedExamId : null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [role, selectedExamId]
  );

  const handleStartExam = useCallback(
    (examId) => {
      handleNavigate('exam', examId);
    },
    [handleNavigate]
  );

  const handleSelectExamId = useCallback((examId) => {
    setSelectedExamId(examId);
    navigateHash('exam', examId);
  }, []);

  const handleToggleEnroll = (courseId) => {
    setEnrolledIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleSaveResult = async (result) => {
    await submitExamResult(result, { role });
    setMyExamCount((c) => c + 1);
    setDataRefreshKey((k) => k + 1);
  };

  const handleAuthenticatedStudent = async (account) => {
    setStudentAccount(account);
    setDataRefreshKey((k) => k + 1);
    try {
      const mine = await fetchMyResults({ limit: 1, offset: 0, studentAccount: account });
      setMyExamCount(mine.totalCount);
    } catch {
      // Ignore
    }
  };

  const handleLogoutStudent = async () => {
    await logoutStudentSession();
    setStudentAccount(null);
    setMyExamCount(0);
  };

  const handleTeacherLogin = async (teacherObj) => {
    setRole('teacher');
    setCurrentAdmin(teacherObj);
    setHasAdmin(true);
    setLoginModalOpen(false);
    setPendingAdminNav(false);
    setActiveTab('upload');
    navigateHash('upload');
    try {
      const list = await adminListTeachers();
      setTeachers(list);
    } catch {
      setTeachers([teacherObj]);
    }
    setDataRefreshKey((k) => k + 1);
  };

  const handleLogoutTeacher = async () => {
    await logoutTeacherSession();
    setRole('student');
    setCurrentAdmin(null);
    setTeachers([]);
    if (activeTab === 'upload') {
      setActiveTab('home');
      navigateHash('home');
    }
  };

  const handleToggleResultPublished = async () => {
    const nextVal = !isResultPublished;
    await adminSetResultPublished(nextVal);
    setIsResultPublished(nextVal);
    setDataRefreshKey((k) => k + 1);
  };

  const handleAddTeacher = async (teacher) => {
    const added = await adminAddTeacher(teacher);
    setTeachers((prev) => [...prev, added]);
  };

  const handleDeleteTeacher = async (userId) => {
    await adminDeleteTeacher(userId);
    setTeachers((prev) => prev.filter((t) => t.userId !== userId));
  };

  const handleAddCustomExam = async (ex) => {
    await adminUpsertExam(ex);
    setCustomExams((prev) => [ex, ...prev.filter((item) => item.id !== ex.id)]);
  };

  const handleDeleteCustomExam = async (id) => {
    await adminDeleteExam(id);
    setCustomExams((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddGoogleForm = async (gf) => {
    await adminAddGoogleForm(gf);
    setGoogleForms((prev) => [gf, ...prev]);
  };

  const handleDeleteGoogleForm = async (id) => {
    await adminDeleteGoogleForm(id);
    setGoogleForms((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = async () => {
    if (!window.confirm('আপনি কি নিশ্চিত যে সকল পরীক্ষার ফলাফল মুছে ফেলতে চান?')) return;
    await adminClearResults();
    setDataRefreshKey((k) => k + 1);
  };

  const isExamView = activeTab === 'exam';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        enrolledCount={enrolledIds.length}
        examCount={myExamCount}
        role={role}
        currentAdmin={currentAdmin}
        onOpenTeacherLogin={() => setLoginModalOpen(true)}
        onLogoutTeacher={handleLogoutTeacher}
        studentAccount={studentAccount}
        onLogoutStudent={handleLogoutStudent}
        onOpenStudentLogin={() => setStudentModalOpen(true)}
      />

      {schemaNeedsUpgrade && role === 'teacher' && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-xs font-bold text-amber-900 font-bn">
          সিকিউরিটি আপডেট সক্রিয় করতে আপনার Supabase Dashboard → SQL Editor-এ নতুন{' '}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-en">supabase-schema.sql</code>{' '}
          ফাইলটি একবার Run করুন।
        </div>
      )}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center text-sm font-bold text-emerald-700 font-bn">
              লোড হচ্ছে...
            </div>
          }
        >
          {activeTab === 'home' && (
            <HomeView
              exams={allExams}
              onStartExam={handleStartExam}
              onNavigate={handleNavigate}
            />
          )}
          {activeTab === 'exam' && (
            <ExamEngine
              exams={allExams}
              initialExamId={selectedExamId}
              onSelectExamId={handleSelectExamId}
              onSaveResult={handleSaveResult}
              studentAccount={studentAccount}
              onAuthenticatedStudent={handleAuthenticatedStudent}
              role={role}
            />
          )}
          {activeTab === 'lged-written' && (
            <LgedWrittenPanelView studentAccount={studentAccount} />
          )}
          {activeTab === 'written-portal' && (
            <WrittenExamPortalView
              portalToken={selectedExamId || ''}
              onNavigate={handleNavigate}
            />
          )}
          {activeTab === 'courses' && (
            <CoursesView
              enrolledIds={enrolledIds}
              onToggleEnroll={handleToggleEnroll}
              onStartExam={handleStartExam}
            />
          )}
          {activeTab === 'resources' && <ResourcesView onStartExam={handleStartExam} />}
          {activeTab === 'upload' && role === 'teacher' && (
            <UploadAndFormsView
              customExams={customExams}
              onAddCustomExam={handleAddCustomExam}
              onDeleteCustomExam={handleDeleteCustomExam}
              onStartExam={handleStartExam}
              googleForms={googleForms}
              onAddGoogleForm={handleAddGoogleForm}
              onDeleteGoogleForm={handleDeleteGoogleForm}
              isResultPublished={isResultPublished}
              onToggleResultPublished={handleToggleResultPublished}
              teachers={teachers}
              onAddTeacher={handleAddTeacher}
              onDeleteTeacher={handleDeleteTeacher}
              currentAdmin={currentAdmin}
              dataRefreshKey={dataRefreshKey}
              onClearedResults={() => setDataRefreshKey((k) => k + 1)}
            />
          )}
          {activeTab === 'dashboard' && (
            <DashboardView
              enrolledIds={enrolledIds}
              onClearHistory={handleClearHistory}
              onStartExam={handleStartExam}
              onNavigate={handleNavigate}
              studentAccount={studentAccount}
              onOpenStudentLogin={() => setStudentModalOpen(true)}
              onLogoutStudent={handleLogoutStudent}
              isResultPublished={isResultPublished}
              role={role}
              dataRefreshKey={dataRefreshKey}
            />
          )}
        </Suspense>
      </main>

      <Footer onNavigate={handleNavigate} />

      <TeacherLoginModal
        isOpen={loginModalOpen}
        onClose={() => {
          setLoginModalOpen(false);
          setPendingAdminNav(false);
        }}
        onLogin={handleTeacherLogin}
        hasAdmin={hasAdmin}
      />

      <StudentAuthModal
        isOpen={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        onAuthenticated={handleAuthenticatedStudent}
      />

      {/* Hide floating ad poster during Exam & LGED enrollment/portal views */}
      {!isExamView &&
        activeTab !== 'lged-written' &&
        activeTab !== 'written-portal' && <FloatingAdPoster />}

      {/* Floating WhatsApp Live Chat Button (compact on exam screen) */}
      <a
        href="https://wa.me/8801577777195?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20Career%20Pathshala%20%E0%A6%A5%E0%A7%87%E0%A6%95%E0%A7%87%20%E0%A6%AF%E0%A7%8B%E0%A6%97%E0%A6%BE%E0%A6%AF%E0%A7%8B%E0%A6%97%20%E0%A6%95%E0%A6%B0%E0%A6%9B%E0%A6%BF%E0%A5%A4"
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp Live Chat"
        title="লাইভ চ্যাট (WhatsApp: 01577777195)"
        className={`group fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] text-white shadow-xl shadow-emerald-900/25 transition-all hover:scale-105 hover:bg-[#1ebe5d] ${
          isExamView ? 'p-2.5 opacity-80 hover:opacity-100' : 'p-3.5 sm:px-4 sm:py-3'
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          className={isExamView ? 'h-5 w-5 shrink-0' : 'h-7 w-7 shrink-0'}
          aria-hidden="true"
        >
          <path d="M16.004 2.667C8.64 2.667 2.671 8.636 2.671 16c0 2.349.615 4.642 1.784 6.663L2.667 29.333l6.835-1.792A13.28 13.28 0 0016.004 29.333c7.363 0 13.333-5.969 13.333-13.333S23.367 2.667 16.004 2.667zm7.768 18.88c-.324.913-1.903 1.744-2.642 1.855-.676.101-1.531.143-2.47-.155-.57-.181-1.302-.423-2.238-.828-3.937-1.701-6.508-5.676-6.704-5.939-.197-.263-1.602-2.132-1.602-4.067 0-1.935 1.013-2.885 1.373-3.279.36-.394.786-.492 1.048-.492.262 0 .524.003.753.014.242.012.566-.092.885.675.324.786 1.102 2.719 1.199 2.916.098.197.164.426.033.688-.131.262-.197.426-.394.656-.197.23-.414.514-.591.69-.197.197-.402.411-.173.805.23.394 1.021 1.685 2.192 2.729 1.505 1.342 2.774 1.758 3.168 1.955.394.197.623.164.853-.098.23-.262.984-1.148 1.246-1.542.262-.394.524-.328.885-.197.36.131 2.295 1.082 2.689 1.279.394.197.656.295.754.459.098.164.098.951-.226 1.864z" />
        </svg>
        {!isExamView && (
          <span className="hidden text-xs font-extrabold sm:inline font-bn">লাইভ চ্যাট</span>
        )}
      </a>
    </div>
  );
}
