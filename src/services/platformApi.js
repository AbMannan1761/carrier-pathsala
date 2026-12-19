import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { normalizeExamQuestions } from '../utils/questionParser';

const TEACHER_TOKEN_KEY = 'cp_teacher_token';
const STUDENT_TOKEN_KEY = 'cp_student_token';

const LOCAL_KEYS = {
  teachers: 'cp_local_teachers_v2',
  students: 'cp_local_students_v2',
  exams: 'cp_custom_exams',
  forms: 'cp_google_forms',
  results: 'cp_exam_history',
  registrations: 'cp_registrations',
  resultPublished: 'cp_result_published',
  studentSession: 'cp_student_session_v2',
  teacherSession: 'cp_teacher_session_v2',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function formatDateBn(isoOrDate) {
  if (!isoOrDate) return new Date().toLocaleString('bn-BD');
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return d.toLocaleString('bn-BD');
}

function mapResultRow(r) {
  return {
    id: r.id,
    examId: r.examId ?? r.exam_id,
    examTitle: r.examTitle ?? r.exam_title,
    studentName: r.studentName ?? r.student_name,
    studentMobile: r.studentMobile ?? r.student_mobile ?? '',
    department: r.department ?? '',
    totalQuestions: Number(r.totalQuestions ?? r.total_questions ?? 0),
    correct: Number(r.correct ?? 0),
    wrong: Number(r.wrong ?? 0),
    skipped: Number(r.skipped ?? 0),
    negativeMark: Number(r.negativeMark ?? r.negative_mark ?? 0),
    penalty: Number(r.penalty ?? 0),
    netScore: Number(r.netScore ?? r.net_score ?? 0),
    totalPossible: Number(r.totalPossible ?? r.total_possible ?? 0),
    accuracy: Number(r.accuracy ?? 0),
    timeSpentSeconds: Number(r.timeSpentSeconds ?? r.time_spent_seconds ?? 0),
    date: r.date || formatDateBn(r.createdAt ?? r.created_at),
  };
}

function mapRegistrationRow(r) {
  return {
    id: r.id,
    examId: r.examId ?? r.exam_id,
    examTitle: r.examTitle ?? r.exam_title,
    studentName: r.studentName ?? r.student_name,
    mobile: r.mobile ?? '',
    email: r.email ?? '',
    district: r.district ?? r.department ?? '',
    department: r.department ?? r.district ?? '',
    date: r.date || formatDateBn(r.createdAt ?? r.created_at),
  };
}

function cleanRpcError(error) {
  if (!error) return 'অজানা ত্রুটি ঘটেছে।';
  const code = error.code || '';
  const msg = error.message || '';
  if (code === 'PGRST202' || code === '42883' || msg.includes('Could not find the function')) {
    return 'সিকিউরিটি আপডেটের জন্য Supabase SQL Editor-এ নতুন supabase-schema.sql ফাইলটি একবার Run করুন।';
  }
  return msg.replace(/^[A-Z_]+:\s*/, '') || 'সার্ভারে সংযোগ করা যায়নি।';
}

// Local-only password hashing using Web Crypto SHA-256 (never stores plaintext)
async function hashLocalPassword(plain, salt = '') {
  const text = `cp_v2:${salt}:${plain}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return (
      'sha256:' +
      Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    );
  }
  // Fallback deterministic encoding for non-secure contexts
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return `fb:${Math.abs(hash).toString(16)}`;
}

// Clean up legacy insecure localStorage keys that stored plaintext credentials
export function purgeLegacyInsecureStorage() {
  try {
    localStorage.removeItem('cp_teachers');
    localStorage.removeItem('cp_student_accounts');
    localStorage.removeItem('cp_student_account');
    localStorage.removeItem('cp_current_admin');
    localStorage.removeItem('cp_user_role');
  } catch {
    // Ignore
  }
}

export function getTeacherToken() {
  return localStorage.getItem(TEACHER_TOKEN_KEY) || '';
}

export function getStudentToken() {
  return localStorage.getItem(STUDENT_TOKEN_KEY) || '';
}

// ============================================================================
// Public Catalog & Status
// ============================================================================

export async function fetchInitialPublicData() {
  if (isSupabaseConfigured && supabase) {
    const [statusRes, examsRes, formsRes] = await Promise.all([
      supabase.rpc('cp_auth_status'),
      supabase.from('exams').select('*').order('created_at', { ascending: false }),
      supabase.from('google_forms').select('*').order('created_at', { ascending: false }),
    ]);

    let schemaNeedsUpgrade = false;
    let hasAdmin = true;
    let resultPublished = false;

    if (statusRes.error) {
      const code = statusRes.error.code || '';
      if (code === 'PGRST202' || code === '42883') {
        schemaNeedsUpgrade = true;
      }
    } else if (statusRes.data) {
      hasAdmin = Boolean(statusRes.data.hasAdmin);
      resultPublished = Boolean(statusRes.data.resultPublished);
    }

    const customExams =
      !examsRes.error && examsRes.data
        ? examsRes.data.map((row) => ({
            id: row.id,
            title: row.title,
            subtitle: row.subtitle,
            category: row.category,
            durationMinutes: row.duration_minutes,
            positiveMark: Number(row.positive_mark),
            negativeMark: Number(row.negative_mark),
            questions: normalizeExamQuestions(row.questions || []),
            isCustom: true,
          }))
        : [];

    const googleForms =
      !formsRes.error && formsRes.data
        ? formsRes.data.map((f) => ({
            id: f.id,
            title: f.title,
            url: f.url,
            embedUrl: f.embed_url,
          }))
        : [];

    return { hasAdmin, resultPublished, customExams, googleForms, schemaNeedsUpgrade };
  }

  // Local offline mode
  const localTeachers = readJson(LOCAL_KEYS.teachers, []);
  return {
    hasAdmin: localTeachers.length > 0,
    resultPublished: localStorage.getItem(LOCAL_KEYS.resultPublished) === 'true',
    customExams: readJson(LOCAL_KEYS.exams, []).map((ex) => ({
      ...ex,
      questions: normalizeExamQuestions(ex.questions || []),
    })),
    googleForms: readJson(LOCAL_KEYS.forms, []),
    schemaNeedsUpgrade: false,
  };
}

const PUBLIC_STATS_CACHE_KEY = 'cp_public_stats_cache_v1';
const PUBLIC_STATS_TTL_MS = 60_000; // 60s client-side TTL cache

export async function fetchAndRecordPublicStats() {
  let shouldIncrement = false;
  try {
    if (!sessionStorage.getItem('cp_visit_recorded')) {
      shouldIncrement = true;
      sessionStorage.setItem('cp_visit_recorded', '1');
    }
  } catch {
    shouldIncrement = false;
  }

  // Serve from client-side TTL cache if session visit was already recorded
  if (!shouldIncrement) {
    const cached = readJson(PUBLIC_STATS_CACHE_KEY, null);
    if (cached?.data && Date.now() - Number(cached.ts || 0) < PUBLIC_STATS_TTL_MS) {
      return cached.data;
    }
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_get_and_record_public_stats', {
      p_increment_visit: shouldIncrement,
    });
    if (!error && data) {
      const stats = {
        totalVisits: Number(data.totalVisits || 0),
        totalExamsTaken: Number(data.totalExamsTaken || 0),
        totalRegistrations: Number(data.totalRegistrations || 0),
      };
      writeJson(PUBLIC_STATS_CACHE_KEY, { ts: Date.now(), data: stats });
      return stats;
    }

    // Fallback count query if SQL RPC hasn't been executed yet
    try {
      const [examsRes, regsRes] = await Promise.all([
        supabase.from('exam_results').select('id', { count: 'exact', head: true }),
        supabase.from('examinee_registrations').select('id', { count: 'exact', head: true }),
      ]);
      const localVisits = Number(localStorage.getItem('cp_local_visits') || '0') + (shouldIncrement ? 1 : 0);
      if (shouldIncrement) localStorage.setItem('cp_local_visits', String(localVisits));
      return {
        totalVisits: localVisits,
        totalExamsTaken: Number(examsRes.count || 0),
        totalRegistrations: Number(regsRes.count || 0),
      };
    } catch {
      // Fall through to local
    }
  }

  const localVisits =
    Number(localStorage.getItem('cp_local_visits') || '0') + (shouldIncrement ? 1 : 0);
  if (shouldIncrement) {
    try {
      localStorage.setItem('cp_local_visits', String(localVisits));
    } catch {
      // Ignore
    }
  }
  const results = readJson(LOCAL_KEYS.results, []);
  const regs = readJson(LOCAL_KEYS.registrations, []);
  return {
    totalVisits: localVisits,
    totalExamsTaken: results.length,
    totalRegistrations: regs.length,
  };
}

// ============================================================================
// Session Restoration & Logout
// ============================================================================

export async function restoreSessions() {
  const teacherToken = getTeacherToken();
  const studentToken = getStudentToken();

  if (isSupabaseConfigured && supabase) {
    let teacher = null;
    let student = null;

    if (teacherToken) {
      const { data, error } = await supabase.rpc('cp_verify_session', { p_token: teacherToken });
      if (!error && data?.valid && data.role === 'teacher') {
        teacher = {
          userId: data.userId,
          name: data.name,
          isPrimary: Boolean(data.isPrimary),
        };
      } else {
        localStorage.removeItem(TEACHER_TOKEN_KEY);
      }
    }

    if (studentToken) {
      const { data, error } = await supabase.rpc('cp_verify_session', { p_token: studentToken });
      if (!error && data?.valid && data.role === 'student') {
        student = {
          userId: data.userId,
          studentName: data.studentName,
          mobile: data.mobile,
          department: data.department || '',
          district: data.district || data.department || '',
          email: data.email || '',
        };
      } else {
        localStorage.removeItem(STUDENT_TOKEN_KEY);
      }
    }

    if (!student) {
      const { data: authData } = await supabase.auth.getUser();
      const meta = authData?.user?.user_metadata;
      if (authData?.user?.email && meta?.studentName) {
        student = {
          userId: meta.mobile || authData.user.email,
          studentName: meta.studentName,
          mobile: meta.mobile || '',
          department: meta.department || '',
          district: meta.district || meta.department || '',
          email: authData.user.email,
        };
      }
    }

    return { teacher, student };
  }

  return {
    teacher: readJson(LOCAL_KEYS.teacherSession, null),
    student: readJson(LOCAL_KEYS.studentSession, null),
  };
}

export async function logoutTeacherSession() {
  const token = getTeacherToken();
  localStorage.removeItem(TEACHER_TOKEN_KEY);
  localStorage.removeItem(LOCAL_KEYS.teacherSession);
  if (isSupabaseConfigured && supabase) {
    if (token) {
      await supabase.rpc('cp_logout_session', { p_token: token });
    }
    await supabase.auth.signOut().catch(() => {});
  }
}

export async function logoutStudentSession() {
  const token = getStudentToken();
  localStorage.removeItem(STUDENT_TOKEN_KEY);
  localStorage.removeItem(LOCAL_KEYS.studentSession);
  if (isSupabaseConfigured && supabase) {
    if (token) {
      await supabase.rpc('cp_logout_session', { p_token: token });
    }
    await supabase.auth.signOut().catch(() => {});
  }
}

// ============================================================================
// Teacher Authentication & Bootstrap
// ============================================================================

export async function bootstrapPrimaryAdmin({ userId, password, name }) {
  const uid = (userId || '').trim();
  const pwd = (password || '').trim();
  const displayName = (name || 'প্রধান অ্যাডমিন').trim();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_bootstrap_admin', {
      p_user_id: uid,
      p_password: pwd,
      p_name: displayName,
    });
    if (error) throw new Error(cleanRpcError(error));
    if (data?.token) {
      localStorage.setItem(TEACHER_TOKEN_KEY, data.token);
    }
    return {
      userId: data.userId,
      name: data.name,
      isPrimary: true,
    };
  }

  // Local mode
  const existing = readJson(LOCAL_KEYS.teachers, []);
  if (existing.length > 0) {
    throw new Error('প্রধান অ্যাডমিন ইতিমধ্যেই তৈরি করা আছে।');
  }
  if (uid.length < 3) throw new Error('ইউজার আইডি কমপক্ষে ৩ অক্ষরের হতে হবে।');
  if (pwd.length < 6) throw new Error('অ্যাডমিন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');

  const passwordHash = await hashLocalPassword(pwd, uid);
  const admin = { userId: uid, name: displayName, passwordHash, isPrimary: true };
  writeJson(LOCAL_KEYS.teachers, [admin]);
  const session = { userId: uid, name: displayName, isPrimary: true };
  writeJson(LOCAL_KEYS.teacherSession, session);
  return session;
}

export async function loginTeacher({ userId, password }) {
  const uid = (userId || '').trim();
  const pwd = (password || '').trim();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_login_teacher', {
      p_user_id: uid,
      p_password: pwd,
    });
    if (error) throw new Error(cleanRpcError(error));
    if (data?.token) {
      localStorage.setItem(TEACHER_TOKEN_KEY, data.token);
    }
    return {
      userId: data.userId,
      name: data.name,
      isPrimary: Boolean(data.isPrimary),
    };
  }

  const teachers = readJson(LOCAL_KEYS.teachers, []);
  const matched = teachers.find((t) => t.userId === uid);
  if (!matched) {
    throw new Error('ভুল ইউজার আইডি অথবা পাসওয়ার্ড! শুধুমাত্র অনুমোদিত শিক্ষক/অ্যাডমিন প্রবেশ করতে পারবেন।');
  }
  const hashed = await hashLocalPassword(pwd, uid);
  if (matched.passwordHash !== hashed) {
    throw new Error('ভুল ইউজার আইডি অথবা পাসওয়ার্ড! শুধুমাত্র অনুমোদিত শিক্ষক/অ্যাডমিন প্রবেশ করতে পারবেন।');
  }
  const session = { userId: matched.userId, name: matched.name, isPrimary: Boolean(matched.isPrimary) };
  writeJson(LOCAL_KEYS.teacherSession, session);
  return session;
}

// ============================================================================
// Student Authentication
// ============================================================================

export async function registerStudent({
  mobile,
  password,
  studentName,
  department,
  email = '',
  examId = 'account-signup',
  examTitle = 'অ্যাকাউন্ট নিবন্ধন',
}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_register_student', {
      p_mobile: mobile,
      p_password: password,
      p_student_name: studentName,
      p_department: department,
      p_email: email,
      p_exam_id: examId,
      p_exam_title: examTitle,
    });
    if (error) throw new Error(cleanRpcError(error));
    if (data?.token) {
      localStorage.setItem(STUDENT_TOKEN_KEY, data.token);
    }
    return {
      userId: data.userId,
      studentName: data.studentName,
      mobile: data.mobile,
      department: data.department,
      district: data.district,
      email: data.email || '',
    };
  }

  const students = readJson(LOCAL_KEYS.students, []);
  if (students.some((s) => s.mobile === mobile || s.userId === mobile)) {
    throw new Error('এই মোবাইল নম্বরে ইতিমধ্যেই অ্যাকাউন্ট রয়েছে! অনুগ্রহ করে "লগইন" ট্যাব থেকে প্রবেশ করুন।');
  }
  const passwordHash = await hashLocalPassword(password, mobile);
  const newStudent = {
    userId: mobile,
    studentName,
    mobile,
    department,
    district: department,
    email,
    passwordHash,
  };
  writeJson(LOCAL_KEYS.students, [newStudent, ...students]);

  const regs = readJson(LOCAL_KEYS.registrations, []);
  if (!regs.some((r) => r.mobile === mobile)) {
    const reg = {
      id: Date.now(),
      examId,
      examTitle,
      studentName,
      mobile,
      email,
      district: department,
      department,
      date: formatDateBn(new Date()),
    };
    writeJson(LOCAL_KEYS.registrations, [reg, ...regs]);
  }

  const session = { userId: mobile, studentName, mobile, department, district: department, email };
  writeJson(LOCAL_KEYS.studentSession, session);
  return session;
}

export async function loginStudent({ identifier, mobile, password }) {
  const rawId = (identifier || mobile || '').trim();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_login_student', {
      p_mobile: rawId,
      p_password: password,
    });
    if (error) throw new Error(cleanRpcError(error));
    if (data?.token) {
      localStorage.setItem(STUDENT_TOKEN_KEY, data.token);
    }
    return {
      userId: data.userId,
      studentName: data.studentName,
      mobile: data.mobile,
      department: data.department,
      district: data.district,
      email: data.email || '',
    };
  }

  const students = readJson(LOCAL_KEYS.students, []);
  const normEmail = rawId.toLowerCase();
  const matched = students.find(
    (s) =>
      (s.email || '').trim().toLowerCase() === normEmail ||
      s.userId === rawId ||
      s.mobile === rawId
  );
  if (!matched) {
    throw new Error('এই জিমেইল বা মোবাইল নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি। নতুন অ্যাকাউন্ট তৈরি করুন।');
  }
  const hashed = await hashLocalPassword(password, matched.mobile || matched.userId);
  if (matched.passwordHash !== hashed) {
    throw new Error('পাসওয়ার্ড ভুল হয়েছে! সঠিক পাসওয়ার্ড দিন অথবা OTP দিয়ে লগইন করুন।');
  }
  const session = {
    userId: matched.userId,
    studentName: matched.studentName,
    mobile: matched.mobile,
    department: matched.department || matched.district || '',
    district: matched.district || matched.department || '',
    email: matched.email || '',
  };
  writeJson(LOCAL_KEYS.studentSession, session);
  return session;
}

export async function syncStudentWithEmailOtp({
  email,
  mobile = '',
  studentName = '',
  department = '',
  examId = 'account-signup',
  examTitle = 'অ্যাকাউন্ট নিবন্ধন',
  userMetadata = {},
}) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const cleanMobile = (mobile || '').trim();
  const cleanName = (studentName || '').trim();
  const cleanDept = (department || '').trim();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_sync_student_email_otp', {
      p_email: normalizedEmail,
      p_mobile: cleanMobile,
      p_student_name: cleanName,
      p_department: cleanDept,
      p_exam_id: examId,
      p_exam_title: examTitle,
    });

    if (!error && data) {
      if (data.found === false) {
        return { found: false, needsSync: true };
      }
      if (data.token) {
        localStorage.setItem(STUDENT_TOKEN_KEY, data.token);
      }
      const student = {
        userId: data.userId,
        studentName: data.studentName,
        mobile: data.mobile,
        department: data.department || data.district || '',
        district: data.district || data.department || '',
        email: data.email || normalizedEmail,
      };
      await supabase.auth
        .updateUser({
          data: {
            studentName: student.studentName,
            mobile: student.mobile,
            department: student.department,
            district: student.district,
          },
        })
        .catch(() => {});
      writeJson(LOCAL_KEYS.studentSession, student);
      return { found: true, student };
    }

    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  // Fallback when Supabase RPC is not yet deployed or running offline
  const students = readJson(LOCAL_KEYS.students, []);
  const matched = students.find(
    (s) =>
      (s.email || '').trim().toLowerCase() === normalizedEmail ||
      (cleanMobile && (s.mobile === cleanMobile || s.userId === cleanMobile))
  );

  const resolvedName = cleanName || userMetadata.studentName || matched?.studentName || '';
  const resolvedMobile = cleanMobile || userMetadata.mobile || matched?.mobile || '';
  const resolvedDept =
    cleanDept || userMetadata.department || matched?.department || matched?.district || '';

  if (!resolvedName && !resolvedMobile) {
    return { found: false, needsSync: true };
  }

  if (matched) {
    const updatedStudents = students.map((s) =>
      s.userId === matched.userId
        ? {
            ...s,
            email: normalizedEmail,
            studentName: resolvedName || s.studentName,
            department: resolvedDept || s.department,
          }
        : s
    );
    writeJson(LOCAL_KEYS.students, updatedStudents);
  } else if (resolvedMobile && resolvedName && resolvedDept) {
    const created = await registerStudent({
      mobile: resolvedMobile,
      password: `otp-${Date.now()}`,
      studentName: resolvedName,
      department: resolvedDept,
      email: normalizedEmail,
      examId,
      examTitle,
    });
    return { found: true, student: created };
  } else {
    return { found: false, needsSync: true };
  }

  const session = {
    userId: resolvedMobile || normalizedEmail,
    studentName: resolvedName,
    mobile: resolvedMobile,
    department: resolvedDept,
    district: userMetadata.district || resolvedDept,
    email: normalizedEmail,
  };
  writeJson(LOCAL_KEYS.studentSession, session);
  return { found: true, student: session };
}

export async function resetStudentPasswordWithOtp({ email, newPassword }) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const cleanPwd = (newPassword || '').trim();

  if (cleanPwd.length < 4) {
    throw new Error('নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_reset_student_password_with_otp', {
      p_email: normalizedEmail,
      p_new_password: cleanPwd,
    });
    if (error) throw new Error(cleanRpcError(error));
    if (data?.token) {
      localStorage.setItem(STUDENT_TOKEN_KEY, data.token);
    }
    const student = {
      userId: data.userId,
      studentName: data.studentName,
      mobile: data.mobile,
      department: data.department || data.district || '',
      district: data.district || data.department || '',
      email: data.email || normalizedEmail,
    };
    writeJson(LOCAL_KEYS.studentSession, student);
    return student;
  }

  const students = readJson(LOCAL_KEYS.students, []);
  const idx = students.findIndex(
    (s) => (s.email || '').trim().toLowerCase() === normalizedEmail
  );
  if (idx === -1) {
    throw new Error('এই জিমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি। নতুন অ্যাকাউন্ট তৈরি করুন।');
  }
  const matched = students[idx];
  const passwordHash = await hashLocalPassword(cleanPwd, matched.mobile || matched.userId);
  const updated = [...students];
  updated[idx] = { ...matched, passwordHash };
  writeJson(LOCAL_KEYS.students, updated);

  const session = {
    userId: matched.userId,
    studentName: matched.studentName,
    mobile: matched.mobile,
    department: matched.department || matched.district || '',
    district: matched.district || matched.department || '',
    email: matched.email || normalizedEmail,
  };
  writeJson(LOCAL_KEYS.studentSession, session);
  return session;
}

// ============================================================================
// Exam Attempts, Submissions & Student/Public Results
// ============================================================================

export async function checkStudentExamAttempt(examId, { role, studentAccount }) {
  if (role === 'teacher' || !studentAccount?.mobile || !examId) return false;

  if (isSupabaseConfigured && supabase) {
    const token = getStudentToken();
    if (!token) return false;
    const { data, error } = await supabase.rpc('cp_check_exam_attempt', {
      p_token: token,
      p_exam_id: examId,
    });
    if (error) return false;
    return Boolean(data);
  }

  const results = readJson(LOCAL_KEYS.results, []);
  return results.some((r) => r.examId === examId && r.studentMobile === studentAccount.mobile);
}

export async function submitExamResult(result, { role }) {
  if (isSupabaseConfigured && supabase) {
    const token = role === 'teacher' ? getTeacherToken() : getStudentToken();
    if (!token) {
      throw new Error('ফলাফল সেভ করতে অনুগ্রহ করে লগইন করুন।');
    }
    const { data, error } = await supabase.rpc('cp_submit_exam_result', {
      p_token: token,
      p_exam_id: result.examId,
      p_exam_title: result.examTitle,
      p_total_questions: result.totalQuestions,
      p_correct: result.correct,
      p_wrong: result.wrong,
      p_skipped: result.skipped,
      p_negative_mark: result.negativeMark,
      p_penalty: result.penalty,
      p_net_score: result.netScore,
      p_total_possible: result.totalPossible,
      p_accuracy: result.accuracy,
      p_time_spent_seconds: result.timeSpentSeconds || 0,
    });
    if (error) throw new Error(cleanRpcError(error));
    return mapResultRow(data);
  }

  const saved = mapResultRow({ ...result, id: result.id || Date.now() });
  const results = readJson(LOCAL_KEYS.results, []);
  writeJson(LOCAL_KEYS.results, [saved, ...results]);
  return saved;
}

export async function fetchMyResults({ limit = 50, offset = 0, studentAccount } = {}) {
  if (isSupabaseConfigured && supabase) {
    const token = getStudentToken();
    if (!token) return { totalCount: 0, items: [] };
    const { data, error } = await supabase.rpc('cp_get_my_results', {
      p_token: token,
      p_limit: limit,
      p_offset: offset,
    });
    if (error) throw new Error(cleanRpcError(error));
    return {
      totalCount: Number(data?.totalCount || 0),
      items: (data?.items || []).map(mapResultRow),
    };
  }

  const all = readJson(LOCAL_KEYS.results, []).map(mapResultRow);
  const mine = studentAccount
    ? all.filter(
        (r) =>
          (r.studentMobile && r.studentMobile === studentAccount.mobile) ||
          (!r.studentMobile && r.studentName === studentAccount.studentName)
      )
    : [];
  return {
    totalCount: mine.length,
    items: mine.slice(offset, offset + limit),
  };
}

export async function fetchPublishedMeritList({ examTitle = 'all', limit = 50, offset = 0 } = {}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_get_published_merit_list', {
      p_exam_title: examTitle,
      p_limit: limit,
      p_offset: offset,
    });
    if (error) throw new Error(cleanRpcError(error));
    return {
      published: Boolean(data?.published),
      totalCount: Number(data?.totalCount || 0),
      examTitles: data?.examTitles || [],
      items: (data?.items || []).map(mapResultRow),
    };
  }

  const published = localStorage.getItem(LOCAL_KEYS.resultPublished) === 'true';
  if (!published) {
    return { published: false, totalCount: 0, examTitles: [], items: [] };
  }
  const all = readJson(LOCAL_KEYS.results, []).map(mapResultRow);
  const examTitles = Array.from(new Set(all.map((r) => r.examTitle))).sort();
  const filtered = all
    .filter((r) => examTitle === 'all' || r.examTitle === examTitle)
    .sort((a, b) => {
      if (b.netScore !== a.netScore) return b.netScore - a.netScore;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return (a.timeSpentSeconds || 0) - (b.timeSpentSeconds || 0);
    });
  return {
    published: true,
    totalCount: filtered.length,
    examTitles,
    items: filtered.slice(offset, offset + limit),
  };
}

// ============================================================================
// Admin / Teacher Protected Operations
// ============================================================================

export async function adminListTeachers() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_list_teachers', {
      p_token: getTeacherToken(),
    });
    if (error) throw new Error(cleanRpcError(error));
    return data || [];
  }

  return readJson(LOCAL_KEYS.teachers, []).map(({ userId, name, isPrimary }) => ({
    userId,
    name,
    isPrimary: Boolean(isPrimary),
  }));
}

export async function adminAddTeacher({ userId, password, name }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_add_teacher', {
      p_token: getTeacherToken(),
      p_user_id: userId,
      p_password: password,
      p_name: name,
    });
    if (error) throw new Error(cleanRpcError(error));
    return data;
  }

  const teachers = readJson(LOCAL_KEYS.teachers, []);
  if (teachers.some((t) => t.userId === userId)) {
    throw new Error('এই ইউজার আইডি আগে থেকেই আছে!');
  }
  const passwordHash = await hashLocalPassword(password, userId);
  const added = { userId, name, passwordHash, isPrimary: false };
  writeJson(LOCAL_KEYS.teachers, [...teachers, added]);
  return { userId, name, isPrimary: false };
}

export async function adminDeleteTeacher(userId) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_delete_teacher', {
      p_token: getTeacherToken(),
      p_user_id: userId,
    });
    if (error) throw new Error(cleanRpcError(error));
    return true;
  }

  const teachers = readJson(LOCAL_KEYS.teachers, []);
  const target = teachers.find((t) => t.userId === userId);
  if (target?.isPrimary) {
    throw new Error('প্রধান অ্যাডমিন মুছে ফেলা যাবে না।');
  }
  writeJson(
    LOCAL_KEYS.teachers,
    teachers.filter((t) => t.userId !== userId)
  );
  return true;
}

export async function adminUpsertExam(exam) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_upsert_exam', {
      p_token: getTeacherToken(),
      p_id: exam.id,
      p_title: exam.title,
      p_subtitle: exam.subtitle || '',
      p_category: exam.category || 'সাধারণ',
      p_duration_minutes: Math.max(1, Math.round(Number(exam.durationMinutes) || 30)),
      p_positive_mark: Number(exam.positiveMark) || 1,
      p_negative_mark: Number(exam.negativeMark) || 0,
      p_questions: exam.questions,
    });
    if (error) throw new Error(cleanRpcError(error));
    return exam;
  }

  const exams = readJson(LOCAL_KEYS.exams, []);
  writeJson(LOCAL_KEYS.exams, [exam, ...exams.filter((e) => e.id !== exam.id)]);
  return exam;
}

export async function adminDeleteExam(examId) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_delete_exam', {
      p_token: getTeacherToken(),
      p_id: examId,
    });
    if (error) throw new Error(cleanRpcError(error));
    return true;
  }

  const exams = readJson(LOCAL_KEYS.exams, []);
  writeJson(
    LOCAL_KEYS.exams,
    exams.filter((e) => e.id !== examId)
  );
  return true;
}

export async function adminAddGoogleForm(form) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_add_google_form', {
      p_token: getTeacherToken(),
      p_id: form.id,
      p_title: form.title,
      p_url: form.url,
      p_embed_url: form.embedUrl,
    });
    if (error) throw new Error(cleanRpcError(error));
    return form;
  }

  const forms = readJson(LOCAL_KEYS.forms, []);
  writeJson(LOCAL_KEYS.forms, [form, ...forms]);
  return form;
}

export async function adminDeleteGoogleForm(formId) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_delete_google_form', {
      p_token: getTeacherToken(),
      p_id: formId,
    });
    if (error) throw new Error(cleanRpcError(error));
    return true;
  }

  const forms = readJson(LOCAL_KEYS.forms, []);
  writeJson(
    LOCAL_KEYS.forms,
    forms.filter((f) => f.id !== formId)
  );
  return true;
}

export async function adminSetResultPublished(published) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_set_result_published', {
      p_token: getTeacherToken(),
      p_published: Boolean(published),
    });
    if (error) throw new Error(cleanRpcError(error));
    return Boolean(published);
  }

  localStorage.setItem(LOCAL_KEYS.resultPublished, String(Boolean(published)));
  return Boolean(published);
}

export async function adminGetRegistrations({ search = '', limit = 50, offset = 0 } = {}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_get_registrations', {
      p_token: getTeacherToken(),
      p_search: search,
      p_limit: limit,
      p_offset: offset,
    });
    if (error) throw new Error(cleanRpcError(error));
    return {
      totalCount: Number(data?.totalCount || 0),
      items: (data?.items || []).map(mapRegistrationRow),
    };
  }

  const q = search.trim().toLowerCase();
  const all = readJson(LOCAL_KEYS.registrations, []).map(mapRegistrationRow);
  const filtered = q
    ? all.filter(
        (r) =>
          (r.studentName || '').toLowerCase().includes(q) ||
          (r.mobile || '').toLowerCase().includes(q) ||
          (r.department || '').toLowerCase().includes(q) ||
          (r.examTitle || '').toLowerCase().includes(q)
      )
    : all;
  return {
    totalCount: filtered.length,
    items: filtered.slice(offset, offset + limit),
  };
}

export async function adminClearRegistrations() {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_clear_registrations', {
      p_token: getTeacherToken(),
    });
    if (error) throw new Error(cleanRpcError(error));
    return true;
  }
  writeJson(LOCAL_KEYS.registrations, []);
  return true;
}

export async function adminResetStudentPassword({ identifier, newPassword }) {
  const rawId = (identifier || '').trim();
  const cleanPwd = (newPassword || '').trim();
  if (!rawId) {
    throw new Error('শিক্ষার্থীর মোবাইল নম্বর বা জিমেইল দিন।');
  }
  if (cleanPwd.length < 4) {
    throw new Error('নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_reset_student_password', {
      p_token: getTeacherToken(),
      p_identifier: rawId,
      p_new_password: cleanPwd,
    });
    if (error) throw new Error(cleanRpcError(error));
    return data;
  }

  const students = readJson(LOCAL_KEYS.students, []);
  const normEmail = rawId.toLowerCase();
  const idx = students.findIndex(
    (s) =>
      (s.email || '').trim().toLowerCase() === normEmail ||
      s.mobile === rawId ||
      s.userId === rawId
  );
  if (idx === -1) {
    throw new Error('এই মোবাইল বা জিমেইলে কোনো শিক্ষার্থী অ্যাকাউন্ট পাওয়া যায়নি।');
  }
  const matched = students[idx];
  const passwordHash = await hashLocalPassword(cleanPwd, matched.mobile || matched.userId);
  const updated = [...students];
  updated[idx] = { ...matched, passwordHash };
  writeJson(LOCAL_KEYS.students, updated);
  return {
    ok: true,
    studentName: matched.studentName,
    mobile: matched.mobile,
    email: matched.email || '',
  };
}

export async function adminGetResults({
  examTitle = 'all',
  search = '',
  limit = 50,
  offset = 0,
} = {}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_get_results', {
      p_token: getTeacherToken(),
      p_exam_title: examTitle,
      p_search: search,
      p_limit: limit,
      p_offset: offset,
    });
    if (error) throw new Error(cleanRpcError(error));
    return {
      totalCount: Number(data?.totalCount || 0),
      examTitles: data?.examTitles || [],
      items: (data?.items || []).map(mapResultRow),
    };
  }

  const q = search.trim().toLowerCase();
  const all = readJson(LOCAL_KEYS.results, []).map(mapResultRow);
  const examTitles = Array.from(new Set(all.map((r) => r.examTitle))).sort();
  const filtered = all
    .filter((r) => examTitle === 'all' || r.examTitle === examTitle)
    .filter(
      (r) =>
        !q ||
        (r.studentName || '').toLowerCase().includes(q) ||
        (r.studentMobile || '').toLowerCase().includes(q) ||
        (r.department || '').toLowerCase().includes(q)
    )
    .sort((a, b) => {
      if (b.netScore !== a.netScore) return b.netScore - a.netScore;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return (a.timeSpentSeconds || 0) - (b.timeSpentSeconds || 0);
    });

  return {
    totalCount: filtered.length,
    examTitles,
    items: filtered.slice(offset, offset + limit),
  };
}

export async function adminClearResults() {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_clear_results', {
      p_token: getTeacherToken(),
    });
    if (error) throw new Error(cleanRpcError(error));
    return true;
  }
  writeJson(LOCAL_KEYS.results, []);
  return true;
}

const COURSE_ENROLLMENTS_KEY = 'cp_course_enrollments_v1';

export async function submitCourseEnrollment({
  courseId = 'lged-hed-written',
  courseTitle = 'LGED / HED লিখিত অনলাইন মডেল পরীক্ষা (৮টি পরীক্ষা)',
  studentName,
  mobile,
  email,
  trxId,
  paymentNumber,
}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_submit_course_enrollment', {
      p_course_id: courseId,
      p_course_title: courseTitle,
      p_student_name: studentName,
      p_mobile: mobile,
      p_email: email,
      p_trx_id: trxId,
      p_payment_number: paymentNumber,
    });
    if (!error && data) {
      return {
        ...data,
        date: formatDateBn(data.createdAt),
      };
    }
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  const existing = readJson(COURSE_ENROLLMENTS_KEY, []);
  const row = {
    id: Date.now(),
    courseId,
    courseTitle,
    studentName: studentName.trim(),
    mobile: mobile.trim(),
    email: email.trim().toLowerCase(),
    trxId: trxId.trim().toUpperCase(),
    paymentNumber: paymentNumber.trim(),
    date: formatDateBn(new Date()),
  };
  writeJson(COURSE_ENROLLMENTS_KEY, [row, ...existing]);
  return row;
}

export async function adminGetCourseEnrollments({ search = '', limit = 50, offset = 0 } = {}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_get_course_enrollments', {
      p_token: getTeacherToken(),
      p_search: search,
      p_limit: limit,
      p_offset: offset,
    });
    if (!error && data) {
      return {
        totalCount: Number(data?.totalCount || 0),
        items: (data?.items || []).map((r) => ({
          ...r,
          date: formatDateBn(r.createdAt),
        })),
      };
    }
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  const all = readJson(COURSE_ENROLLMENTS_KEY, []);
  const q = search.trim().toLowerCase();
  const filtered = q
    ? all.filter(
        (r) =>
          (r.studentName || '').toLowerCase().includes(q) ||
          (r.mobile || '').toLowerCase().includes(q) ||
          (r.email || '').toLowerCase().includes(q) ||
          (r.trxId || '').toLowerCase().includes(q) ||
          (r.paymentNumber || '').toLowerCase().includes(q)
      )
    : all;
  return {
    totalCount: filtered.length,
    items: filtered.slice(offset, offset + limit),
  };
}

export async function adminClearCourseEnrollments() {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_clear_course_enrollments', {
      p_token: getTeacherToken(),
    });
    if (error) throw new Error(cleanRpcError(error));
    return true;
  }
  writeJson(COURSE_ENROLLMENTS_KEY, []);
  return true;
}

const WRITTEN_EXAMS_KEY = 'cp_written_exams_v1';
const WRITTEN_SUBMISSIONS_KEY = 'cp_written_submissions_v1';

export const DEFAULT_WRITTEN_EXAMS = [
  {
    id: 'lged-w-1',
    modelNo: '০১',
    title: 'মডেল ০১: বাংলা + কনস্ট্রাকশন প্রসেস ও জিওটেকনিক্যাল',
    examDateLabel: '১৫ ডিসেম্বর ২০২৬ (মঙ্গলবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2026-12-15T19:00:00+06:00',
    endTimeISO: '2026-12-16T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
  {
    id: 'lged-w-2',
    modelNo: '০২',
    title: 'মডেল ০২: বাংলা + স্ট্রাকচারাল মেকানিক্স ও SOM',
    examDateLabel: '২৩ ডিসেম্বর ২০২৬ (বুধবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2026-12-23T19:00:00+06:00',
    endTimeISO: '2026-12-24T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
  {
    id: 'lged-w-3',
    modelNo: '০৩',
    title: 'মডেল ০৩: ইংরেজি + সার্ভেয়িং ও এনভায়রনমেন্টাল',
    examDateLabel: '৩০ ডিসেম্বর ২০২৬ (বুধবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2026-12-30T19:00:00+06:00',
    endTimeISO: '2026-12-31T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
  {
    id: 'lged-w-4',
    modelNo: '০৪',
    title: 'মডেল ০৪: ইংরেজি + হাইড্রোলজি ও হাইড্রোলিক্স',
    examDateLabel: '৬ জানুয়ারি ২০২৭ (বুধবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2027-01-06T19:00:00+06:00',
    endTimeISO: '2027-01-07T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
  {
    id: 'lged-w-5',
    modelNo: '০৫',
    title: 'মডেল ০৫: সাধারণ জ্ঞান (বাংলাদেশ) + এস্টিমেটিং ও TOS',
    examDateLabel: '১৩ জানুয়ারি ২০২৭ (বুধবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2027-01-13T19:00:00+06:00',
    endTimeISO: '2027-01-14T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
  {
    id: 'lged-w-6',
    modelNo: '০৬',
    title: 'মডেল ০৬: সাধারণ জ্ঞান (আন্তর্জাতিক) + ম্যাটেরিয়ালস ও ফাউন্ডেশন',
    examDateLabel: '২০ জানুয়ারি ২০২৭ (বুধবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2027-01-20T19:00:00+06:00',
    endTimeISO: '2027-01-21T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
  {
    id: 'lged-w-7',
    modelNo: '০৭',
    title: 'মডেল ০৭: বিজ্ঞান, মুক্তিযুদ্ধ + ডিজাইন ও ট্রান্সপোর্টেশন',
    examDateLabel: '২৭ জানুয়ারি ২০২৭ (বুধবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2027-01-27T19:00:00+06:00',
    endTimeISO: '2027-01-28T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
  {
    id: 'lged-w-8',
    modelNo: '০৮',
    title: 'মডেল ০৮: পূর্ণাঙ্গ লিখিত মডেল টেস্ট (৫০ নম্বর)',
    examDateLabel: '৪ ফেব্রুয়ারি ২০২৭ (বৃহস্পতিবার) • সন্ধ্যা ৭:০০ – রাত ১২:০০',
    startTimeISO: '2027-02-04T19:00:00+06:00',
    endTimeISO: '2027-02-05T00:00:00+06:00',
    questionPdfUrl: '',
    questionPdfName: '',
  },
];

export async function uploadWrittenPdfFile(file, folder = 'submissions') {
  if (!file) throw new Error('অনুগ্রহ করে একটি PDF ফাইল নির্বাচন করুন।');
  const safeName = `${Date.now()}-${(file.name || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_')}`;

  if (isSupabaseConfigured && supabase) {
    try {
      const path = `${folder}/${safeName}`;
      const { error } = await supabase.storage.from('written-files').upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'application/pdf',
      });
      if (!error) {
        const { data: pub } = supabase.storage.from('written-files').getPublicUrl(path);
        if (pub?.publicUrl) {
          return { url: pub.publicUrl, name: file.name || safeName };
        }
      }
    } catch {
      // Fall through to Data URL fallback
    }
  }

  if (file.size > 2.5 * 1024 * 1024) {
    throw new Error('ফাইলটি ২.৫ MB-এর বেশি। অনুগ্রহ করে ছোট PDF আপলোড করুন বা Google Drive PDF লিংক দিন।');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('ফাইলটি পড়া যায়নি।'));
    reader.readAsDataURL(file);
  });
  return { url: dataUrl, name: file.name || safeName };
}

export async function adminVerifyCourseEnrollment(id) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_verify_course_enrollment', {
      p_token: getTeacherToken(),
      p_id: Number(id),
    });
    if (!error && data) {
      return { ...data, date: formatDateBn(data.createdAt) };
    }
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  const all = readJson(COURSE_ENROLLMENTS_KEY, []);
  let updatedRow = null;
  const next = all.map((r) => {
    if (r.id === id) {
      updatedRow = {
        ...r,
        status: 'verified',
        portalToken: r.portalToken || `cp_${Math.random().toString(36).slice(2, 12)}`,
        verifiedAt: new Date().toISOString(),
      };
      return updatedRow;
    }
    return r;
  });
  writeJson(COURSE_ENROLLMENTS_KEY, next);
  return updatedRow;
}

export async function adminDeleteCourseEnrollment(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cp_admin_delete_course_enrollment', {
      p_token: getTeacherToken(),
      p_id: Number(id),
    });
    if (!error) return true;
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  const all = readJson(COURSE_ENROLLMENTS_KEY, []);
  writeJson(
    COURSE_ENROLLMENTS_KEY,
    all.filter((r) => r.id !== id)
  );
  return true;
}

export async function adminListWrittenExams() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_list_written_exams', {
      p_token: getTeacherToken(),
    });
    if (!error && Array.isArray(data)) {
      const byId = new Map(data.map((x) => [x.id, x]));
      const merged = DEFAULT_WRITTEN_EXAMS.map((d) => ({ ...d, ...(byId.get(d.id) || {}) }));
      data.forEach((x) => {
        if (!DEFAULT_WRITTEN_EXAMS.some((d) => d.id === x.id)) merged.push(x);
      });
      return merged;
    }
  }
  const saved = readJson(WRITTEN_EXAMS_KEY, []);
  const byId = new Map(saved.map((x) => [x.id, x]));
  return DEFAULT_WRITTEN_EXAMS.map((d) => ({ ...d, ...(byId.get(d.id) || {}) }));
}

export async function adminUpsertWrittenExam(exam) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_upsert_written_exam', {
      p_token: getTeacherToken(),
      p_id: exam.id,
      p_model_no: exam.modelNo,
      p_title: exam.title,
      p_exam_date_label: exam.examDateLabel || '',
      p_start_time_iso: exam.startTimeISO,
      p_end_time_iso: exam.endTimeISO,
      p_question_pdf_url: exam.questionPdfUrl || '',
      p_question_pdf_name: exam.questionPdfName || '',
    });
    if (!error && data) return data;
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  const saved = readJson(WRITTEN_EXAMS_KEY, []);
  const next = [exam, ...saved.filter((x) => x.id !== exam.id)];
  writeJson(WRITTEN_EXAMS_KEY, next);
  return exam;
}

export async function adminGetWrittenSubmissions(writtenExamId = 'all') {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_get_written_submissions', {
      p_token: getTeacherToken(),
      p_written_exam_id: writtenExamId,
    });
    if (!error && Array.isArray(data)) {
      return data.map((s) => ({ ...s, date: formatDateBn(s.submittedAt) }));
    }
  }
  const all = readJson(WRITTEN_SUBMISSIONS_KEY, []);
  return (writtenExamId === 'all' ? all : all.filter((s) => s.writtenExamId === writtenExamId)).map(
    (s) => ({ ...s, date: formatDateBn(s.submittedAt) })
  );
}

export async function adminSaveWrittenEvaluation({
  submissionId,
  evaluatedPdfUrl = '',
  evaluatedPdfName = '',
  obtainedMarks,
  totalMarks = 50,
  teacherComment = '',
}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_save_written_evaluation', {
      p_token: getTeacherToken(),
      p_submission_id: Number(submissionId),
      p_evaluated_pdf_url: evaluatedPdfUrl || '',
      p_evaluated_pdf_name: evaluatedPdfName || '',
      p_obtained_marks: obtainedMarks !== '' && obtainedMarks !== null ? Number(obtainedMarks) : null,
      p_total_marks: Number(totalMarks) || 50,
      p_teacher_comment: teacherComment || '',
    });
    if (!error && data) {
      return { ...data, date: formatDateBn(data.submittedAt) };
    }
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (isMissingRpc) {
      throw new Error(
        'Supabase ডাটাবেসে মূল্যায়ন ফাংশন (cp_admin_save_written_evaluation) এখনো চালু নেই। অনুগ্রহ করে Supabase SQL Editor-এ আপডেট করা supabase-schema.sql একবার Run করুন।'
      );
    }
    if (error) {
      throw new Error(cleanRpcError(error));
    }
  }

  const all = readJson(WRITTEN_SUBMISSIONS_KEY, []);
  const next = all.map((s) =>
    s.id === submissionId
      ? {
          ...s,
          evaluatedPdfUrl,
          evaluatedPdfName,
          obtainedMarks: obtainedMarks !== '' && obtainedMarks !== null ? Number(obtainedMarks) : null,
          totalMarks: Number(totalMarks) || 50,
          teacherComment,
          evaluatedAt: new Date().toISOString(),
        }
      : s
  );
  writeJson(WRITTEN_SUBMISSIONS_KEY, next);
  const updated = next.find((s) => s.id === submissionId);
  return updated ? { ...updated, date: formatDateBn(updated.submittedAt) } : null;
}

export async function adminAddWrittenSubmission({
  writtenExamId,
  studentName,
  mobile,
  email,
  answerPdfUrl,
  answerPdfName,
}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_admin_add_written_submission', {
      p_token: getTeacherToken(),
      p_written_exam_id: writtenExamId,
      p_student_name: studentName,
      p_mobile: mobile,
      p_email: email,
      p_answer_pdf_url: answerPdfUrl,
      p_answer_pdf_name: answerPdfName,
    });
    if (!error && data) {
      return { ...data, date: formatDateBn(data.submittedAt) };
    }
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (isMissingRpc) {
      throw new Error(
        'Supabase ডাটাবেসে ম্যানুয়াল উত্তরপত্র ফাংশন (cp_admin_add_written_submission) এখনো চালু নেই। অনুগ্রহ করে Supabase SQL Editor-এ supabase-schema.sql একবার Run করুন।'
      );
    }
    if (error) {
      throw new Error(cleanRpcError(error));
    }
  }

  const all = readJson(WRITTEN_SUBMISSIONS_KEY, []);
  const row = {
    id: Date.now(),
    writtenExamId,
    studentName: studentName.trim(),
    mobile: mobile.trim(),
    email: email.trim().toLowerCase(),
    answerPdfUrl,
    answerPdfName,
    submittedAt: new Date().toISOString(),
  };
  writeJson(WRITTEN_SUBMISSIONS_KEY, [row, ...all]);
  return { ...row, date: formatDateBn(row.submittedAt) };
}

export async function fetchWrittenPortalState({ portalToken = '', identifier = '' }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_get_written_portal_state', {
      p_portal_token: portalToken,
      p_identifier: identifier,
    });
    if (!error && data) {
      if (data.found && data.status === 'verified') {
        const byId = new Map((data.exams || []).map((x) => [x.id, x]));
        const mergedExams = DEFAULT_WRITTEN_EXAMS.map((d) => ({
          ...d,
          ...(byId.get(d.id) || {}),
        }));
        (data.exams || []).forEach((x) => {
          if (!DEFAULT_WRITTEN_EXAMS.some((d) => d.id === x.id)) mergedExams.push(x);
        });
        return { ...data, exams: mergedExams };
      }
      return data;
    }
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  const all = readJson(COURSE_ENROLLMENTS_KEY, []);
  const norm = identifier.trim().toLowerCase();
  const enr = all.find(
    (r) =>
      (portalToken && r.portalToken === portalToken) ||
      (norm && ((r.email || '').toLowerCase() === norm || r.mobile === identifier.trim()))
  );
  if (!enr) return { found: false };
  if (enr.status !== 'verified') return { found: true, status: 'pending', enrollment: enr };

  const savedExams = readJson(WRITTEN_EXAMS_KEY, []);
  const byId = new Map(savedExams.map((x) => [x.id, x]));
  const now = Date.now();
  const exams = DEFAULT_WRITTEN_EXAMS.map((d) => {
    const merged = { ...d, ...(byId.get(d.id) || {}) };
    const startMs = new Date(merged.startTimeISO).getTime();
    const isRevealed = now >= startMs;
    return {
      ...merged,
      hasQuestion: Boolean(merged.questionPdfUrl),
      questionPdfUrl: isRevealed ? merged.questionPdfUrl : null,
      questionPdfName: isRevealed ? merged.questionPdfName : null,
    };
  });
  const subs = readJson(WRITTEN_SUBMISSIONS_KEY, []).filter((s) => s.enrollmentId === enr.id);
  return { found: true, status: 'verified', enrollment: enr, exams, submissions: subs };
}

export async function submitWrittenAnswer({
  portalToken,
  writtenExamId,
  answerPdfUrl,
  answerPdfName,
}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cp_submit_written_answer', {
      p_portal_token: portalToken,
      p_written_exam_id: writtenExamId,
      p_answer_pdf_url: answerPdfUrl,
      p_answer_pdf_name: answerPdfName,
    });
    if (!error && data) return data;
    const msg = error?.message || '';
    const isMissingRpc =
      error?.code === 'PGRST202' ||
      error?.code === '42883' ||
      msg.includes('Could not find the function');
    if (error && !isMissingRpc) {
      throw new Error(cleanRpcError(error));
    }
  }

  const allEnr = readJson(COURSE_ENROLLMENTS_KEY, []);
  const enr = allEnr.find((r) => r.portalToken === portalToken && r.status === 'verified');
  if (!enr) throw new Error('আপনার পোর্টালটি এখনো ভেরিফাইড নয়।');

  const subs = readJson(WRITTEN_SUBMISSIONS_KEY, []);
  if (subs.some((s) => s.enrollmentId === enr.id && s.writtenExamId === writtenExamId)) {
    throw new Error('আপনি ইতিমধ্যেই উত্তরপত্র আপলোড করেছেন।');
  }
  const newSub = {
    id: Date.now(),
    enrollmentId: enr.id,
    writtenExamId,
    studentName: enr.studentName,
    mobile: enr.mobile,
    email: enr.email,
    answerPdfUrl,
    answerPdfName,
    submittedAt: new Date().toISOString(),
  };
  writeJson(WRITTEN_SUBMISSIONS_KEY, [newSub, ...subs]);
  return newSub;
}
