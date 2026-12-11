const VALID_TABS = new Set([
  'home',
  'exam',
  'lged-written',
  'written-portal',
  'courses',
  'resources',
  'dashboard',
  'upload',
]);

/**
 * Parses window.location.hash into { tab, examId }.
 * Examples:
 *  - "" or "#/" or "#/home"       -> { tab: 'home', examId: null }
 *  - "#/exam"                     -> { tab: 'exam', examId: null }
 *  - "#/exam/caab-model-1"        -> { tab: 'exam', examId: 'caab-model-1' }
 *  - "#/courses"                  -> { tab: 'courses', examId: null }
 *  - "#/admin" or "#/upload"      -> { tab: 'upload', examId: null }
 */
export function parseHashRoute(hash = window.location.hash) {
  const cleaned = (hash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { tab: 'home', examId: null };
  }

  // Ignore in-page anchor links like #all-exams
  if (cleaned === 'all-exams') {
    return { tab: 'home', examId: null };
  }

  const [rawSegment, rawParam] = cleaned.split('/');
  const segment = rawSegment === 'admin' ? 'upload' : rawSegment;

  if (!VALID_TABS.has(segment)) {
    return { tab: 'home', examId: null };
  }

  return {
    tab: segment,
    examId:
      (segment === 'exam' || segment === 'written-portal') && rawParam
        ? decodeURIComponent(rawParam)
        : null,
  };
}

export function buildHashUrl(tab, examId = null) {
  const routeTab = tab === 'upload' ? 'admin' : tab;
  if ((routeTab === 'exam' || routeTab === 'written-portal') && examId) {
    return `#/${routeTab}/${encodeURIComponent(examId)}`;
  }
  if (routeTab === 'home') {
    return '#/home';
  }
  return `#/${routeTab}`;
}

export function navigateHash(tab, examId = null) {
  const nextHash = buildHashUrl(tab, examId);
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  }
}

export function buildShareableExamUrl(examId) {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${buildHashUrl('exam', examId)}`;
}

export async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return ok;
}
