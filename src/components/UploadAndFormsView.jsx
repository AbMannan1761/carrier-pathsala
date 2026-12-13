import React from 'react';
import { CourseEnrollmentsSection } from './admin/CourseEnrollmentsSection';
import { ExamQuestionPreviewSection } from './admin/ExamQuestionPreviewSection';
import { GoogleFormsSection } from './admin/GoogleFormsSection';
import { MeritListSection } from './admin/MeritListSection';
import { QuestionUploaderSection } from './admin/QuestionUploaderSection';
import { RegistrationsTableSection } from './admin/RegistrationsTableSection';
import { ResultControlAndTeachersSection } from './admin/ResultControlAndTeachersSection';
import { TeacherGuideSection } from './admin/TeacherGuideSection';
import { WrittenExamsAdminSection } from './admin/WrittenExamsAdminSection';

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
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <TeacherGuideSection />

      <ResultControlAndTeachersSection
        isResultPublished={isResultPublished}
        onToggleResultPublished={onToggleResultPublished}
        teachers={teachers}
        onAddTeacher={onAddTeacher}
        onDeleteTeacher={onDeleteTeacher}
        currentAdmin={currentAdmin}
      />

      <QuestionUploaderSection
        customExams={customExams}
        onAddCustomExam={onAddCustomExam}
        onDeleteCustomExam={onDeleteCustomExam}
        onStartExam={onStartExam}
      />

      <ExamQuestionPreviewSection customExams={customExams} />

      <GoogleFormsSection
        googleForms={googleForms}
        onAddGoogleForm={onAddGoogleForm}
        onDeleteGoogleForm={onDeleteGoogleForm}
      />

      <RegistrationsTableSection refreshKey={dataRefreshKey} />

      <CourseEnrollmentsSection refreshKey={dataRefreshKey} />

      <WrittenExamsAdminSection refreshKey={dataRefreshKey} />

      <MeritListSection refreshKey={dataRefreshKey} onClearedResults={onClearedResults} />
    </div>
  );
}
