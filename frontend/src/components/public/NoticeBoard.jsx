import { useEffect, useState } from 'react';
import { ExternalLink, Maximize2, Megaphone, Play, X } from 'lucide-react';
import { getNotices } from '../../api/public';
import { youtubeId } from './Testimonials';

const fmt = (d) => { try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return d; } };
const isNew = (d) => Date.now() - new Date(d).getTime() < 14 * 864e5;
const hasMedia = (n) => n.link_url || n.image_url;

// Left: "main screen" for the selected notice (YouTube plays inline, else its image / text).
// Right: scrollable notice list — click one to show it on the main screen.
export default function NoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [sel, setSel] = useState(null);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    if (!zoom) return undefined;
    const k = (e) => e.key === 'Escape' && setZoom(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [zoom]);

  useEffect(() => {
    getNotices().then((r) => { setNotices(r); setSel((r.find(hasMedia) || r[0])?.id ?? null); }).catch(() => {});
  }, []);

  if (!notices.length) return null;
  const cur = notices.find((n) => n.id === sel) || notices[0];
  const yt = youtubeId(cur.link_url || '');

  return (
    <section id="notice-board" className="section scroll-mt-20 bg-navy-700">
      <h2 className="text-center text-3xl font-medium">Notice Board</h2>
      <p className="mb-8 mt-1 text-center text-white/90">Latest announcements, videos and updates from AVM.</p>
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="overflow-hidden rounded-2xl bg-navy-950 shadow-xl">
          <div className="aspect-video w-full bg-black">
            {yt ? (
              <iframe key={yt} className="h-full w-full" src={`https://www.youtube.com/embed/${yt}?rel=0`} title={cur.title} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : cur.image_url ? (
              <button type="button" onClick={() => setZoom(true)} aria-label="View full notice" className="group relative block h-full w-full cursor-zoom-in overflow-hidden">
                <img src={cur.image_url} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
                <img key={cur.id} src={cur.image_url} alt={cur.title} className="relative h-full w-full animate-fadeUp object-contain" />
                <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium opacity-0 backdrop-blur transition group-hover:opacity-100"><Maximize2 size={13} /> View full</span>
              </button>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <Megaphone size={40} className="text-gold-400" />
                <p className="text-xl font-semibold">{cur.title}</p>
              </div>
            )}
          </div>
          <div className="p-5">
            <p className="text-xs uppercase tracking-wide text-gold-400">{fmt(cur.published_at)}</p>
            <h3 className="mt-1 text-xl font-semibold">{cur.title}</h3>
            {cur.content && <p className="mt-2 whitespace-pre-line text-sm text-white/80">{cur.content}</p>}
            {cur.link_url && !yt && (
              <a href={cur.link_url} target="_blank" rel="noopener noreferrer" className="btn-gold mt-4"><ExternalLink size={16} /> Open link</a>
            )}
          </div>
        </div>

        <div className="relative min-h-[18rem] lg:min-h-0">
        <ul className="space-y-2 overflow-y-auto rounded-2xl bg-white/10 p-3 max-lg:max-h-[26rem] lg:absolute lg:inset-0">
          {notices.map((n) => (
            <li key={n.id}>
              <button onClick={() => setSel(n.id)}
                className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${n.id === cur.id ? 'bg-gold-500 text-navy-950' : 'bg-white/5 hover:bg-white/15'}`}>
                {n.image_url && !youtubeId(n.link_url || '') ? (
                  <img src={n.image_url} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className={`mt-0.5 shrink-0 rounded-full p-2 ${n.id === cur.id ? 'bg-navy-950/20' : 'bg-white/10'}`}>
                    {youtubeId(n.link_url || '') ? <Play size={16} /> : n.link_url ? <ExternalLink size={16} /> : <Megaphone size={16} />}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{n.title}{isNew(n.published_at) && <span className={`ml-2 rounded-full px-2 py-0.5 align-middle text-[10px] font-bold uppercase ${n.id === cur.id ? 'bg-navy-950 text-gold-400' : 'bg-gold-500 text-navy-950'}`}>New</span>}</span>
                  <span className={`text-xs ${n.id === cur.id ? 'text-navy-950/70' : 'text-white/60'}`}>{fmt(n.published_at)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        </div>
      </div>
      {zoom && cur.image_url && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={() => setZoom(false)}>
          <button type="button" aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/15 p-2 hover:bg-white/25"><X size={22} /></button>
          <img src={cur.image_url} alt={cur.title} className="max-h-full max-w-full rounded-lg object-contain" />
        </div>
      )}
    </section>
  );
}
