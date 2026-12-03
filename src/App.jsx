import React, { useEffect, useState } from 'react';
import { CoursesView } from './components/CoursesView';
import { DashboardView } from './components/DashboardView';
import { ExamEngine } from './components/ExamEngine';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { ResourcesView } from './components/ResourcesView';
import { StudentAuthModal } from './components/StudentAuthModal';
import { TeacherLoginModal } from './components/TeacherLoginModal';
import { UploadAndFormsView } from './components/UploadAndFormsView';
import { DEFAULT_EXAMS } from './data/platformData';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedExamId, setSelectedExamId] = useState('lged-model-cp-full');
  const [role, setRole] = useState(() => localStorage.getItem('cp_user_role') || 'student');
  const [teacherPin, setTeacherPin] = useState(
    () => localStorage.getItem('cp_teacher_pin') || '2026'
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

    async function loadCloudData() {
      const [examsRes, resultsRes, formsRes, regRes] = await Promise.all([
        supabase.from('exams').select('*').order('created_at', { ascending: false }),
        supabase.from('exam_results').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('google_forms').select('*').order('created_at', { ascending: false }),
        supabase
          .from('examinee_registrations')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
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
    }

    loadCloudData();
  }, []);

  useEffect(() => {
    localStorage.setItem('cp_user_role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('cp_teacher_pin', teacherPin);
  }, [teacherPin]);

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
    const cleanAccount = {
      studentName: account.studentName,
      mobile: account.mobile,
      email: account.email || '',
      district: account.district || '',
    };
    setStudentAccount(cleanAccount);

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

  const handleTeacherLogin = () => {
    setRole('teacher');
    setLoginModalOpen(false);
    setActiveTab('upload');
  };

  const handleLogoutTeacher = () => {
    setRole('student');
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
        {activeTab === 'home' && (
          <HomeView onStartExam={handleStartExam} onNavigate={handleNavigate} />
        )}
        {activeTab === 'exam' && (
          <ExamEngine
            exams={allExams}
            initialExamId={selectedExamId}
            onSaveResult={handleSaveResult}
            studentAccount={studentAccount}
            onLoginStudent={handleLoginStudent}
            registrations={registrations}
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
            teacherPin={teacherPin}
            onUpdateTeacherPin={setTeacherPin}
            registrations={registrations}
            onClearRegistrations={handleClearRegistrations}
            examHistory={examHistory}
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
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <TeacherLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLogin={handleTeacherLogin}
        currentPin={teacherPin}
      />

      <StudentAuthModal
        isOpen={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        onLoginStudent={(acc) => handleLoginStudent(acc, null)}
        existingRegistrations={registrations}
      />
    </div>
  );
}
