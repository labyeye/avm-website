import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Dumbbell, FlaskConical, Laptop, Monitor, Music, School, Theater, Trophy } from 'lucide-react';
import { getPage } from '../../api/public';
import { ICONS as CHOICES } from '../../api/icons';

// Used when no icon was picked in admin: guessed from the facility's name, else the school icon.
const ICONS = [
  [/smart/i, Monitor], [/computer/i, Laptop], [/librar/i, BookOpen], [/lab|science/i, FlaskConical],
  [/music|art|dance/i, Music], [/stage|theat|auditor/i, Theater], [/chess|indoor/i, Trophy], [/ground|sport|play/i, Dumbbell],
];
const iconFor = (title) => ICONS.find(([re]) => re.test(title))?.[1] || School;

const INTERVAL = 4000;

// Expanding photo panels that open one after another; hovering or tapping one holds it. Content: Admin → Academics → Facilities (only entries with a real photo).
export default function FacilitiesShowcase() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const hoverT = useRef(null);
  const rowRef = useRef(null);
  // Panels move under the pointer while they resize, so hover only counts once the pointer rests (stops flip-flopping).
  const pick = (i, delay = 0) => { clearTimeout(hoverT.current); hoverT.current = setTimeout(() => setActive(i), delay); };
  useEffect(() => () => clearTimeout(hoverT.current), []);

  useEffect(() => {
    getPage('academics/facilities')
      .then((p) => setItems((p.items || []).filter((i) => i.image_url && !/placehold\.co/.test(i.image_url))))
      .catch(() => {});
  }, []);

  // Restarts after every change, so a panel picked by hand also gets its full time.
  useEffect(() => {
    if (paused || items.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setActive((i) => (i + 1) % items.length), INTERVAL);
    return () => clearTimeout(t);
  }, [active, paused, items.length]);

  // Photos keep one fixed size (the open-panel width) and the panel just reveals more of it, so nothing is re-scaled while the panel grows.
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return undefined;
    const set = () => el.style.setProperty('--fw', `${Math.round((el.clientWidth - (items.length - 1) * 12) * 8 / (items.length + 7))}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  if (!items.length) return null;

  return (
    <section id="facilities" className="section scroll-mt-20 bg-navy-700">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-center text-3xl font-semibold md:text-4xl">Our Facilities</h2>
        <p className="mb-8 mt-2 text-center text-white/90">Spaces where our students learn, play and perform</p>
        <div
          ref={rowRef}
          className="flex flex-col gap-3 md:h-[30rem] md:flex-row"
          onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          {items.map((it, i) => {
            const open = i === active;
            const Icon = CHOICES[it.subtitle] || iconFor(it.title); // subtitle holds the picked icon's name
            return (
              <button
                key={it.id}
                type="button"
                aria-expanded={open}
                aria-label={it.title}
                onClick={() => pick(i)}
                onFocus={() => pick(i)}
                onMouseEnter={() => pick(i, 140)}
                onMouseLeave={() => clearTimeout(hoverT.current)}
                style={{ flexGrow: open ? 8 : 1 }}
                className={`keep-dark relative min-w-0 shrink-0 overflow-hidden text-left transition-[flex-grow,height,border-radius] duration-[900ms] ease-[cubic-bezier(0.4,0,0.2,1)] [will-change:flex-grow] motion-reduce:transition-none md:h-auto md:shrink md:basis-0 ${open ? 'h-[22rem] rounded-3xl' : 'h-20 rounded-[2.5rem] md:rounded-[3rem]'}`}
              >
                <img src={it.image_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover md:inset-auto md:left-1/2 md:top-0 md:w-[var(--fw)] md:max-w-none md:-translate-x-1/2" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span
                  style={{ left: open ? '1rem' : '50%', transform: open ? 'translateX(0)' : 'translateX(-50%)' }}
                  className={`absolute bottom-2 flex max-w-[calc(100%-2rem)] items-center transition-[left,transform] duration-1000 ease-in-out motion-reduce:transition-none md:bottom-4 ${open ? 'bottom-4' : ''}`}
                >
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-navy-900 shadow-lg md:h-12 md:w-12"><Icon className="h-7 w-7 md:h-[22px] md:w-[22px]" /></span>
                  <span className={`min-w-0 overflow-hidden transition-[max-width,opacity,margin] ease-in-out motion-reduce:transition-none ${open ? 'ml-3 max-w-[40rem] opacity-100 duration-700 delay-500' : 'ml-0 max-w-0 opacity-0 duration-300'}`}>
                    <span className="block truncate text-lg font-bold md:text-xl">{it.title}</span>
                    <span className="line-clamp-2 text-sm text-white/85">{it.description}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-6 text-center"><Link to="/academics/facilities" className="btn-gold">See all facilities</Link></p>
      </div>
    </section>
  );
}
