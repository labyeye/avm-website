import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, BookOpen, Clock, GraduationCap } from 'lucide-react';
import SiteLayout from '../../components/public/SiteLayout';
import ZoomImage from '../../components/public/ZoomImage';
import { getPage } from '../../api/public';
import { placeholder } from '../../api/assets';

const SLUG = 'academics/faculty';

// One teacher: photo on the left, details on the right.
export default function FacultyDetail() {
  const { itemId } = useParams();
  const [page, setPage] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { getPage(SLUG).then(setPage).catch(() => setFailed(true)); }, []);

  const t = page?.items.find((i) => String(i.id) === itemId);
  useEffect(() => { if (t) document.title = `${t.title} | Adarsh Vidya Mandir`; }, [t]);

  const facts = t ? [
    [BookOpen, 'Subject', t.subtitle],
    [GraduationCap, 'Qualification', t.qualification],
    [Clock, 'Teaching experience', t.experience],
    [Award, 'Achievements', t.achievements],
  ].filter(([, , v]) => v) : [];

  return (
    <SiteLayout>
      <div className="section min-h-[60vh] bg-navy-700">
        <div className="mx-auto max-w-5xl">
          <Link to={`/${SLUG}`} className="inline-flex items-center gap-2 text-sm text-gold-400 hover:underline"><ArrowLeft size={16} /> All faculty</Link>
          {!t ? <p className="mt-8 text-white/80">{failed || page ? 'Page not found.' : 'Loading…'}</p> : (
            <div className="mt-6 grid items-start gap-8 md:grid-cols-[320px_1fr] md:gap-12">
              <ZoomImage src={t.image_url || placeholder(400, 500, 'Photo', '16346b')} alt={t.title} className="mx-auto aspect-[4/5] w-full max-w-[320px] rounded-3xl object-cover object-top shadow-2xl" />
              <div>
                <h1 className="text-3xl font-bold md:text-4xl">{t.title}</h1>
                {t.subtitle && <p className="mt-1 text-lg text-gold-400">{t.subtitle} Teacher</p>}
                <dl className="mt-6 space-y-3">
                  {facts.map(([Icon, label, value]) => (
                    <div key={label} className="flex gap-4 rounded-2xl bg-white/10 p-4">
                      <Icon size={22} className="mt-0.5 shrink-0 text-gold-400" />
                      <div>
                        <dt className="text-xs uppercase tracking-wide text-white/60">{label}</dt>
                        <dd className="mt-0.5 whitespace-pre-line font-medium">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
                {t.description && <p className="mt-6 whitespace-pre-line leading-7 text-white/85">{t.description}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
