import JSZip from 'jszip';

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

const BN_DIGITS = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function toEnglishDigits(str) {
  return (str || '').replace(/[০-৯]/g, (d) => BN_DIGITS[d] || d);
}

/**
 * Extracts plain text paragraphs from an MS Word (.docx) ArrayBuffer in-browser.
 */
export async function extractTextFromDocx(arrayBuffer) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('বৈধ .docx ফাইল নয়।');
  }
  const xmlText = await docXmlFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
  const paragraphs = xmlDoc.getElementsByTagName('w:p');
  const lines = [];
  for (let i = 0; i < paragraphs.length; i++) {
    const extractNode = (node) => {
      if (!node) return '';
      const name = node.nodeName;
      if (name === 'w:t' || name === 'm:t') {
        return node.textContent || '';
      }
      if (name === 'w:tab') {
        return ' ';
      }
      if (name === 'w:br' || name === 'w:cr') {
        return '\n';
      }
      if (name === 'm:f') {
        let num = '';
        let den = '';
        const ch = node.childNodes || [];
        for (let k = 0; k < ch.length; k++) {
          if (ch[k].nodeName === 'm:num') num = extractNode(ch[k]);
          if (ch[k].nodeName === 'm:den') den = extractNode(ch[k]);
        }
        return `${num}/${den}`;
      }
      if (name === 'm:sSup') {
        let base = '';
        let sup = '';
        const ch = node.childNodes || [];
        for (let k = 0; k < ch.length; k++) {
          if (ch[k].nodeName === 'm:e') base = extractNode(ch[k]);
          if (ch[k].nodeName === 'm:sup') sup = extractNode(ch[k]);
        }
        return `${base}^${sup}`;
      }
      if (name === 'm:sSub') {
        let base = '';
        let sub = '';
        const ch = node.childNodes || [];
        for (let k = 0; k < ch.length; k++) {
          if (ch[k].nodeName === 'm:e') base = extractNode(ch[k]);
          if (ch[k].nodeName === 'm:sub') sub = extractNode(ch[k]);
        }
        return `${base}_${sub}`;
      }
      if (name === 'm:rad') {
        let rad = '';
        const ch = node.childNodes || [];
        for (let k = 0; k < ch.length; k++) {
          if (ch[k].nodeName === 'm:e') rad = extractNode(ch[k]);
        }
        return `√(${rad})`;
      }
      let out = '';
      const children = node.childNodes || [];
      for (let c = 0; c < children.length; c++) {
        out += extractNode(children[c]);
      }
      return out;
    };

    const line = extractNode(paragraphs[i]);
    line.split(/\r?\n/).forEach((part) => {
      if (part.trim()) lines.push(part.trim());
    });
  }
  return lines.join('\n');
}

/**
 * Parses Bengali or English MCQ text formatted like:
 * 1. / ১. / ১। Question text
 * ক. / ক) / (ক) / A. Option 1
 * সঠিক উত্তর: খ / সঠিক উত্তরঃ (খ) / উত্তর: খ | ব্যাখ্যা: Optional explanation
 */
export function parseMCQText(rawText, defaultCategory = 'সাধারণ') {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const questions = [];
  let current = null;

  for (const line of lines) {
    // Question line: "1. ...", "১। ...", "(1) ...", "প্রশ্ন ১: ...", "Q1. ..."
    const qMatch = line.match(
      /^(?:প্রশ্ন\s*|Q\.?\s*)?\(?([0-9০-৯]+)\)?[.)।:]\s*(.+)$/i
    );
    if (qMatch) {
      if (current && current.options.length >= 2 && current.correctIndex >= 0) {
        questions.push(current);
      }
      current = {
        id: Number(toEnglishDigits(qMatch[1])) || questions.length + 1,
        question: qMatch[2].trim(),
        options: [],
        correctIndex: -1,
        explanation: '',
        category: defaultCategory,
      };
      continue;
    }

    // Answer line: "সঠিক উত্তর: খ", "উত্তর: খ", "Ans: B", or standalone "খ" after options
    const ansMatch =
      line.match(
        /^(?:সঠিক\s*)?(?:উত্তর|Ans(?:wer)?)\s*(?:[:：.\-]|ঃ)?\s*\(?([কখগঘABCDabcd])[.)]?\s*(.*)$/i
      ) ||
      (current && current.options.length >= 2 && current.correctIndex < 0
        ? line.match(/^\(?([কখগঘABCDabcd])\)?[.)।]?$/)
        : null);

    if (ansMatch && current) {
      const key = ansMatch[1];
      if (key in OPTION_MAP) {
        current.correctIndex = OPTION_MAP[key];
      }
      const rest = ansMatch[2] || '';
      const expParts = rest.split(/ব্যাখ্যা\s*(?:[:：]|ঃ)|Explanation\s*[:：]/i);
      if (expParts.length > 1) {
        current.explanation = expParts[1].trim();
      }
      continue;
    }

    // Option line: "ক. ...", "ক) ...", "(ক) ...", "A. ...", including multiple inline options
    const optMatch = line.match(/^\(?([কখগঘABCDabcd])[.)।:]\s*(.+)$/);
    if (optMatch && current) {
      const parts = line
        .split(/(?=(?:\([কখগঘBCD]\)|[খগঘ][.)।:]\s*|\s+[BCD][.)।:]\s+))/g)
        .map((p) => p.trim())
        .filter(Boolean);
      for (const part of parts) {
        const subOpt = part.match(/^\(?([কখগঘABCDabcd])[.)।:]\s*(.+)$/);
        if (subOpt) {
          current.options.push(subOpt[2].trim());
        }
      }
      continue;
    }
  }

  if (current && current.options.length >= 2 && current.correctIndex >= 0) {
    questions.push(current);
  }

  return questions;
}

/**
 * Splits any glued inline options in already-saved questions (e.g. "(x+2)(x-5)খ. (x-2)(x+5)")
 * into 4 separate clean options.
 */
export function normalizeExamQuestions(questions = []) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q) => {
    if (
      Number(q?.id) === 9 &&
      /^x2\s*=\s*হলে/i.test(String(q?.question || '').trim())
    ) {
      return {
        ...q,
        question: 'x² = 9 হলে x এর মান কত ?',
        options: ['±3', '3', '-3', '9'],
        correctIndex: 0,
        explanation: 'x² = 9 ⇒ x = ±√9 = ±3',
      };
    }

    const rawOpts = Array.isArray(q?.options) ? q.options : [];
    if (rawOpts.length >= 4) return q;

    const expanded = [];
    for (const opt of rawOpts) {
      const str = String(opt || '').trim();
      if (!str) continue;
      const parts = str
        .split(/(?=(?:\([কখগঘBCD]\)|[খগঘ][.)](?:\s+|$)|\s+[BCD][.)](?:\s+|$)))/g)
        .map((p) => p.replace(/^\(?[কখগঘABCDabcd][.)]\s*/, '').trim());
      for (const piece of parts) {
        if (piece) {
          expanded.push(piece);
        } else {
          expanded.push('(সমীকরণ অসম্পূর্ণ)');
        }
      }
    }

    if (expanded.length > rawOpts.length) {
      return { ...q, options: expanded };
    }
    return q;
  });
}

export function exportExamToCSV(exam) {
  const headers = [
    'ID',
    'Category',
    'Question',
    'Option A (ক)',
    'Option B (খ)',
    'Option C (গ)',
    'Option D (ঘ)',
    'Correct Option',
    'Explanation',
  ];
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
