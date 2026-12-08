export const BN_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCountdownLong(ms) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const hms = `${String(h).padStart(2, '0')} ঘণ্টা : ${String(m).padStart(2, '0')} মিনিট : ${String(sec).padStart(2, '0')} সেকেন্ড`;
  return d > 0 ? `${d} দিন • ${hms}` : hms;
}

export function formatCountdownCompact(ms) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const hms = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return d > 0 ? `${d} দিন ${hms}` : hms;
}

export function getExamScheduleStatus(exam, nowMs = Date.now()) {
  const hasStart = Boolean(exam?.startTimeISO);
  const hasEnd = Boolean(exam?.endTimeISO);
  if (!hasStart && !hasEnd) {
    return { hasSchedule: false, phase: 'open', isLocked: false, remainingMs: 0 };
  }
  const startMs = hasStart ? new Date(exam.startTimeISO).getTime() : NaN;
  const endMs = hasEnd ? new Date(exam.endTimeISO).getTime() : NaN;

  if (hasStart && hasEnd && !Number.isNaN(startMs) && !Number.isNaN(endMs)) {
    if (nowMs < startMs) {
      return {
        hasSchedule: true,
        phase: 'upcoming',
        isLocked: true,
        remainingMs: startMs - nowMs,
        startMs,
        endMs,
      };
    }
    if (nowMs < endMs) {
      return {
        hasSchedule: true,
        phase: 'live',
        isLocked: false,
        remainingMs: endMs - nowMs,
        startMs,
        endMs,
      };
    }
    return {
      hasSchedule: true,
      phase: 'ended',
      isLocked: true,
      remainingMs: 0,
      startMs,
      endMs,
    };
  }

  if (hasEnd && !Number.isNaN(endMs)) {
    if (nowMs >= endMs) {
      return {
        hasSchedule: true,
        phase: 'ended',
        isLocked: true,
        remainingMs: 0,
        endMs,
      };
    }
    return {
      hasSchedule: true,
      phase: 'live',
      isLocked: false,
      remainingMs: endMs - nowMs,
      endMs,
    };
  }

  return { hasSchedule: false, phase: 'open', isLocked: false, remainingMs: 0 };
}

export function computeResultMetrics(activeQuestions, answers, selectedExam, negativeMark) {
  let correct = 0;
  let wrong = 0;
  let skipped = 0;

  activeQuestions.forEach((q, idx) => {
    const chosen = answers[idx];
    if (chosen === undefined) skipped += 1;
    else if (chosen === q.correctIndex) correct += 1;
    else wrong += 1;
  });

  const posMark = selectedExam?.positiveMark || 1;
  const positive = correct * posMark;
  const penalty = wrong * negativeMark;
  const net = Number((positive - penalty).toFixed(2));
  const maxScore = activeQuestions.length * posMark;
  const pct = maxScore > 0 ? Math.round((net / maxScore) * 100) : 0;
  const accuracy = activeQuestions.length ? Math.round((correct / activeQuestions.length) * 100) : 0;

  return {
    correct,
    wrong,
    skipped,
    positive,
    penalty: Number(penalty.toFixed(2)),
    net,
    maxScore,
    pct,
    accuracy,
  };
}
