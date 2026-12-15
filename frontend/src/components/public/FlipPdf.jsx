import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';

// A PDF shown as a page-turning book. pdf.js is loaded only when somebody opens one.
async function openPdf(url) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const worker = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  return pdfjs.getDocument({ url }).promise;
}

function Face({ src, side }) {
  const shade = side === 'front' ? 'linear-gradient(to right, rgba(0,0,0,.25), rgba(0,0,0,0) 12%)' : 'linear-gradient(to left, rgba(0,0,0,.25), rgba(0,0,0,0) 12%)';
  return (
    <div className={`absolute inset-0 overflow-hidden bg-white ${side === 'front' ? 'rounded-r-md' : 'rounded-l-md'}`}
      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: side === 'back' ? 'rotateY(180deg)' : undefined }}>
      {src === undefined ? <div className="h-full w-full animate-pulse bg-slate-200" /> : src && <img src={src} alt="" draggable={false} className="h-full w-full object-contain" />}
      <div className="pointer-events-none absolute inset-0" style={{ background: shade }} />
    </div>
  );
}

export default function FlipPdf({ url, title, downloadHref, onClose }) {
  const box = useRef(null);
  const doc = useRef(null);
  const [count, setCount] = useState(0);
  const [ratio, setRatio] = useState(1.41); // page height / width, taken from the first page
  const [images, setImages] = useState({}); // page number -> image URL ('' = could not be drawn)
  const [error, setError] = useState('');
  const [idx, setIdx] = useState(0);
  const [w, setW] = useState(300);

  useEffect(() => {
    let cancelled = false;
    openPdf(url).then(async (pdf) => {
      if (cancelled) return;
      doc.current = pdf;
      const first = await pdf.getPage(1);
      const v = first.getViewport({ scale: 1 });
      setRatio(v.height / v.width);
      setCount(pdf.numPages);
    }).catch(() => !cancelled && setError('This PDF could not be opened.'));
    return () => { cancelled = true; doc.current?.destroy?.(); };
  }, [url]);

  // Keep the page that is open, and the next few, drawn.
  useEffect(() => {
    if (!count) return;
    const want = [];
    for (let n = idx * 2; n <= idx * 2 + 5 && n <= count; n++) if (n >= 1 && images[n] === undefined) want.push(n);
    want.forEach(async (n) => {
      setImages((m) => (n in m ? m : { ...m, [n]: undefined }));
      try {
        const page = await doc.current.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min(2, (900 / base.width) * Math.min(window.devicePixelRatio || 1, 2));
        const v = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = v.width; canvas.height = v.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: v }).promise;
        setImages((m) => ({ ...m, [n]: canvas.toDataURL('image/jpeg', 0.85) }));
      } catch { setImages((m) => ({ ...m, [n]: '' })); }
    });
  }, [idx, count]); // eslint-disable-line

  useEffect(() => {
    const el = box.current;
    const ro = new ResizeObserver(() => setW(Math.max(120, Math.min(560, (el.clientWidth - 16) / 2, (el.clientHeight - 110) / ratio))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio]);

  // Page 1 is the cover on the right; then two pages per sheet.
  const pages = Array.from({ length: count }, (_, i) => i + 1);
  if (pages.length % 2 === 0) pages.push(0); // blank inside back cover keeps the sheets even
  const sheets = Math.ceil(pages.length / 2);
  const go = (d) => setIdx((i) => Math.min(sheets, Math.max(0, i + d)));
  const h = w * ratio;
  const shift = idx === 0 ? -w / 2 : idx === sheets ? w / 2 : 0;
  const face = (n) => (n ? images[n] : '');
  let startX = null;

  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    document.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [sheets]); // eslint-disable-line

  return (
    <div className="keep-dark fixed inset-0 z-[95] flex flex-col bg-navy-950/95 text-white" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex items-center gap-3 px-4 py-3">
        <h2 className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</h2>
        {downloadHref && <a href={downloadHref} className="btn-gold !px-3 !py-2"><Download size={16} /> Download</a>}
        <button onClick={onClose} aria-label="Close" className="rounded-full bg-white/10 p-2 transition hover:bg-white/25"><X size={20} /></button>
      </div>
      <div ref={box} className="flex min-h-0 flex-1 select-none flex-col items-center justify-center">
        {error ? <p className="text-white/80">{error}</p> : !count ? <p className="text-white/80">Opening…</p> : (
          <>
            <div style={{ perspective: w * 5 }}>
              <div
                onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); go(e.clientX < r.left + r.width / 2 ? -1 : 1); }}
                onTouchStart={(e) => (startX = e.touches[0].clientX)}
                onTouchEnd={(e) => { if (startX === null) return; const dx = e.changedTouches[0].clientX - startX; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); startX = null; }}
                className="relative cursor-pointer"
                style={{ width: w * 2, height: h, transform: `translateX(${shift}px)`, transition: 'transform .9s cubic-bezier(.4,.1,.2,1)', filter: 'drop-shadow(0 25px 35px rgba(0,0,0,.55))' }}
              >
                {Array.from({ length: sheets }, (_, i) => {
                  const flipped = i < idx;
                  return (
                    <div key={i} className="absolute top-0" style={{ left: w, width: w, height: h, transformOrigin: 'left center', transformStyle: 'preserve-3d',
                      transform: flipped ? 'rotateY(-180deg)' : 'rotateY(0deg)', zIndex: flipped ? i + 1 : sheets - i,
                      transition: 'transform 1s cubic-bezier(.45,.05,.25,1), z-index 0s linear .5s' }}>
                      <Face src={face(pages[2 * i])} side="front" />
                      <Face src={face(pages[2 * i + 1])} side="back" />
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <button onClick={() => go(-1)} disabled={idx === 0} className="rounded-full bg-white/10 p-2.5 transition hover:bg-white/25 disabled:opacity-30" aria-label="Previous page"><ChevronLeft size={20} /></button>
              <span className="min-w-[8rem] text-center text-sm text-white/80">{idx === 0 ? `Page 1 of ${count}` : idx === sheets ? 'The End' : `Pages ${idx * 2} – ${Math.min(idx * 2 + 1, count)} of ${count}`}</span>
              <button onClick={() => go(1)} disabled={idx === sheets} className="rounded-full bg-white/10 p-2.5 transition hover:bg-white/25 disabled:opacity-30" aria-label="Next page"><ChevronRight size={20} /></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
