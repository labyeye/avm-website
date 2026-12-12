import { useEffect, useRef, useState } from 'react';
import { iconByName } from '../../api/icons';

// Steps in one row (stacked on phones) joined by a line; they appear one after another on every visit.
export default function ProcessSteps({ items }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => !window.IntersectionObserver || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (shown && !window.IntersectionObserver) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([e]) => setShown(e.isIntersecting), { rootMargin: '0px 0px -10% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []); // eslint-disable-line

  const step = (i) => ({ transitionDelay: shown ? `${i * 350}ms` : '0ms' });

  return (
    <ol ref={ref} data-reveal className="mt-4 flex flex-col gap-8 md:flex-row md:gap-4">
      {items.map((it, i) => {
        const Icon = iconByName(it.subtitle);
        const last = i === items.length - 1;
        return (
          <li key={it.id} className="group relative flex min-w-0 flex-1 gap-4 md:flex-col md:items-center md:text-center">
            {!last && (
              <>
                <span aria-hidden style={step(i + 0.5)} className={`absolute left-[calc(50%+3rem)] top-10 hidden h-1 w-[calc(100%-5rem)] origin-left rounded bg-gold-500 transition-transform duration-500 md:block ${shown ? 'scale-x-100' : 'scale-x-0'}`} />
                <span aria-hidden style={step(i + 0.5)} className={`absolute -bottom-8 left-10 top-20 w-1 origin-top rounded bg-gold-500 transition-transform duration-500 md:hidden ${shown ? 'scale-y-100' : 'scale-y-0'}`} />
              </>
            )}
            <div style={step(i)} className={`relative shrink-0 transition duration-500 ${shown ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}>
              <div className="keep-dark flex h-20 w-20 items-center justify-center rounded-full bg-navy-900 text-white shadow-xl transition duration-300 group-hover:-translate-y-1 group-hover:bg-blue-700">
                <Icon size={32} strokeWidth={1.6} />
              </div>
              <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-navy-950">{i + 1}</span>
            </div>
            <div style={step(i)} className={`transition duration-700 ${shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`}>
              <h3 className="text-lg font-bold md:mt-4">{it.title}</h3>
              {it.description && <p className="mt-1 text-sm text-white/85">{it.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
