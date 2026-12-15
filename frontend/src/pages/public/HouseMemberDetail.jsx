import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Flag } from 'lucide-react';
import SiteLayout from '../../components/public/SiteLayout';
import ZoomImage from '../../components/public/ZoomImage';
import { getPage } from '../../api/public';
import { placeholder } from '../../api/assets';

// One house leader (captain, vice captain, house master): photo, name, designation, class, house and message.
export default function HouseMemberDetail() {
  const { house, itemId } = useParams();
  const slug = `pastoral/house-system/${house}`;
  const [page, setPage] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { setPage(null); getPage(slug).then(setPage).catch(() => setFailed(true)); }, [slug]);

  const m = page?.items.find((i) => String(i.id) === itemId);
  useEffect(() => { if (m) document.title = `${m.title} | ${page.title} | Adarsh Vidya Mandir`; }, [m, page]);

  return (
    <SiteLayout>
      <div className="section min-h-[60vh] bg-navy-700">
        <div className="mx-auto max-w-5xl">
          <Link to={`/${slug}`} className="inline-flex items-center gap-2 text-sm text-gold-400 hover:underline"><ArrowLeft size={16} /> {page?.title || 'Back'}</Link>
          {!m ? <p className="mt-8 text-white/80">{failed || page ? 'Page not found.' : 'Loading…'}</p> : (
            <div className="mt-6 grid items-start gap-8 md:grid-cols-[320px_1fr] md:gap-12">
              <ZoomImage src={m.image_url || placeholder(400, 500, 'Photo', '16346b')} alt={m.title} className="mx-auto aspect-[4/5] w-full max-w-[320px] rounded-3xl object-cover object-top shadow-2xl" />
              <div>
                {m.subtitle && <span className="inline-block rounded-full bg-gold-500 px-3 py-1 text-xs font-semibold text-navy-950">{m.subtitle}</span>}
                <h1 className="mt-3 text-3xl font-bold md:text-4xl">{m.title}</h1>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-white/85">
                  {m.student_class && <span className="flex items-center gap-2"><GraduationCap size={18} className="text-gold-400" /> {m.student_class}</span>}
                  <span className="flex items-center gap-2"><Flag size={18} className="text-gold-400" /> {page.title}</span>
                </div>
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
