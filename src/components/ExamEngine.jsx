import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  checkStudentExamAttempt,
  loginStudent,
  registerStudent,
  resetStudentPasswordWithOtp,
  syncStudentWithEmailOtp,
} from '../services/platformApi';
import { exportExamToCSV } from '../utils/questionParser';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  getRemainingOtpCooldown,
  startOtpCooldown,
  validateBDMobile,
  validateEmail,
  validateStudentName,
} from '../utils/validation';
import { ExamResultView } from './exam/ExamResultView';
import { ExamRunnerView } from './exam/ExamRunnerView';
import { ExamSetupView } from './exam/ExamSetupView';
import { computeResultMetrics, getExamScheduleStatus } from './exam/examUtils';

const ACTIVE_SESSION_KEY = 'cp_active_exam_session';

function readSavedExamSession(studentMobile, role) {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || !session.activeQuestions?.length) return null;
    if (role !== 'teacher' && studentMobile && session.studentMobile !== studentMobile) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function ExamEngine({
  exams,
  initialExamId,
  onSelectExamId,
  onSaveResult,
  studentAccount,
  onAuthenticatedStudent,
  role = 'student',
}) {
  const initialSession = useMemo(
    () => readSavedExamSession(studentAccount?.mobile, role),
    // Only evaluate once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [selectedExamId, setSelectedExamId] = useState(
    initialSession?.examId || initialExamId || exams[0]?.id
  );
  const effectiveExamId =
    selectedExamId || initialExamId || exams[0]?.id;

  const selectedExam = useMemo(
    () => exams.find((e) => e.id === effectiveExamId) || exams[0],
    [exams, effectiveExamId]
  );

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const scheduleStatus = useMemo(
    () => getExamScheduleStatus(selectedExam, nowMs),
    [selectedExam, nowMs]
  );

  const negativeMark = selectedExam?.negativeMark ?? 0;

  // Setup & Registration Form state
  const [stage, setStage] = useState(() => (initialSession ? 'running' : 'setup'));
  const [studentName, setStudentName] = useState(() => studentAccount?.studentName || '');
  const [studentMobile, setStudentMobile] = useState(() => studentAccount?.mobile || '');
  const [studentEmail, setStudentEmail] = useState(() => studentAccount?.email || '');
  const [studentDistrict, setStudentDistrict] = useState(
    () => studentAccount?.department || studentAccount?.district || ''
  );
  const [studentPassword, setStudentPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpInfo, setOtpInfo] = useState('');
  const [otpCooldownSec, setOtpCooldownSec] = useState(() => getRemainingOtpCooldown());
  const [emailVerifiedForSync, setEmailVerifiedForSync] = useState('');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' | 'otp'
  const [formError, setFormError] = useState('');
  const [examMode, setExamMode] = useState(() => initialSession?.examMode || 'exam');
  const [shuffleQuestions, setShuffleQuestions] = useState(false);

  // Server-backed 1-attempt check state
  const [alreadyTaken, setAlreadyTaken] = useState(false);
  const [checkingAttempt, setCheckingAttempt] = useState(false);
  const [submittingStart, setSubmittingStart] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Active exam state (auto-resumes cleanly if interrupted session exists)
  const [activeQuestions, setActiveQuestions] = useState(
    () => initialSession?.activeQuestions || []
  );
  const [currentIdx, setCurrentIdx] = useState(() => initialSession?.currentIdx || 0);
  const [answers, setAnswers] = useState(() => initialSession?.answers || {});
  const [flagged, setFlagged] = useState(() => initialSession?.flagged || {});
  const [endTimestamp, setEndTimestamp] = useState(() => initialSession?.endTimestamp || 0);
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (!initialSession) return 0;
    const rem = Math.floor((initialSession.endTimestamp - Date.now()) / 1000);
    return initialSession.examMode === 'practice' ? Math.max(1, rem) : Math.max(0, rem);
  });
  const [elapsedSeconds, setElapsedSeconds] = useState(() => {
    if (!initialSession) return 0;
    const rem = Math.floor((initialSession.endTimestamp - Date.now()) / 1000);
    return Math.max(0, (initialSession.durationSeconds || 2400) - Math.max(0, rem));
  });
  const [resumedBanner, setResumedBanner] = useState(() => Boolean(initialSession));
  const [reviewFilter, setReviewFilter] = useState('all');

  // Keep selectedExamId synced when route changes to a different exam (only in setup stage)
  const prevInitialExamIdRef = useRef(initialExamId);
  useEffect(() => {
    if (
      initialExamId &&
      initialExamId !== prevInitialExamIdRef.current &&
      stage === 'setup'
    ) {
      prevInitialExamIdRef.current = initialExamId;
      queueMicrotask(() => setSelectedExamId(initialExamId));
    }
  }, [initialExamId, stage]);

  // Verify 1-attempt lock against full database whenever student or exam changes
  useEffect(() => {
    let active = true;
    if (stage !== 'setup' || role === 'teacher' || !studentAccount?.mobile || !selectedExam?.id) {
      queueMicrotask(() => {
        if (active) {
          setAlreadyTaken(false);
          setCheckingAttempt(false);
        }
      });
      return () => {
        active = false;
      };
    }

    queueMicrotask(() => {
      if (active) setCheckingAttempt(true);
    });
    checkStudentExamAttempt(selectedExam.id, { role, studentAccount })
      .then((taken) => {
        if (active) setAlreadyTaken(Boolean(taken));
      })
      .finally(() => {
        if (active) setCheckingAttempt(false);
      });

    return () => {
      active = false;
    };
  }, [stage, role, studentAccount, selectedExam?.id]);

  // Persist active exam progress automatically on every answer/navigation
  useEffect(() => {
    if (stage !== 'running' || activeQuestions.length === 0) return;
    try {
      localStorage.setItem(
        ACTIVE_SESSION_KEY,
        JSON.stringify({
          examId: selectedExam.id,
          studentMobile: studentAccount?.mobile || studentMobile.trim(),
          examMode,
          endTimestamp,
          durationSeconds: (selectedExam.durationMinutes || 45) * 60,
          activeQuestions,
          answers,
          flagged,
          currentIdx,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    stage,
    answers,
    flagged,
    currentIdx,
    activeQuestions,
    selectedExam,
    studentAccount,
    studentMobile,
    examMode,
    endTimestamp,
  ]);

  const finishExam = useCallback(async () => {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
    setResumedBanner(false);
    setSaveError('');
    setStage('result');

    const metrics = computeResultMetrics(activeQuestions, answers, selectedExam, negativeMark);
    const payload = {
      id: Date.now(),
      examId: selectedExam.id,
      examTitle: selectedExam.title,
      studentName: studentAccount?.studentName || studentName.trim() || 'শিক্ষার্থী',
      studentMobile: studentAccount?.mobile || studentMobile.trim() || '',
      department:
        studentAccount?.department || studentAccount?.district || studentDistrict.trim() || '',
      totalQuestions: activeQuestions.length,
      correct: metrics.correct,
      wrong: metrics.wrong,
      skipped: metrics.skipped,
      negativeMark,
      penalty: metrics.penalty,
      netScore: metrics.net,
      totalPossible: metrics.maxScore,
      accuracy: metrics.accuracy,
      timeSpentSeconds: elapsedSeconds,
      date: new Date().toLocaleString('bn-BD'),
    };

    try {
      await onSaveResult(payload);
      setAlreadyTaken(role !== 'teacher');
    } catch (err) {
      setSaveError(err?.message || 'ফলাফল সার্ভারে সংরক্ষণ করতে সমস্যা হয়েছে।');
    }
  }, [
    activeQuestions,
    answers,
    selectedExam,
    negativeMark,
    studentAccount,
    studentName,
    studentMobile,
    studentDistrict,
    elapsedSeconds,
    onSaveResult,
    role,
  ]);

  // Keep latest finishExam in a ref so timer auto-submit ALWAYS captures final answers
  const finishExamRef = useRef(finishExam);
  useEffect(() => {
    finishExamRef.current = finishExam;
  }, [finishExam]);

  // Countdown timer (auto-submits immediately if resumed session already expired)
  useEffect(() => {
    if (stage !== 'running') return;
    if (examMode === 'exam' && secondsLeft <= 0 && activeQuestions.length > 0) {
      const id = setTimeout(() => finishExamRef.current(), 0);
      return () => clearTimeout(id);
    }

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (examMode === 'exam') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setTimeout(() => finishExamRef.current(), 0);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, examMode, secondsLeft, activeQuestions.length]);

  // Hard-stop running exam at scheduled portal closing time (12:00 AM) for students
  useEffect(() => {
    if (stage !== 'running' || role === 'teacher') return;
    if (scheduleStatus.hasSchedule && scheduleStatus.phase === 'ended' && activeQuestions.length > 0) {
      finishExamRef.current();
    }
  }, [stage, role, scheduleStatus.hasSchedule, scheduleStatus.phase, activeQuestions.length]);

  const handleSelectExam = (id) => {
    setSelectedExamId(id);
    setFormError('');
    if (onSelectExamId) onSelectExamId(id);
  };

  const handleSendExamOtp = async () => {
    setFormError('');
    setOtpInfo('');

    const emailCheck = validateEmail(studentEmail);
    if (!emailCheck.valid) {
      setFormError(emailCheck.message);
      return;
    }

    if (authMode === 'register') {
      const mobCheck = validateBDMobile(studentMobile);
      if (!mobCheck.valid) {
        setFormError(mobCheck.message);
        return;
      }
      const nameCheck = validateStudentName(studentName);
      if (!nameCheck.valid) {
        setFormError(nameCheck.message);
        return;
      }
      if (!studentDistrict.trim()) {
        setFormError('অনুগ্রহ করে আপনার ডিপার্টমেন্ট (Department) নির্বাচন করুন।');
        return;
      }
    }

    if (!isSupabaseConfigured || !supabase) {
      setFormError('OTP পাঠানোর জন্য Supabase কানেকশন প্রয়োজন।');
      return;
    }

    const remaining = getRemainingOtpCooldown();
    if (remaining > 0) {
      setOtpCooldownSec(remaining);
      setFormError(`নিরাপত্তার জন্য অনুগ্রহ করে ${remaining} সেকেন্ড পর আবার OTP পাঠান।`);
      return;
    }

    setOtpLoading(true);
    try {
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: emailCheck.value,
        options: { shouldCreateUser: true },
      });
      if (otpErr) {
        const msg = (otpErr.message || '').toLowerCase();
        setFormError(
          msg.includes('rate limit')
            ? 'এই মুহূর্তে ইমেইল OTP পাঠানোর সীমা পূর্ণ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
            : `OTP পাঠানো যায়নি: ${otpErr.message}`
        );
        return;
      }
      setOtpCooldownSec(startOtpCooldown());
      setOtpSent(true);
      setOtpInfo(
        `আপনার ইমেইলে (${emailCheck.value}) OTP কোড পাঠানো হয়েছে! Inbox বা Spam ফোল্ডার চেক করুন।`
      );
    } finally {
      setOtpLoading(false);
    }
  };

  useEffect(() => {
    if (otpCooldownSec <= 0) return;
    const t = setInterval(() => {
      const rem = getRemainingOtpCooldown();
      setOtpCooldownSec(rem);
      if (rem <= 0) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
  }, [otpCooldownSec]);

  const handleStartExam = async () => {
    const currentSchedule = getExamScheduleStatus(selectedExam, Date.now());
    if (role !== 'teacher' && currentSchedule.isLocked) {
      setFormError(
        currentSchedule.phase === 'upcoming'
          ? 'এই পরীক্ষাটি এখনো শুরু হয়নি। নির্ধারিত সময়ে পরীক্ষা শুরু হবে।'
          : 'পরীক্ষাটি এখন সচল নয় — পরীক্ষার সময়সীমা শেষ হয়ে গেছে।'
      );
      return;
    }
    let activeStudent =
      studentAccount ||
      (role === 'teacher'
        ? {
            userId: 'teacher-preview',
            studentName: 'অ্যাডমিন / পরীক্ষক (টেস্ট)',
            mobile: '01000000000',
            department: 'Admin / Examiner',
          }
        : null);
    setFormError('');

    const isPasswordLogin = !activeStudent && authMode === 'login' && loginMethod === 'password';
    const isDirectRegister = !activeStudent && authMode === 'register' && !emailVerifiedForSync;
    const isAlreadyVerifiedForSync =
      !activeStudent &&
      authMode === 'register' &&
      Boolean(emailVerifiedForSync) &&
      emailVerifiedForSync === studentEmail.trim().toLowerCase();

    if (!activeStudent && !isPasswordLogin && !isDirectRegister && !otpSent && !isAlreadyVerifiedForSync) {
      await handleSendExamOtp();
      return;
    }

    setSubmittingStart(true);

    try {
      if (!activeStudent) {
        if (isPasswordLogin) {
          const rawId = studentEmail.trim();
          if (!rawId) {
            setFormError('আপনার জিমেইল / ইমেইল (বা মোবাইল নম্বর) লিখুন।');
            return;
          }
          if (rawId.includes('@')) {
            const emailCheck = validateEmail(rawId);
            if (!emailCheck.valid) {
              setFormError(emailCheck.message);
              return;
            }
          }
          if (studentPassword.trim().length < 4) {
            setFormError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
            return;
          }
          activeStudent = await loginStudent({
            identifier: rawId,
            password: studentPassword.trim(),
          });
        } else if (isDirectRegister) {
          const emailCheck = validateEmail(studentEmail);
          if (!emailCheck.valid) {
            setFormError(emailCheck.message);
            return;
          }
          if (studentPassword.trim().length < 4) {
            setFormError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
            return;
          }
          const mobCheck = validateBDMobile(studentMobile);
          if (!mobCheck.valid) {
            setFormError(mobCheck.message);
            return;
          }
          const nameCheck = validateStudentName(studentName);
          if (!nameCheck.valid) {
            setFormError(nameCheck.message);
            return;
          }
          if (!studentDistrict.trim()) {
            setFormError('অনুগ্রহ করে আপনার ডিপার্টমেন্ট (Department) নির্বাচন করুন।');
            return;
          }

          activeStudent = await registerStudent({
            mobile: mobCheck.value,
            password: studentPassword.trim(),
            studentName: nameCheck.value,
            department: studentDistrict.trim(),
            email: emailCheck.value,
            examId: selectedExam.id,
            examTitle: selectedExam.title,
          });
        } else {
          const emailCheck = validateEmail(studentEmail);
          if (!emailCheck.valid) {
            setFormError(emailCheck.message);
            return;
          }

          let userMetadata = {};
          if (!isAlreadyVerifiedForSync) {
            if (otpCode.trim().length < 6) {
              setFormError('ইমেইলে পাওয়া ৬ ডিজিটের OTP কোডটি লিখুন।');
              return;
            }
            if (authMode === 'login' && studentPassword.trim().length < 4) {
              setFormError('নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
              return;
            }
            if (!isSupabaseConfigured || !supabase) {
              setFormError('OTP ভেরিফাই করার জন্য Supabase কানেকশন প্রয়োজন।');
              return;
            }

            const { data: verifyData, error: verifyErr } = await supabase.auth.verifyOtp({
              email: emailCheck.value,
              token: otpCode.trim(),
              type: 'email',
            });
            if (verifyErr) {
              setFormError('OTP কোডটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে। আবার চেষ্টা করুন।');
              return;
            }
            userMetadata = verifyData?.user?.user_metadata || {};
          }

          if (authMode === 'login') {
            try {
              activeStudent = await resetStudentPasswordWithOtp({
                email: emailCheck.value,
                newPassword: studentPassword.trim(),
              });
            } catch (resetErr) {
              const msg = resetErr?.message || '';
              if (msg.includes('কোনো অ্যাকাউন্ট পাওয়া যায়নি')) {
                setEmailVerifiedForSync(emailCheck.value);
                setAuthMode('register');
                setLoginMethod('password');
                setOtpSent(false);
                setOtpCode('');
                setOtpInfo(
                  'আপনার জিমেইল যাচাই সম্পন্ন হয়েছে ✓। পূর্বে মোবাইল দিয়ে নিবন্ধন করে থাকলে সেই মোবাইল নম্বর, নাম, ডিপার্টমেন্ট ও পাসওয়ার্ড দিয়ে অ্যাকাউন্ট সিঙ্ক করুন।'
                );
                return;
              }
              throw resetErr;
            }
          } else {
            const mobCheck = validateBDMobile(studentMobile);
            if (!mobCheck.valid) {
              setFormError(mobCheck.message);
              return;
            }
            const nameCheck = validateStudentName(studentName);
            if (!nameCheck.valid) {
              setFormError(nameCheck.message);
              return;
            }
            if (!studentDistrict.trim()) {
              setFormError('অনুগ্রহ করে আপনার ডিপার্টমেন্ট (Department) নির্বাচন করুন।');
              return;
            }

            const syncRes = await syncStudentWithEmailOtp({
              email: emailCheck.value,
              mobile: mobCheck.value,
              studentName: nameCheck.value,
              department: studentDistrict.trim(),
              examId: selectedExam.id,
              examTitle: selectedExam.title,
              userMetadata,
            });
            activeStudent = syncRes.student;
          }
        }

        setStudentPassword('');
        setOtpCode('');
        setOtpSent(false);
        setOtpInfo('');
        setEmailVerifiedForSync('');
        setLoginMethod('password');
        if (onAuthenticatedStudent) {
          onAuthenticatedStudent(activeStudent);
        }
      }

      // Enforce 1-attempt-per-student lock via full database check
      const hasSubmittedBefore = await checkStudentExamAttempt(selectedExam.id, {
        role,
        studentAccount: activeStudent,
      });
      if (hasSubmittedBefore) {
        setAlreadyTaken(true);
        setFormError(
          'আপনি ইতিমধ্যেই এই পরীক্ষায় অংশগ্রহণ করেছেন। একজন পরীক্ষার্থী একটি পরীক্ষা ১ বারই দিতে পারবে।'
        );
        return;
      }

      setStudentName(activeStudent.studentName);
      setStudentMobile(activeStudent.mobile);

      const qList = [...selectedExam.questions];
      if (shuffleQuestions) {
        for (let i = qList.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [qList[i], qList[j]] = [qList[j], qList[i]];
        }
      }
      const durationSecs = Math.round(
        (selectedExam.durationMinutes || selectedExam.questions.length * 0.5) * 60
      );
      const targetEnd = Date.now() + durationSecs * 1000;
      setActiveQuestions(qList);
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setElapsedSeconds(0);
      setEndTimestamp(targetEnd);
      setSecondsLeft(durationSecs);
      setResumedBanner(false);
      setReviewFilter('all');
      setSaveError('');
      setStage('running');
    } catch (err) {
      setFormError(err?.message || 'পরীক্ষা শুরু করা যায়নি। পুনরায় চেষ্টা করুন।');
    } finally {
      setSubmittingStart(false);
    }
  };

  const selectOption = (qIdx, optIdx) => {
    if (examMode === 'practice' && answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const clearOption = (qIdx) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qIdx];
      return copy;
    });
  };

  const toggleFlag = (qIdx) => {
    setFlagged((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }));
  };

  const handleDownloadCSV = () => {
    const csv = exportExamToCSV(selectedExam);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedExam.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resultMetrics = useMemo(
    () => computeResultMetrics(activeQuestions, answers, selectedExam, negativeMark),
    [activeQuestions, answers, selectedExam, negativeMark]
  );

  if (stage === 'setup') {
    return (
      <ExamSetupView
        exams={exams}
        selectedExam={selectedExam}
        onSelectExam={handleSelectExam}
        onDownloadCSV={handleDownloadCSV}
        studentAccount={studentAccount}
        authMode={authMode}
        setAuthMode={setAuthMode}
        loginMethod={loginMethod}
        setLoginMethod={setLoginMethod}
        studentMobile={studentMobile}
        setStudentMobile={setStudentMobile}
        studentPassword={studentPassword}
        setStudentPassword={setStudentPassword}
        otpCode={otpCode}
        setOtpCode={setOtpCode}
        studentName={studentName}
        setStudentName={setStudentName}
        studentDistrict={studentDistrict}
        setStudentDistrict={setStudentDistrict}
        studentEmail={studentEmail}
        setStudentEmail={setStudentEmail}
        otpSent={otpSent}
        setOtpSent={setOtpSent}
        otpLoading={otpLoading}
        otpInfo={otpInfo}
        setOtpInfo={setOtpInfo}
        otpCooldownSec={otpCooldownSec}
        emailVerifiedForSync={emailVerifiedForSync}
        onSendOtp={handleSendExamOtp}
        formError={formError}
        setFormError={setFormError}
        examMode={examMode}
        setExamMode={setExamMode}
        shuffleQuestions={shuffleQuestions}
        setShuffleQuestions={setShuffleQuestions}
        alreadyTaken={alreadyTaken}
        checkingAttempt={checkingAttempt}
        submittingStart={submittingStart}
        nowMs={nowMs}
        scheduleStatus={scheduleStatus}
        isTeacher={role === 'teacher'}
        onStartExam={handleStartExam}
      />
    );
  }

  if (stage === 'running') {
    return (
      <ExamRunnerView
        selectedExam={selectedExam}
        activeQuestions={activeQuestions}
        currentIdx={currentIdx}
        setCurrentIdx={setCurrentIdx}
        answers={answers}
        flagged={flagged}
        negativeMark={negativeMark}
        examMode={examMode}
        secondsLeft={secondsLeft}
        resumedBanner={resumedBanner}
        onSelectOption={selectOption}
        onClearOption={clearOption}
        onToggleFlag={toggleFlag}
        onFinishExam={finishExam}
      />
    );
  }

  return (
    <ExamResultView
      selectedExam={selectedExam}
      studentName={studentAccount?.studentName || studentName || 'শিক্ষার্থী'}
      studentEmail={studentAccount?.email || studentEmail || ''}
      activeQuestions={activeQuestions}
      answers={answers}
      negativeMark={negativeMark}
      elapsedSeconds={elapsedSeconds}
      resultMetrics={resultMetrics}
      reviewFilter={reviewFilter}
      setReviewFilter={setReviewFilter}
      saveError={saveError}
      onReturnToSetup={() => setStage('setup')}
    />
  );
}
