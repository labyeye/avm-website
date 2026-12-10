import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, GraduationCap, Phone } from 'lucide-react';
import { asset } from '../../api/assets';
import { getPage } from '../../api/public';

const INTERVAL = 5000;

// Gold tab with a white icon circle, navy label: the three shortcut cards over the top of the hero.
function HeroCard({ icon: Icon, label, to, href }) {
  const cls = 'flex items-stretch overflow-hidden rounded-xl bg-navy-900 text-white shadow-lg';
  const inner = (
    <>
      <span className="flex items-center rounded-r-full bg-gold-500 py-1.5 pl-1.5 pr-2.5 sm:py-2 sm:pl-3 sm:pr-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-navy-900 shadow sm:h-10 sm:w-10"><Icon className="h-4 w-4 sm:h-5 sm:w-5" /></span>
      </span>
      <span className="flex items-center whitespace-nowrap px-2.5 text-xs font-semibold sm:px-5 sm:text-base">{label}</span>
    </>
  );
  if (to) return <Link to={to} className={`${cls} transition hover:bg-navy-800`}>{inner}</Link>;
  if (href) return <a href={href} className={`${cls} transition hover:bg-navy-800`}>{inner}</a>;
  return <div className={cls}>{inner}</div>;
}

// Slides come from the "home-hero" page in the CMS; falls back to the single heading/image settings.
export default function Hero({ heading, image, phone }) {
  const [slides, setSlides] = useState([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => { getPage('home-hero').then((p) => setSlides(p.items || [])).catch(() => {}); }, []);

  const list = slides.length
    ? slides
    : [{ id: 0, title: heading || 'Adarsh Vidya Mandir', subtitle: '', image_url: image || asset('photos/hero-campus.jpg') }];
  const cur = idx % list.length;

  useEffect(() => {
    if (list.length < 2) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % list.length), INTERVAL);
    return () => clearInterval(t);
  }, [list.length]);

  return (
    <section id="home" className="relative h-[55vh] min-h-[320px] scroll-mt-20 overflow-hidden bg-navy-950 md:h-[70vh]">
      {list.map((s, i) => (
        <div
          key={s.id}
          aria-hidden={i !== cur}
          className={`absolute inset-0 flex items-end justify-center bg-cover bg-center pb-12 transition-opacity duration-1000 ${i === cur ? 'opacity-100' : 'opacity-0'}`}
          style={{ backgroundImage: `url(${s.image_url || asset('photos/hero-campus.jpg')}), url(https://placehold.co/1920x900/16346b/white?text=Adarsh+Vidya+Mandir)` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90  to-transparent" />
          <div className="relative px-4 text-center">
            <h1 className="text-4xl font-bold text-white drop-shadow-lg md:text-6xl">{s.title}</h1>
            {s.subtitle && <p className="mt-3 text-lg text-white/90 drop-shadow md:text-2xl">{s.subtitle}</p>}
          </div>
        </div>
      ))}
      <div className="absolute inset-x-0 top-3 z-10 flex flex-wrap justify-center gap-2 px-3 md:justify-end md:gap-3 md:px-6">
        <HeroCard icon={GraduationCap} label="CBSE Affiliated" />
        {phone && <HeroCard icon={Phone} label={phone} href={`tel:${phone.replace(/\s/g, '')}`} />}
        <HeroCard icon={Box} label="3D Virtual Tour" to="/about-us/virtual-tour" />
      </div>
      {list.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
          {list.map((s, i) => (
            <button key={s.id} aria-label={`Slide ${i + 1}`} onClick={() => setIdx(i)}
              className={`h-2.5 w-2.5 rounded-full transition ${i === cur ? 'bg-gold-500' : 'bg-white/50'}`} />
          ))}
        </div>
      )}
    </section>
  );
}
