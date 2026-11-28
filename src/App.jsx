import React, { useEffect, useState } from 'react';
import { CoursesView } from './components/CoursesView';
import { DashboardView } from './components/DashboardView';
import { ExamEngine } from './components/ExamEngine';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { ResourcesView } from './components/ResourcesView';
import { TeacherLoginModal } from './components/TeacherLoginModal';
import { UploadAndFormsView } from './components/UploadAndFormsView';
import { DEFAULT_EXAMS } from './data/platformData';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedExamId, setSelectedExamId] = useState('lged-model-cp-full');
  const [role, setRole] = useState(() => localStorage.getItem('cp_user_role') || 'student');
  const [teacherPin, setTeacherPin] = useState(
    () => localStorage.getItem('cp_teacher_pin') || '2026'
  );
  const [loginModalOpen, setLoginModalOpen] = useState(false);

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

  const handleSaveResult = (result) => {
    setExamHistory((prev) => [result, ...prev]);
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
            onAddCustomExam={(ex) => setCustomExams((prev) => [ex, ...prev])}
            onDeleteCustomExam={(id) =>
              setCustomExams((prev) => prev.filter((item) => item.id !== id))
            }
            onStartExam={handleStartExam}
            googleForms={googleForms}
            onAddGoogleForm={(gf) => setGoogleForms((prev) => [gf, ...prev])}
            onDeleteGoogleForm={(id) =>
              setGoogleForms((prev) => prev.filter((item) => item.id !== id))
            }
            teacherPin={teacherPin}
            onUpdateTeacherPin={setTeacherPin}
          />
        )}
        {activeTab === 'dashboard' && (
          <DashboardView
            enrolledIds={enrolledIds}
            examHistory={examHistory}
            onClearHistory={() => setExamHistory([])}
            onStartExam={handleStartExam}
            onNavigate={handleNavigate}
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
    </div>
  );
}
