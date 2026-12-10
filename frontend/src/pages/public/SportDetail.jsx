import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SiteLayout from '../../components/public/SiteLayout';
import ZoomImage from '../../components/public/ZoomImage';
import { MasonryGallery, parseGallery } from './DynamicPage';
import { getPage } from '../../api/public';

function Person({ label, name, photo }) {
  if (!name && !photo) return null;
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white/10 p-4">
      {photo && <ZoomImage src={photo} alt={name || label} className="h-20 w-20 rounded-full object-cover object-top" />}
      <div>
        <p className="text-sm text-gold-400">{label}</p>
        <p className="text-lg font-semibold">{name}</p>
      </div>
    </div>
  );
}

// A single sport / activity: team photo, about, captain, coach and its own photos. All edited on the sport's card in admin.
export default function SportDetail() {
  const { group, itemId } = useParams();
  const slug = `sports-and-activities/${group}`;
  const [page, setPage] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { getPage(slug).then(setPage).catch(() => setFailed(true)); }, [slug]);

  const item = page?.items.find((i) => String(i.id) === itemId);
  useEffect(() => { if (item) document.title = `${item.title} | Adarsh Vidya Mandir`; }, [item]);

  return (
    <SiteLayout>
      <div className="section min-h-[60vh] bg-navy-700">
        <div className="mx-auto max-w-5xl">
          <Link to={`/${slug}`} className="inline-flex items-center gap-2 text-sm text-gold-400 hover:underline"><ArrowLeft size={16} /> {page?.title || 'Back'}</Link>
          {!item ? <p className="mt-8 text-white/80">{failed || page ? 'Page not found.' : 'Loading…'}</p> : (
            <>
              <h1 className="mt-4 text-4xl font-bold md:text-5xl">{item.title}</h1>
              {item.subtitle && <p className="mt-2 text-lg text-gold-400">{item.subtitle}</p>}
              {(item.team_photo_url || item.image_url) && (
                <figure className="mt-6">
                  <ZoomImage src={item.team_photo_url || item.image_url} alt={`${item.title} team`} className="w-full rounded-2xl object-cover" />
                  {item.team_photo_url && <figcaption className="mt-2 text-center text-sm text-white/70">Our {item.title} team</figcaption>}
                </figure>
              )}
              {item.description && <p className="mt-6 whitespace-pre-line leading-7 text-white/90">{item.description}</p>}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Person label="Captain" name={item.captain} photo={item.captain_photo_url} />
                <Person label="Coach / In-charge" name={item.incharge} photo={item.incharge_photo_url} />
              </div>
              {item.captain_message && <blockquote className="mt-6 whitespace-pre-line rounded-2xl bg-white/10 p-5 leading-7">{item.captain_message}</blockquote>}
              <MasonryGallery urls={parseGallery(item.gallery)} title={item.title} />
            </>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
