import React, { Suspense, lazy, useEffect, useState } from 'react';
import { FloatingAdPoster } from './components/FloatingAdPoster';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { StudentAuthModal } from './components/StudentAuthModal';
import { TeacherLoginModal } from './components/TeacherLoginModal';
import { DEFAULT_EXAMS } from './data/platformData';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';

const CoursesView = lazy(() =>
  import('./components/CoursesView').then((m) => ({ default: m.CoursesView }))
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

const DEFAULT_ADMIN = {
  userId: import.meta.env.VITE_ADMIN_USER_ID || 'admin',
  password: import.meta.env.VITE_ADMIN_PASSWORD || 'cp@2026',
  name: 'প্রধান অ্যাডমিন',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedExamId, setSelectedExamId] = useState('caab-model-1');
  const [role, setRole] = useState(() => localStorage.getItem('cp_user_role') || 'student');
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('cp_current_admin');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [teachers, setTeachers] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cp_teachers') || '[]');
      return saved.length > 0 ? saved : [DEFAULT_ADMIN];
    } catch {
      return [DEFAULT_ADMIN];
    }
  });
  const [isResultPublished, setIsResultPublished] = useState(
    () => localStorage.getItem('cp_result_published') === 'true'
  );
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [studentAccount, setStudentAccount] = useState(() => {
    try {
      const saved = localStorage.getItem('cp_student_account');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [studentAccounts, setStudentAccounts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_student_accounts') || '[]');
    } catch {
      return [];
    }
  });

  const [customExams, setCustomExams] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_custom_exams') || '[]');
    } catch {
      return [];
    }
  });

  const [enrolledIds, setEnrolledIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_enrolled_courses') || '["lged-master-batch"]');
    } catch {
      return ['lged-master-batch'];
    }
  });

  const [examHistory, setExamHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_exam_history') || '[]');
    } catch {
      return [];
    }
  });

  const [googleForms, setGoogleForms] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_google_forms') || '[]');
    } catch {
      return [];
    }
  });

  const [registrations, setRegistrations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_registrations') || '[]');
    } catch {
      return [];
    }
  });

  // Load live data from Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    async function fetchAllRows(table, orderCol = 'created_at') {
      const pageSize = 1000;
      let all = [];
      let from = 0;
      while (true) {
        const q = supabase
          .from(table)
          .select('*')
          .range(from, from + pageSize - 1);
        const { data, error } = orderCol ? await q.order(orderCol, { ascending: false }) : await q;
        if (error) return { data: null, error };
        if (!data || data.length === 0) break;
        all = all.concat(data);
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return { data: all, error: null };
    }

    async function loadCloudData() {
      const [examsRes, resultsRes, formsRes, regRes, studRes, teachRes, settingsRes] =
        await Promise.all([
          supabase.from('exams').select('*').order('created_at', { ascending: false }),
          fetchAllRows('exam_results', 'created_at'),
          supabase.from('google_forms').select('*').order('created_at', { ascending: false }),
          fetchAllRows('examinee_registrations', 'created_at'),
          fetchAllRows('student_accounts', null),
          supabase.from('teachers').select('*'),
          supabase.from('app_settings').select('*').eq('key', 'result_published'),
        ]);

      if (!examsRes.error && examsRes.data) {
        setCustomExams(
          examsRes.data.map((row) => ({
            id: row.id,
            title: row.title,
            subtitle: row.subtitle,
            category: row.category,
            durationMinutes: row.duration_minutes,
            positiveMark: Number(row.positive_mark),
            negativeMark: Number(row.negative_mark),
            questions: row.questions,
            isCustom: true,
          }))
        );
      }

      if (!resultsRes.error && resultsRes.data) {
        setExamHistory(
          resultsRes.data.map((r) => ({
            id: r.id,
            examId: r.exam_id,
            examTitle: r.exam_title,
            studentName: r.student_name,
            studentMobile: r.student_mobile || '',
            totalQuestions: r.total_questions,
            correct: r.correct,
            wrong: r.wrong,
            skipped: r.skipped,
            negativeMark: Number(r.negative_mark),
            penalty: Number(r.penalty),
            netScore: Number(r.net_score),
            totalPossible: Number(r.total_possible),
            accuracy: r.accuracy,
            timeSpentSeconds: r.time_spent_seconds,
            date: new Date(r.created_at).toLocaleString('bn-BD'),
          }))
        );
      }

      if (!formsRes.error && formsRes.data) {
        setGoogleForms(
          formsRes.data.map((f) => ({
            id: f.id,
            title: f.title,
            url: f.url,
            embedUrl: f.embed_url,
          }))
        );
      }

      if (!regRes.error && regRes.data) {
        setRegistrations(
          regRes.data.map((r) => ({
            id: r.id,
            examId: r.exam_id,
            examTitle: r.exam_title,
            studentName: r.student_name,
            mobile: r.mobile,
            email: r.email,
            district: r.district,
            date: new Date(r.created_at).toLocaleString('bn-BD'),
          }))
        );
      }

      if (!studRes.error && studRes.data) {
        setStudentAccounts(
          studRes.data.map((s) => ({
            userId: s.user_id,
            password: s.password,
            studentName: s.student_name,
            mobile: s.mobile,
            email: s.email || '',
            district: s.district || '',
          }))
        );
      }

      if (!teachRes.error && teachRes.data && teachRes.data.length > 0) {
        const merged = [DEFAULT_ADMIN];
        teachRes.data.forEach((t) => {
          if (t.user_id !== DEFAULT_ADMIN.userId) {
            merged.push({ userId: t.user_id, password: t.password, name: t.name });
          }
        });
        setTeachers(merged);
      }

      if (!settingsRes.error && settingsRes.data && settingsRes.data.length > 0) {
        setIsResultPublished(settingsRes.data[0].value === 'true');
      }
    }

    loadCloudData();
  }, []);

  useEffect(() => {
    localStorage.setItem('cp_user_role', role);
  }, [role]);

  useEffect(() => {
    if (currentAdmin) {
      localStorage.setItem('cp_current_admin', JSON.stringify(currentAdmin));
    } else {
      localStorage.removeItem('cp_current_admin');
    }
  }, [currentAdmin]);

  useEffect(() => {
    localStorage.setItem('cp_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('cp_result_published', String(isResultPublished));
  }, [isResultPublished]);

  useEffect(() => {
    localStorage.setItem('cp_student_accounts', JSON.stringify(studentAccounts));
  }, [studentAccounts]);

  useEffect(() => {
    localStorage.setItem('cp_custom_exams', JSON.stringify(customExams));
  }, [customExams]);

  useEffect(() => {
    localStorage.setItem('cp_enrolled_courses', JSON.stringify(enrolledIds));
  }, [enrolledIds]);

  useEffect(() => {
    localStorage.setItem('cp_exam_history', JSON.stringify(examHistory));
  }, [examHistory]);

  useEffect(() => {
    localStorage.setItem('cp_google_forms', JSON.stringify(googleForms));
  }, [googleForms]);

  useEffect(() => {
    localStorage.setItem('cp_registrations', JSON.stringify(registrations));
  }, [registrations]);

  useEffect(() => {
    if (studentAccount) {
      localStorage.setItem('cp_student_account', JSON.stringify(studentAccount));
    } else {
      localStorage.removeItem('cp_student_account');
    }
  }, [studentAccount]);

  const allExams = [...DEFAULT_EXAMS, ...customExams];

  const handleStartExam = (examId) => {
    setSelectedExamId(examId);
    setActiveTab('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab) => {
    if (tab === 'upload' && role !== 'teacher') {
      setLoginModalOpen(true);
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleEnroll = (courseId) => {
    setEnrolledIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleSaveResult = async (result) => {
    setExamHistory((prev) => [result, ...prev]);
    if (isSupabaseConfigured && supabase) {
      const basePayload = {
        exam_id: result.examId,
        exam_title: result.examTitle,
        student_name: result.studentName,
        total_questions: result.totalQuestions,
        correct: result.correct,
        wrong: result.wrong,
        skipped: result.skipped,
        negative_mark: result.negativeMark,
        penalty: result.penalty,
        net_score: result.netScore,
        total_possible: result.totalPossible,
        accuracy: result.accuracy,
        time_spent_seconds: result.timeSpentSeconds,
      };
      const { error } = await supabase
        .from('exam_results')
        .insert({ ...basePayload, student_mobile: result.studentMobile || '' });
      if (error) {
        await supabase.from('exam_results').insert(basePayload);
      }
    }
  };

  const handleLoginStudent = async (account, examObj) => {
    const dept = account.department || account.district || '';
    const cleanAccount = {
      userId: account.userId || account.mobile,
      studentName: account.studentName,
      mobile: account.mobile,
      department: dept,
      password: account.password || '',
      email: account.email || '',
      district: dept,
    };
    setStudentAccount(cleanAccount);

    // Save student account if new
    const accExists = studentAccounts.some(
      (a) => a.userId === cleanAccount.userId || a.mobile === cleanAccount.mobile
    );
    if (!accExists && cleanAccount.password) {
      setStudentAccounts((prev) => [cleanAccount, ...prev]);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('student_accounts').insert({
          user_id: cleanAccount.userId,
          password: cleanAccount.password,
          student_name: cleanAccount.studentName,
          mobile: cleanAccount.mobile,
          email: cleanAccount.email,
          district: cleanAccount.district,
        });
      }
    }

    // Only register once per unique mobile number
    const alreadyExists = registrations.some((r) => r.mobile === cleanAccount.mobile);
    if (!alreadyExists) {
      const reg = {
        id: Date.now(),
        examId: examObj?.id || 'account-signup',
        examTitle: examObj?.title || 'অ্যাকাউন্ট নিবন্ধন',
        studentName: cleanAccount.studentName,
        mobile: cleanAccount.mobile,
        email: cleanAccount.email,
        district: cleanAccount.district,
        date: new Date().toLocaleString('bn-BD'),
      };
      setRegistrations((prev) => [reg, ...prev]);
      if (isSupabaseConfigured && supabase) {
        await supabase.from('examinee_registrations').insert({
          exam_id: reg.examId,
          exam_title: reg.examTitle,
          student_name: reg.studentName,
          mobile: reg.mobile,
          email: reg.email,
          district: reg.district,
        });
      }
    }
  };

  const handleToggleResultPublished = async () => {
    const nextVal = !isResultPublished;
    setIsResultPublished(nextVal);
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('app_settings')
        .upsert({ key: 'result_published', value: String(nextVal) }, { onConflict: 'key' });
    }
  };

  const handleAddTeacher = async (teacher) => {
    setTeachers((prev) => [...prev, teacher]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('teachers').insert({
        user_id: teacher.userId,
        password: teacher.password,
        name: teacher.name,
      });
    }
  };

  const handleDeleteTeacher = async (userId) => {
    if (userId === DEFAULT_ADMIN.userId) return;
    setTeachers((prev) => prev.filter((t) => t.userId !== userId));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('teachers').delete().eq('user_id', userId);
    }
  };

  const handleAddCustomExam = async (ex) => {
    setCustomExams((prev) => [ex, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('exams').insert({
        id: ex.id,
        title: ex.title,
        subtitle: ex.subtitle,
        category: ex.category,
        duration_minutes: ex.durationMinutes,
        positive_mark: ex.positiveMark,
        negative_mark: ex.negativeMark,
        questions: ex.questions,
      });
    }
  };

  const handleDeleteCustomExam = async (id) => {
    setCustomExams((prev) => prev.filter((item) => item.id !== id));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('exams').delete().eq('id', id);
    }
  };

  const handleAddGoogleForm = async (gf) => {
    setGoogleForms((prev) => [gf, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('google_forms').insert({
        id: gf.id,
        title: gf.title,
        url: gf.url,
        embed_url: gf.embedUrl,
      });
    }
  };

  const handleDeleteGoogleForm = async (id) => {
    setGoogleForms((prev) => prev.filter((item) => item.id !== id));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('google_forms').delete().eq('id', id);
    }
  };

  const handleClearHistory = async () => {
    setExamHistory([]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('exam_results').delete().neq('id', 0);
    }
  };

  const handleRegisterExaminee = async (reg) => {
    setRegistrations((prev) => [reg, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('examinee_registrations').insert({
        exam_id: reg.examId,
        exam_title: reg.examTitle,
        student_name: reg.studentName,
        mobile: reg.mobile,
        email: reg.email || '',
        district: reg.district || '',
      });
    }
  };

  const handleClearRegistrations = async () => {
    setRegistrations([]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('examinee_registrations').delete().neq('id', 0);
    }
  };

  const handleTeacherLogin = (teacherObj) => {
    setRole('teacher');
    setCurrentAdmin(teacherObj);
    setLoginModalOpen(false);
    setActiveTab('upload');
  };

  const handleLogoutTeacher = () => {
    setRole('student');
    setCurrentAdmin(null);
    if (activeTab === 'upload') {
      setActiveTab('home');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        enrolledCount={enrolledIds.length}
        examCount={examHistory.length}
        role={role}
        onOpenTeacherLogin={() => setLoginModalOpen(true)}
        onLogoutTeacher={handleLogoutTeacher}
        studentAccount={studentAccount}
        onOpenStudentLogin={() => setStudentModalOpen(true)}
      />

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
              onSaveResult={handleSaveResult}
              studentAccount={studentAccount}
              onLoginStudent={handleLoginStudent}
              studentAccounts={studentAccounts}
              examHistory={examHistory}
              isResultPublished={isResultPublished}
              role={role}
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
              registrations={registrations}
              onClearRegistrations={handleClearRegistrations}
              examHistory={examHistory}
              isResultPublished={isResultPublished}
              onToggleResultPublished={handleToggleResultPublished}
              teachers={teachers}
              onAddTeacher={handleAddTeacher}
              onDeleteTeacher={handleDeleteTeacher}
              currentAdmin={currentAdmin}
            />
          )}
          {activeTab === 'dashboard' && (
            <DashboardView
              enrolledIds={enrolledIds}
              examHistory={examHistory}
              onClearHistory={handleClearHistory}
              onStartExam={handleStartExam}
              onNavigate={handleNavigate}
              studentAccount={studentAccount}
              onOpenStudentLogin={() => setStudentModalOpen(true)}
              onLogoutStudent={() => setStudentAccount(null)}
              isResultPublished={isResultPublished}
              role={role}
            />
          )}
        </Suspense>
      </main>

      <Footer onNavigate={handleNavigate} />

      <TeacherLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLogin={handleTeacherLogin}
        teachers={teachers}
      />

      <StudentAuthModal
        isOpen={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        onLoginStudent={(acc) => handleLoginStudent(acc, null)}
        studentAccounts={studentAccounts}
      />

      {/* Floating 3D Animated Ad Poster */}
      <FloatingAdPoster />

      {/* Floating WhatsApp Live Chat Button */}
      <a
        href="https://wa.me/8801577777195?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20Career%20Pathshala%20%E0%A6%A5%E0%A7%87%E0%A6%95%E0%A7%87%20%E0%A6%AF%E0%A7%8B%E0%A6%97%E0%A6%BE%E0%A6%AF%E0%A7%8B%E0%A6%97%20%E0%A6%95%E0%A6%B0%E0%A6%9B%E0%A6%BF%E0%A5%A4"
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp Live Chat"
        title="লাইভ চ্যাট (WhatsApp: 01577777195)"
        className="group fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-xl shadow-emerald-900/25 transition-all hover:scale-105 hover:bg-[#1ebe5d] sm:px-4 sm:py-3"
      >
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          className="h-7 w-7 shrink-0"
          aria-hidden="true"
        >
          <path d="M16.004 2.667C8.64 2.667 2.671 8.636 2.671 16c0 2.349.615 4.642 1.784 6.663L2.667 29.333l6.835-1.792A13.28 13.28 0 0016.004 29.333c7.363 0 13.333-5.969 13.333-13.333S23.367 2.667 16.004 2.667zm7.768 18.88c-.324.913-1.903 1.744-2.642 1.855-.676.101-1.531.143-2.47-.155-.57-.181-1.302-.423-2.238-.828-3.937-1.701-6.508-5.676-6.704-5.939-.197-.263-1.602-2.132-1.602-4.067 0-1.935 1.013-2.885 1.373-3.279.36-.394.786-.492 1.048-.492.262 0 .524.003.753.014.242.012.566-.092.885.675.324.786 1.102 2.719 1.199 2.916.098.197.164.426.033.688-.131.262-.197.426-.394.656-.197.23-.414.514-.591.69-.197.197-.402.411-.173.805.23.394 1.021 1.685 2.192 2.729 1.505 1.342 2.774 1.758 3.168 1.955.394.197.623.164.853-.098.23-.262.984-1.148 1.246-1.542.262-.394.524-.328.885-.197.36.131 2.295 1.082 2.689 1.279.394.197.656.295.754.459.098.164.098.951-.226 1.864z" />
        </svg>
        <span className="hidden text-xs font-extrabold sm:inline font-bn">লাইভ চ্যাট</span>
      </a>
    </div>
  );
}
