import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, GraduationCap, Box, ChevronDown, ChevronRight, Download } from 'lucide-react';
import { asset, withFallback } from '../../api/assets';
import { NAV } from '../../api/navConfig';
import { getPage, downloadUrl } from '../../api/public';
import useLive from '../../api/useLive';
import useSettings from '../../api/useSettings';
import avmlogo from "../../assets/logo-256.png";
const LiveLabel = () => (
  <span className="flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold tracking-wider text-white">
    <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> LIVE
  </span>
);
const linkCls = ({ isActive }) =>
  `whitespace-nowrap text-[13px] font-medium transition hover:text-gold-400 ${isActive ? 'text-gold-400' : 'text-white/90'}`;

// Menu entry: internal route, or `href` for a file download / external link (opens in a new tab).
function MenuLink({ item, className, children }) {
  if (item.href) {
    return <a href={item.href} target="_blank" rel="noopener noreferrer" className={className({ isActive: false })}>{children}</a>;
  }
  return <NavLink to={item.to} className={className}>{children}</NavLink>;
}

// Items marked `dynamicFrom` get their dropdown from that CMS page's items (e.g. Public Disclosure documents).
const dynamicCache = {};
const MENU = NAV.map((i) => (i.children ? { ...i, children: i.children.filter((c) => !c.hidden) } : i));
function useNav() {
  const [, bump] = useState(0);
  useEffect(() => {
    NAV.filter((i) => i.dynamicFrom && !dynamicCache[i.dynamicFrom]).forEach((i) => {
      dynamicCache[i.dynamicFrom] = [];
      getPage(i.dynamicFrom)
        .then((p) => {
          dynamicCache[i.dynamicFrom] = p.items.map((it) => {
            const url = it.file_url;
            const ready = url && url !== '#';
            const local = ready && /\/backend\/uploads\//.test(url);
            return { key: `d${it.id}`, label: it.title, to: i.to, ...(local ? { href: downloadUrl(it.id) } : ready ? { href: url } : {}) };
          });
          bump((n) => n + 1);
        })
        .catch(() => { delete dynamicCache[i.dynamicFrom]; });
    });
  }, []);
  const live = useLive();
  const items = MENU.map((i) => (i.dynamicFrom && dynamicCache[i.dynamicFrom]?.length ? { ...i, children: dynamicCache[i.dynamicFrom] } : i));
  // Red LIVE entry right after Contact Us while a stream is on.
  return live.active ? [...items, { label: 'Live', to: '/live', live: true }] : items;
}

// Desktop dropdown panel; items with children open a submenu to the right (recursive).
function Panel({ items, nested = false }) {
  return (
    <div
      className={`invisible absolute z-50 min-w-60 border-t-2 border-gold-500 bg-navy-900 opacity-0 shadow-xl transition duration-200
        group-hover/item:visible group-hover/item:opacity-100 ${nested ? 'left-full top-0' : 'left-0 top-full'}`}
    >
      {items.map((c) => (
        <div key={c.key ?? c.to} className="group/item relative border-b border-white/10 last:border-b-0">
          <MenuLink item={c} className={(s) => `flex items-center justify-between gap-4 px-5 py-3 ${linkCls(s)} hover:bg-white/5`}>
            <span className="whitespace-normal">{c.label}</span>
            {c.children && <ChevronRight size={14} />}
            {c.href && !c.children && <Download size={13} className="shrink-0 opacity-60" />}
          </MenuLink>
          {c.children && <Panel items={c.children} nested />}
        </div>
      ))}
    </div>
  );
}

// Mobile: accordion, one level at a time.
function MobileItem({ item, depth = 0, close }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex items-center border-b border-white/5" style={{ paddingLeft: depth * 16 }}>
        {item.href
          ? <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={close} className={`flex-1 py-3 ${linkCls({ isActive: false })} !whitespace-normal`}>{item.label}</a>
          : <NavLink to={item.to} end={item.to === '/'} onClick={close} className={(s) => `flex-1 py-3 ${linkCls(s)} !whitespace-normal`}>{item.live ? <LiveLabel /> : item.label}</NavLink>}
        {item.children && (
          <button className="p-3" aria-label={`Toggle ${item.label}`} aria-expanded={open} onClick={() => setOpen(!open)}>
            <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      {item.children && (
        <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
          <div className="min-h-0 overflow-hidden">
            <div className={`transition duration-300 ease-out ${open ? 'translate-x-0 opacity-100' : '-translate-x-6 opacity-0'}`}>
              {item.children.map((c) => <MobileItem key={c.key ?? c.to} item={c} depth={depth + 1} close={close} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const nav = useNav();
  const settings = useSettings();
  const portal = settings.parent_portal_url;
  const showEnquire = settings.enquire_button_visible !== 'false';

  const badges = (
    <>
      <span className="flex items-center gap-2 rounded-lg border border-gold-500/60 bg-black/30 px-3 py-1.5 text-xs font-semibold text-gold-400">
        <GraduationCap size={16} /> CBSE Affiliated
      </span>
      <button className="flex items-center gap-2 rounded-lg border border-gold-500/60 bg-black/30 px-3 py-1.5 text-xs font-semibold text-gold-400 transition hover:bg-gold-500 hover:text-navy-950">
        <Box size={16} /> 3D Virtual Tour
      </button>
    </>
  );

  return (
    <header className="relative z-10 bg-navy-900/95 shadow-lg backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-2 lg:px-8">
        <Link to="/" onClick={close} className="flex min-w-0 shrink-0 items-center gap-3 xl:min-w-fit xl:flex-1">
          <img src={avmlogo} alt="Adarsh Vidya Mandir" className="h-11 w-11 rounded-full object-cover" />
          <span className="min-w-0 leading-tight 2xl:hidden">
            <span className="block truncate text-base font-bold tracking-wide text-white">AVM</span>
            <span className="block truncate text-[10px] font-medium uppercase tracking-[0.12em] text-gold-400">Adarsh Vidya Mandir</span>
          </span>
        </Link>

        <nav className="hidden items-center justify-center gap-4 xl:flex 2xl:gap-6">
          {nav.map((item) => (
            <div key={item.label} className="group/item relative py-3">
              <NavLink to={item.to} end={item.to === '/'} className={(s) => `${linkCls(s)} flex items-center gap-1`}>
                {item.live ? <LiveLabel /> : item.label} {item.children && <ChevronDown size={12} />}
              </NavLink>
              {item.children && <Panel items={item.children} />}
            </div>
          ))}
        </nav>

        {/* Same flex-1 as the logo, so the menu sits in the true center of the bar. */}
        <div className="hidden flex-1 items-center justify-end gap-3 xl:flex">
          <div className="hidden items-center gap-3 2xl:flex">{badges}</div>
          {portal && <a href={portal} target="_blank" rel="noopener noreferrer" className="hidden shrink-0 rounded-lg border border-gold-500/60 px-3 py-2 text-xs font-semibold text-gold-400 transition hover:bg-gold-500 hover:text-navy-950 xl:block">Parent Login</a>}
          {showEnquire && <Link to="/admission/online-registration" className="hidden shrink-0 rounded-lg bg-gold-500 px-4 py-2 text-xs font-bold text-navy-950 transition hover:bg-gold-400 xl:block">Enquire Now</Link>}
        </div>

        <button className="xl:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Slide in / out: height animates via grid rows, content slides from the left. */}
      <div
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out xl:hidden ${open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={`max-h-[calc(100dvh-11rem)] overflow-y-auto border-t border-white/10 bg-navy-900 px-4 pb-4 transition duration-300 ease-out ${open ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
            {nav.map((item) => <MobileItem key={item.label} item={item} close={close} />)}
            {portal && <a href={portal} target="_blank" rel="noopener noreferrer" className="mt-3 block rounded-lg border border-gold-500/60 py-3 text-center text-sm font-semibold text-gold-400">Parent Login</a>}
            {showEnquire && <Link to="/admission/online-registration" onClick={close} className="mt-3 block rounded-lg bg-gold-500 py-3 text-center text-sm font-bold text-navy-950">Enquire Now</Link>}
            <div className="mt-3 flex flex-wrap gap-2">{badges}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
