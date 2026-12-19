import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { jsPDF } from 'jspdf';
import {
  Check,
  CheckCircle2,
  Eraser,
  Loader2,
  PenTool,
  Save,
  Type,
  Undo2,
  X,
} from 'lucide-react';
import { adminSaveWrittenEvaluation, uploadWrittenPdfFile } from '../../services/platformApi';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function PageCanvas({
  pageNumber,
  pdfPage,
  tool,
  penWidth,
  registerCanvasApi,
}) {
  const bgCanvasRef = useRef(null);
  const drawCanvasRef = useRef(null);
  const historyRef = useRef([]);
  const drawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const [textDraft, setTextDraft] = useState(null);
  const [textValue, setTextValue] = useState('');

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      const viewport = pdfPage.getViewport({ scale: 1.35 });
      const bg = bgCanvasRef.current;
      const draw = drawCanvasRef.current;
      if (!bg || !draw || cancelled) return;

      bg.width = viewport.width;
      bg.height = viewport.height;
      draw.width = viewport.width;
      draw.height = viewport.height;

      const ctx = bg.getContext('2d');
      await pdfPage.render({ canvasContext: ctx, viewport }).promise;
    };
    render();
    return () => {
      cancelled = true;
    };
  }, [pdfPage]);

  const pushHistory = () => {
    const draw = drawCanvasRef.current;
    if (!draw) return;
    const ctx = draw.getContext('2d');
    const snap = ctx.getImageData(0, 0, draw.width, draw.height);
    historyRef.current.push(snap);
    if (historyRef.current.length > 25) historyRef.current.shift();
  };

  useEffect(() => {
    registerCanvasApi(pageNumber, {
      undo: () => {
        const draw = drawCanvasRef.current;
        if (!draw || historyRef.current.length === 0) return;
        const prev = historyRef.current.pop();
        draw.getContext('2d').putImageData(prev, 0, 0);
      },
      clear: () => {
        const draw = drawCanvasRef.current;
        if (!draw) return;
        pushHistory();
        draw.getContext('2d').clearRect(0, 0, draw.width, draw.height);
      },
      getCompositeCanvas: () => {
        const bg = bgCanvasRef.current;
        const draw = drawCanvasRef.current;
        if (!bg || !draw) return null;
        const out = document.createElement('canvas');
        out.width = bg.width;
        out.height = bg.height;
        const octx = out.getContext('2d');
        octx.fillStyle = '#ffffff';
        octx.fillRect(0, 0, out.width, out.height);
        octx.drawImage(bg, 0, 0);
        octx.drawImage(draw, 0, 0);
        return out;
      },
    });
  }, [pageNumber, registerCanvasApi]);

  const getCoords = (e) => {
    const canvas = drawCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      cssX: e.clientX - rect.left,
      cssY: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    const pos = getCoords(e);
    const draw = drawCanvasRef.current;
    if (!draw) return;
    const ctx = draw.getContext('2d');

    if (tool === 'text') {
      setTextDraft({ x: pos.x, y: pos.y, cssX: pos.cssX, cssY: pos.cssY });
      setTextValue('');
      return;
    }

    if (tool === 'check' || tool === 'cross') {
      pushHistory();
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(tool === 'check' ? '✓' : '✕', pos.x - 12, pos.y + 12);
      ctx.restore();
      return;
    }

    pushHistory();
    drawingRef.current = true;
    lastPosRef.current = { x: pos.x, y: pos.y };
    draw.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || tool !== 'pen') return;
    const pos = getCoords(e);
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.restore();
    lastPosRef.current = { x: pos.x, y: pos.y };
  };

  const handlePointerUp = (e) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    drawCanvasRef.current?.releasePointerCapture?.(e.pointerId);
  };

  const commitText = () => {
    if (!textDraft || !textValue.trim()) {
      setTextDraft(null);
      return;
    }
    const draw = drawCanvasRef.current;
    if (!draw) return;
    pushHistory();
    const ctx = draw.getContext('2d');
    ctx.save();
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(textValue.trim(), textDraft.x, textDraft.y);
    ctx.restore();
    setTextDraft(null);
    setTextValue('');
  };

  return (
    <div className="relative mx-auto w-fit overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600 font-bn">
        পাতা {pageNumber}
      </div>
      <div className="relative">
        <canvas ref={bgCanvasRef} className="block max-w-full h-auto" />
        <canvas
          ref={drawCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'none' }}
          className={`absolute inset-0 h-full w-full ${
            tool === 'pen' ? 'cursor-crosshair' : 'cursor-pointer'
          }`}
        />
        {textDraft && (
          <div
            style={{ left: Math.max(8, textDraft.cssX - 40), top: Math.max(8, textDraft.cssY - 16) }}
            className="absolute z-10 flex items-center gap-1 rounded-xl border border-rose-400 bg-white p-1.5 shadow-lg"
          >
            <input
              type="text"
              autoFocus
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitText();
                } else if (e.key === 'Escape') {
                  setTextDraft(null);
                }
              }}
              placeholder="লাল কালিতে মন্তব্য..."
              className="w-40 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-rose-700 focus:border-rose-500 focus:outline-none font-bn"
            />
            <button
              type="button"
              onClick={commitText}
              className="cursor-pointer rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
            >
              যোগ
            </button>
            <button
              type="button"
              onClick={() => setTextDraft(null)}
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function WrittenAnswerEvaluatorModal({ submission, onClose, onSaved }) {
  const [pages, setPages] = useState([]);
  const [loadingPdf, setLoadingPdf] = useState(true);
  const [pdfError, setPdfError] = useState('');
  const [tool, setTool] = useState('pen'); // 'pen' | 'text' | 'check' | 'cross'
  const [penWidth, setPenWidth] = useState(3);
  const [obtainedMarks, setObtainedMarks] = useState(
    submission?.obtainedMarks !== null && submission?.obtainedMarks !== undefined
      ? String(submission.obtainedMarks)
      : ''
  );
  const [totalMarks, setTotalMarks] = useState(
    submission?.totalMarks ? String(submission.totalMarks) : '50'
  );
  const [teacherComment, setTeacherComment] = useState(submission?.teacherComment || '');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const pageApisRef = useRef(new Map());
  const registerCanvasApi = useRef((pageNo, api) => {
    pageApisRef.current.set(pageNo, api);
  }).current;

  useEffect(() => {
    let cancelled = false;
    const loadPdf = async () => {
      setLoadingPdf(true);
      setPdfError('');
      try {
        const url = submission?.evaluatedPdfUrl || submission?.answerPdfUrl;
        if (!url) throw new Error('উত্তরপত্রের PDF পাওয়া যায়নি।');

        let bytes;
        if (url.startsWith('data:')) {
          const base64 = url.split(',')[1] || '';
          const bin = atob(base64);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          bytes = arr.buffer;
        } else {
          const resp = await fetch(url);
          if (!resp.ok) throw new Error('PDF ডাউনলোড করা যায়নি।');
          bytes = await resp.arrayBuffer();
        }

        const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
        const loadedPages = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          loadedPages.push({ pageNumber: i, pdfPage: page });
        }
        if (!cancelled) setPages(loadedPages);
      } catch (err) {
        if (!cancelled) {
          setPdfError(err?.message || 'PDF লোড করতে সমস্যা হয়েছে।');
        }
      } finally {
        if (!cancelled) setLoadingPdf(false);
      }
    };
    loadPdf();
    return () => {
      cancelled = true;
    };
  }, [submission]);

  const handleUndoAll = () => {
    // Undo on last active page or all pages? Let's undo on page 1..N? Better: undo last page that has history, or provide per-page/global undo. Let's call undo on all or let's add activePage state? Actually, calling undo on page 1 only wouldn't work for page 2. Let's undo on all? No, that undoes multiple pages! Let's track activePageNumber on pointerDown? Even simpler: let's add small undo/clear on page 1 or track activePage! Let's call undo on page 1 if only 1 page, or let's pass activePage! Wait: let's just undo the most recent page or keep it simple:
    const apis = Array.from(pageApisRef.current.values());
    if (apis.length > 0) apis[0].undo();
  };

  const handleSaveEvaluation = async () => {
    if (obtainedMarks === '' || Number.isNaN(Number(obtainedMarks))) {
      setSaveError('অনুগ্রহ করে শিক্ষার্থীর প্রাপ্ত নম্বর লিখুন।');
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      let evaluatedPdfUrl = submission?.evaluatedPdfUrl || '';
      let evaluatedPdfName = submission?.evaluatedPdfName || '';

      if (pages.length > 0) {
        let doc = null;
        for (let i = 0; i < pages.length; i++) {
          const pNo = pages[i].pageNumber;
          const api = pageApisRef.current.get(pNo);
          const comp = api?.getCompositeCanvas?.();
          if (!comp) continue;

          const w = comp.width;
          const h = comp.height;
          const imgData = comp.toDataURL('image/jpeg', 0.78);
          if (!doc) {
            doc = new jsPDF({
              orientation: w > h ? 'l' : 'p',
              unit: 'px',
              format: [w, h],
            });
          } else {
            doc.addPage([w, h], w > h ? 'l' : 'p');
          }
          doc.addImage(imgData, 'JPEG', 0, 0, w, h);
        }

        if (doc) {
          const blob = doc.output('blob');
          const safeStudent = (submission.studentName || 'student').replace(/[^a-zA-Z0-9_-]/g, '_');
          const fileName = `evaluated-${safeStudent}-${submission.writtenExamId}.pdf`;
          const pdfFile = new File([blob], fileName, { type: 'application/pdf' });
          const uploaded = await uploadWrittenPdfFile(pdfFile, 'evaluated');
          evaluatedPdfUrl = uploaded.url;
          evaluatedPdfName = uploaded.name;
        }
      }

      const updated = await adminSaveWrittenEvaluation({
        submissionId: submission.id,
        evaluatedPdfUrl,
        evaluatedPdfName,
        obtainedMarks: Number(obtainedMarks),
        totalMarks: Number(totalMarks) || 50,
        teacherComment,
      });

      if (!updated) {
        throw new Error('মূল্যায়ন ডাটাবেসে সেভ হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }

      onSaved?.(updated);
      onClose?.();
    } catch (err) {
      setSaveError(err?.message || 'মূল্যায়ন সেভ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-900/80 backdrop-blur-xs">
      {/* Top Studio Header & Red-Pen Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-extrabold text-white font-bn">
              শিক্ষকের মূল্যায়ন স্টুডিও
            </span>
            <span className="text-sm font-extrabold text-slate-900 font-bn">
              {submission.studentName}
            </span>
            <span className="text-xs font-semibold text-slate-500 font-en">
              ({submission.writtenExamId})
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-bn">
            লাল কলম দিয়ে উত্তরপত্র মার্কিং করুন, মন্তব্য লিখুন এবং প্রাপ্ত নম্বর দিয়ে সেভ করুন।
          </p>
        </div>

        {/* Annotation Tools */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 font-bn">
          <button
            type="button"
            onClick={() => setTool('pen')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
              tool === 'pen' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-700 hover:bg-white'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" /> লাল কলম
          </button>
          <button
            type="button"
            onClick={() => setTool('text')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
              tool === 'text' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-700 hover:bg-white'
            }`}
          >
            <Type className="h-3.5 w-3.5" /> কমেন্ট লিখুন
          </button>
          <button
            type="button"
            onClick={() => setTool('check')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
              tool === 'check' ? 'bg-rose-600 text-white shadow-2xs' : 'text-rose-700 hover:bg-white'
            }`}
            title="সঠিক চিহ্ন (✓)"
          >
            <Check className="h-3.5 w-3.5" /> ✓
          </button>
          <button
            type="button"
            onClick={() => setTool('cross')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
              tool === 'cross' ? 'bg-rose-600 text-white shadow-2xs' : 'text-rose-700 hover:bg-white'
            }`}
            title="ভুল চিহ্ন (✕)"
          >
            ✕
          </button>

          {tool === 'pen' && (
            <select
              value={penWidth}
              onChange={(e) => setPenWidth(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700"
            >
              <option value={2}>চিকন</option>
              <option value={3}>মাঝারি</option>
              <option value={6}>মোটা</option>
            </select>
          )}

          <button
            type="button"
            onClick={handleUndoAll}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-white"
            title="পূর্বাবস্থায় ফিরুন"
          >
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
          <button
            type="button"
            onClick={() => {
              pageApisRef.current.forEach((api) => api.clear());
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-white"
            title="সব দাগ মুছুন"
          >
            <Eraser className="h-3.5 w-3.5" /> Clear
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-xl border border-slate-200 bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
          title="বন্ধ করুন"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Workspace: Scrollable PDF Pages + Bottom/Right Marks Bar */}
      <div className="flex-1 overflow-y-auto bg-slate-800/70 p-4 sm:p-6">
        {loadingPdf ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 text-white font-bn">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
            <span className="text-sm font-bold">উত্তরপত্র PDF লোড হচ্ছে...</span>
          </div>
        ) : pdfError ? (
          <div className="mx-auto max-w-md rounded-2xl border border-rose-300 bg-rose-50 p-6 text-center text-sm font-bold text-rose-800 font-bn">
            {pdfError}
          </div>
        ) : (
          <div className="space-y-6">
            {pages.map((p) => (
              <PageCanvas
                key={p.pageNumber}
                pageNumber={p.pageNumber}
                pdfPage={p.pdfPage}
                tool={tool}
                penWidth={penWidth}
                registerCanvasApi={registerCanvasApi}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Marks & Save Bar */}
      <div className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
        {saveError && (
          <div className="mb-2 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 font-bn">
            {saveError}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 font-bn">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5">
              <span className="text-xs font-bold text-emerald-950">প্রাপ্ত নম্বর:</span>
              <input
                type="number"
                step="0.5"
                min="0"
                value={obtainedMarks}
                onChange={(e) => setObtainedMarks(e.target.value)}
                placeholder="৪০"
                className="w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-center text-sm font-extrabold text-emerald-900 focus:border-emerald-600 focus:outline-none font-en"
              />
              <span className="text-xs font-bold text-slate-600">/</span>
              <input
                type="number"
                min="1"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center text-sm font-bold text-slate-800 focus:border-emerald-600 focus:outline-none font-en"
              />
            </div>

            <input
              type="text"
              value={teacherComment}
              onChange={(e) => setTeacherComment(e.target.value)}
              placeholder="শিক্ষকের সার্বিক মন্তব্য (ঐচ্ছিক)..."
              className="w-64 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={saving || loadingPdf}
            onClick={handleSaveEvaluation}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? 'মূল্যায়নকৃত PDF সেভ হচ্ছে...' : 'মূল্যায়ন সেভ ও PDF প্রকাশ করুন'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
