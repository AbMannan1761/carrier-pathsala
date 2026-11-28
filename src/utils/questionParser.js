const OPTION_MAP = {
  'ক': 0,
  'খ': 1,
  'গ': 2,
  'ঘ': 3,
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  a: 0,
  b: 1,
  c: 2,
  d: 3,
};

/**
 * Parses Bengali or English MCQ text formatted like:
 * 1. Question text
 * ক. Option 1 (or ক) Option 1 or A. Option 1)
 * খ. Option 2
 * গ. Option 3
 * ঘ. Option 4
 * সঠিক উত্তর: খ. Option 2 | ব্যাখ্যা: Optional explanation
 */
export function parseMCQText(rawText, defaultCategory = 'সাধারণ') {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const questions = [];
  let current = null;

  for (const line of lines) {
    const qMatch = line.match(/^(\d+)[.)]\s*(.+)$/);
    if (qMatch) {
      if (current && current.options.length >= 2 && current.correctIndex >= 0) {
        questions.push(current);
      }
      current = {
        id: Number(qMatch[1]) || questions.length + 1,
        question: qMatch[2].trim(),
        options: [],
        correctIndex: -1,
        explanation: '',
        category: defaultCategory,
      };
      continue;
    }

    const optMatch = line.match(/^([কখগঘABCDabcd])[.)]\s*(.+)$/);
    if (optMatch && current) {
      current.options.push(optMatch[2].trim());
      continue;
    }

    const ansMatch = line.match(/^(?:সঠিক\s*)?(?:উত্তর|Answer)\s*[:：]\s*([কখগঘABCDabcd])[.)]?\s*(.*)$/i);
    if (ansMatch && current) {
      const key = ansMatch[1];
      if (key in OPTION_MAP) {
        current.correctIndex = OPTION_MAP[key];
      }
      const rest = ansMatch[2] || '';
      const expParts = rest.split(/ব্যাখ্যা\s*[:：]|Explanation\s*[:：]/i);
      if (expParts.length > 1) {
        current.explanation = expParts[1].trim();
      }
      continue;
    }
  }

  if (current && current.options.length >= 2 && current.correctIndex >= 0) {
    questions.push(current);
  }

  return questions;
}

export function exportExamToCSV(exam) {
  const headers = ['ID', 'Category', 'Question', 'Option A (ক)', 'Option B (খ)', 'Option C (গ)', 'Option D (ঘ)', 'Correct Option', 'Explanation'];
  const bnLetters = ['ক', 'খ', 'গ', 'ঘ'];
  const rows = exam.questions.map((q) => [
    q.id,
    q.category || '',
    `"${(q.question || '').replace(/"/g, '""')}"`,
    `"${(q.options[0] || '').replace(/"/g, '""')}"`,
    `"${(q.options[1] || '').replace(/"/g, '""')}"`,
    `"${(q.options[2] || '').replace(/"/g, '""')}"`,
    `"${(q.options[3] || '').replace(/"/g, '""')}"`,
    bnLetters[q.correctIndex] || '',
    `"${(q.explanation || '').replace(/"/g, '""')}"`,
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
