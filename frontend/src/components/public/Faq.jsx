import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { getPage } from '../../api/public';

// Questions come from Admin → Home → FAQ.
export default function Faq() {
  const [page, setPage] = useState(null);
  useEffect(() => { getPage('home-faq').then(setPage).catch(() => {}); }, []);
  if (!page?.items?.length) return null;

  return (
    <section id="faq" className="section scroll-mt-20 bg-navy-700">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-3xl font-semibold md:text-4xl">{page.title}</h2>
        {page.subtitle && <p className="mt-2 text-center text-white/90">{page.subtitle}</p>}
        <div className="mt-8 space-y-3">
          {page.items.map((it) => (
            <details key={it.id} className="group rounded-xl bg-white/10 px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                {it.title}
                <ChevronDown size={20} className="shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="whitespace-pre-line pb-4 leading-relaxed text-white/90">{it.description}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
