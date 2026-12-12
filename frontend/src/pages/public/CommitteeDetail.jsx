import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SiteLayout from '../../components/public/SiteLayout';
import ZoomImage from '../../components/public/ZoomImage';
import { getPage } from '../../api/public';
import { placeholder } from '../../api/assets';

const SLUG = 'about-us/working-committee';

// One committee member: photo card on the left, name, designation and message on the right.
export default function CommitteeDetail() {
  const { itemId } = useParams();
  const [page, setPage] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { getPage(SLUG).then(setPage).catch(() => setFailed(true)); }, []);

  const m = page?.items.find((i) => String(i.id) === itemId);
  useEffect(() => { if (m) document.title = `${m.title} | Adarsh Vidya Mandir`; }, [m]);

  return (
    <SiteLayout>
      <div className="section min-h-[60vh] bg-navy-700">
        <div className="mx-auto max-w-5xl">
          <Link to={`/${SLUG}`} className="inline-flex items-center gap-2 text-sm text-gold-400 hover:underline"><ArrowLeft size={16} /> {page?.title || 'Back'}</Link>
          {!m ? <p className="mt-8 text-white/80">{failed || page ? 'Page not found.' : 'Loading…'}</p> : (
            <div className="mt-6 grid items-start gap-8 md:grid-cols-[320px_1fr] md:gap-12">
              <ZoomImage src={m.image_url || placeholder(400, 500, 'Photo', '16346b')} alt={m.title} className="mx-auto aspect-[4/5] w-full max-w-[320px] rounded-3xl object-cover object-top shadow-2xl" />
              <div>
                <h1 className="text-3xl font-bold md:text-4xl">{m.title}</h1>
                {m.subtitle && <p className="mt-1 text-lg text-gold-400">{m.subtitle}</p>}
                {m.description && (
                  <div className="mt-6 rounded-2xl border-l-4 border-gold-500 bg-white/10 p-6">
                    <p className="text-xs uppercase tracking-wide text-gold-400">Message</p>
                    <p className="mt-2 whitespace-pre-line leading-7">{m.description}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
