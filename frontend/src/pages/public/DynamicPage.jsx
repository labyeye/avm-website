import { lazy, Suspense, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, ChevronRight, Download, Eye, FileText, Maximize2, User, Users, X } from "lucide-react";
import SiteLayout from "../../components/public/SiteLayout";
import RichText from "../../components/public/RichText";
import ContactSection from "../../components/public/ContactSection";
import AdmissionForm from "../../components/public/AdmissionForm";
import Reveal from "../../components/public/Reveal";
import WhyAVM from "../../components/public/WhyAVM";
const FlipPdf = lazy(() => import("../../components/public/FlipPdf"));
import ProcessSteps from "../../components/public/ProcessSteps";
import RegistrationForm from "../../components/public/RegistrationForm";
import AboutStory from "../../components/public/AboutStory";
import FacilityTabs from "../../components/public/FacilityTabs";
import Testimonials, { youtubeId } from "../../components/public/Testimonials";
import ZoomImage, { Lightbox } from "../../components/public/ZoomImage";
import { NAV } from "../../api/navConfig";
import { getPage, downloadPageUrl, downloadUrl } from "../../api/public";
import { placeholder } from "../../api/assets";

// Grid cells enter from the left / below / right by column, staggered.
const FROM = ["left", "up", "right"];
const stagger = (i) => ({
  from: FROM[i % 3],
  delay: (i % 3) * 90,
  distance: 90,
});

const imgFallback = (w, h, t) => (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = placeholder(w, h, t, "16346b");
};

function Cards({ items }) {
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <Reveal key={it.id} {...stagger(i)}>
          <article className="lift h-full overflow-hidden rounded-2xl bg-white/10">
            {it.image_url && (
              <ZoomImage
                src={it.image_url}
                alt={it.title}
                loading="lazy"
                onError={imgFallback(600, 400, it.title)}
                className="aspect-[3/2] w-full object-cover"
              />
            )}
            <div className="p-5">
              <h3 className="text-lg font-semibold">{it.title}</h3>
              {it.subtitle && (
                <p className="text-xs uppercase tracking-wide text-gold-400">
                  {it.subtitle}
                </p>
              )}
              {it.description && (
                <p className="mt-2 text-sm text-white/85">{it.description}</p>
              )}
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

// Alternating rows: text on one side, rounded image with soft shadow on the other (flips each row).
function SplitCards({ items }) {
  return (
    <div className="mt-12 space-y-14 md:space-y-20">
      {items.map((it, i) => (
        <div
          key={it.id}
          className="grid items-center gap-8 md:grid-cols-2 md:gap-14"
        >
          <div className={i % 2 ? "md:order-2" : ""}>
            <Reveal from={i % 2 ? "right" : "left"}>
              <div>
              <h3 className="text-2xl font-bold md:text-3xl">{it.title}</h3>
              {it.subtitle && (
                <p className="mt-1 text-xs uppercase tracking-wide text-gold-400">
                  {it.subtitle}
                </p>
              )}
              {it.description && (
                <p className="mt-4 text-justify leading-8 text-white/85">
                  {it.description}
                </p>
              )}
              </div>
            </Reveal>
          </div>
          <div className={i % 2 ? "md:order-1" : ""}>
            <Reveal from={i % 2 ? "left" : "right"}>
            <ZoomImage
                src={it.image_url || placeholder(600, 400, it.title, "16346b")}
              alt={it.title}
              loading="lazy"
              onError={imgFallback(600, 400, it.title)}
              className={`aspect-[3/2] w-full rounded-3xl object-cover shadow-2xl`}
              />
            </Reveal>
          </div>
        </div>
      ))}
    </div>
  );
}

function Members({ items }) {
  return (
    <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <Reveal key={it.id} {...stagger(i)}>
          <article className="lift rounded-2xl p-4 text-center">
            <ZoomImage
              src={it.image_url || placeholder(400, 400, "Photo", "16346b")}
              alt={it.title}
              loading="lazy"
              onError={imgFallback(400, 400, "Photo")}
              className="mx-auto h-40 w-40 rounded-full border-4 border-gold-500 object-cover"
            />
            <h3 className="mt-4 text-lg font-semibold">{it.title}</h3>
            {it.subtitle && (
              <p className="text-sm text-gold-400">{it.subtitle}</p>
            )}
            {it.description && (
              <p className="mt-2 text-sm text-white/85">{it.description}</p>
            )}
          </article>
        </Reveal>
      ))}
    </div>
  );
}

// House page: captain, vice captain, house master... each card opens their own page with class and message.
function HouseMembers({ items, slug }) {
  if (!items.length) return <p className="mt-10 text-center text-white/70">House leaders will be announced soon.</p>;
  return (
    <div className="mx-auto mt-10 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m, i) => (
        <Reveal key={m.id} {...stagger(i)}>
          <Link to={`/${slug}/${m.id}`} className="lift group block overflow-hidden rounded-2xl bg-white/10 focus-visible:ring-2 focus-visible:ring-gold-400">
            <div className="relative aspect-[4/5] overflow-hidden bg-navy-900">
              <img src={m.image_url || placeholder(400, 500, "Photo", "16346b")} alt={m.title} loading="lazy" onError={imgFallback(400, 500, "Photo")}
                className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105" />
              {m.subtitle && <span className="absolute left-3 top-3 rounded-full bg-gold-500 px-3 py-1 text-xs font-semibold text-navy-950">{m.subtitle}</span>}
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold leading-snug">{m.title}</h3>
              {m.student_class && <p className="mt-0.5 text-sm text-white/75">{m.student_class}</p>}
              {m.description && <p className="mt-3 text-sm font-semibold text-gold-400 transition group-hover:translate-x-1">Read message →</p>}
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

// Working Committee: compact cards like Faculty; each opens the member's own page with their message.
function Committee({ items }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((m) => (
        <Link key={m.id} to={`/about-us/working-committee/${m.id}`} className="lift block overflow-hidden rounded-xl bg-white/10 text-center focus-visible:ring-2 focus-visible:ring-gold-400">
          <img src={m.image_url || placeholder(300, 300, "Photo", "16346b")} alt="" loading="lazy" onError={imgFallback(300, 300, "Photo")} className="aspect-square w-full object-cover object-top" />
          <div className="p-2">
            <h3 className="text-xs font-semibold leading-snug sm:text-sm">{m.title}</h3>
            {m.subtitle && <p className="mt-0.5 text-[11px] leading-snug text-gold-400 sm:text-xs">{m.subtitle}</p>}
          </div>
        </Link>
      ))}
    </div>
  );
}

// Sample papers: pick a year, then download each subject's paper.
function Papers({ items }) {
  const [picked, setPicked] = useState("All");
  const [flip, setFlip] = useState(null);
  if (!items.length) return <p className="mt-10 text-center text-white/70">Sample papers will be added soon.</p>;
  const year = (it) => it.subtitle?.trim() || "Other";
  // Newest year first ("2025-26" sorts after "2024-25").
  const years = [...new Set(items.map(year))].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  const shown = picked === "All" ? years : [picked];
  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-2">
        {["All", ...years].map((y) => (
          <button key={y} aria-pressed={picked === y} onClick={() => setPicked(y)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${picked === y ? "bg-gold-500 text-navy-950" : "bg-white/10 hover:bg-white/20"}`}>{y}</button>
        ))}
      </div>
      {shown.map((y) => (
        <section key={y} className="mt-8">
          <h2 className="border-b border-white/15 pb-2 text-2xl font-bold">{y}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.filter((it) => year(it) === y).map((it) => {
              const ready = it.file_url && it.file_url !== "#";
              const href = !ready ? null : /\/backend\/uploads\//.test(it.file_url) ? downloadUrl(it.id) : it.file_url;
              return (
                <div key={it.id} className="lift flex items-center gap-3 rounded-xl bg-white/10 p-4">
                  <FileText className="shrink-0 text-gold-400" size={28} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold leading-snug">{it.title}</h3>
                    {it.description && <p className="text-xs text-white/70">{it.description}</p>}
                  </div>
                  {/* Flip reading works for PDFs stored on this site; a pasted external link can only be downloaded. */}
                  {href && /\/backend\/uploads\/.*\.pdf$/i.test(it.file_url) && (
                    <button type="button" onClick={() => setFlip({ url: it.file_url, title: `${it.title} ${y}`, href })} className="btn-ghost !px-3 !py-2" aria-label={`Flip through ${it.title} ${y}`} title="Flip PDF"><BookOpen size={16} /></button>
                  )}
                  {href
                    ? <a href={href} target="_blank" rel="noopener noreferrer" className="btn-gold !px-3 !py-2" aria-label={`Download ${it.title} ${y}`}><Download size={16} /></a>
                    : <span className="text-xs text-white/50">Soon</span>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      {flip && <Suspense fallback={null}><FlipPdf url={flip.url} title={flip.title} downloadHref={flip.href} onClose={() => setFlip(null)} /></Suspense>}
    </div>
  );
}

function Downloads({ items }) {
  return (
    <div className="mt-10 overflow-hidden rounded-2xl bg-white/10">
      <div className="grid grid-cols-[3rem_1fr_auto] gap-4 bg-white/10 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gold-400">
        <span>S.No</span>
        <span>Document</span>
        <span className="w-36 text-center">View</span>
      </div>
      {items.map((it, i) => {
        const ready = it.file_url && it.file_url !== "#";
        return (
          <Reveal key={it.id} from={i % 2 ? "right" : "left"} distance={80}>
            <div className="grid grid-cols-[3rem_1fr_auto] items-center gap-4 border-b border-white/10 px-5 py-3 transition duration-300 last:border-b-0 hover:-translate-y-0.5 hover:bg-white/10">
              <span className="text-sm text-white/70">{i + 1}</span>
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="shrink-0 text-gold-400" size={18} />
                <span className="font-medium">{it.title}</span>
              </div>
              {ready ? (
                <a
                  href={it.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold w-36"
                >
                  <Eye size={16} /> Click to View
                </a>
              ) : (
                <span className="w-36 text-center text-xs text-white/50">
                  Coming soon
                </span>
              )}
            </div>
          </Reveal>
        );
      })}
      {!items.length && (
        <div className="px-5 py-8 text-center text-white/70">
          No documents available yet.
        </div>
      )}
    </div>
  );
}

// One featured person (first item): portrait + role beside the page text. Used for messages from the Principal / Founder.
function Profile({ person, image, body, flip = false }) {
  // Photo: the page's own image (Header tab) wins; the Person item's photo is the fallback.
  const photo = image || person?.image_url;
  return (
    <div className={`grid gap-10 md:items-start ${!(photo || person) ? "" : flip ? "md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_440px]" : "md:grid-cols-[360px_1fr] lg:grid-cols-[440px_1fr]"}`}>
      {(photo || person) && (
        <div className={flip ? "md:order-2" : ""}>
        <Reveal from={flip ? "right" : "left"}>
          <div className="lift mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/10 text-center shadow-xl">
            <ZoomImage
              src={photo || placeholder(400, 400, "Photo", "16346b")}
              alt={person?.title || "Photo"}
              onError={imgFallback(400, 400, "Photo")}
              className="aspect-[4/5] w-full object-cover"
            />
            {(person?.title || person?.subtitle) && (
              <div className="border-t-4 border-gold-500 px-5 py-4">
                {person.title && <h3 className="text-xl font-bold">{person.title}</h3>}
                {person.subtitle && <p className="mt-1 text-sm text-gold-400">{person.subtitle}</p>}
              </div>
            )}
          </div>
        </Reveal>
        </div>
      )}
      <Reveal from={flip ? "left" : "right"}>
        <RichText text={body} className="text-[14px] text-justify" />
      </Reveal>
    </div>
  );
}


// Welcome Message: the Principal's page followed by the Vice Principal's (each is still edited on its own in admin).
const WELCOME = "about-us/principals-welcome";
function ViceMessage() {
  const [page, setPage] = useState(null);
  useEffect(() => { getPage("about-us/vice-principals-message").then(setPage).catch(() => setPage(null)); }, []);
  if (!page || (!page.body && !page.image_url && !page.items[0]?.image_url)) return null;
  return (
    <div className="mt-14 border-t border-white/15 pt-14">
      <h2 className="mb-8 text-2xl font-bold md:text-3xl">{page.title}</h2>
      <Profile person={page.items[0]} image={page.image_url} body={page.body} flip />
    </div>
  );
}

export const parseGallery = (v) => {
  try {
    const a = JSON.parse(v || "[]");
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
};

// Masonry photo grid (CSS columns); click a photo to open it full-size.
export function MasonryGallery({ urls, title }) {
  const [open, setOpen] = useState(null);
  if (!urls.length) return null;
  return (
    <div className="mt-6">
      <p className="mb-2 text-xs uppercase tracking-wide text-gold-400">Gallery</p>
      <div className="columns-2 gap-3 md:columns-3">
        {urls.map((u, i) => (
          <button key={u + i} onClick={() => setOpen(u)} className="mb-3 block w-full overflow-hidden rounded-xl">
            <img src={u} alt={`${title} photo ${i + 1}`} loading="lazy" className={`w-full object-cover transition duration-300 hover:scale-105 ${["aspect-[3/4]", "aspect-[4/3]", "aspect-square", "aspect-[2/3]", "aspect-[3/2]"][i % 5]}`} />
          </button>
        ))}
      </div>
      {open && <Lightbox src={open} alt={title} onClose={() => setOpen(null)} />}
    </div>
  );
}

// Photo + message block (sports in-charge, student leaders). `prefix` picks the page fields, e.g. "incharge" -> incharge_name.
function PersonMessage({ page, prefix = "incharge", role, fallbackAlt = "Photo" }) {
  const name = page[`${prefix}_name`];
  const message = page[`${prefix}_message`];
  const photo = page[`${prefix}_photo_url`];
  const title = role ?? page[`${prefix}_role`];
  if (!message && !name) return null;
  return (
    <Reveal from="up">
      <div className="mt-2 grid items-center gap-8 rounded-2xl bg-white/10 p-6 md:grid-cols-[220px_1fr]">
        <div className="text-center">
          <ZoomImage
            src={photo || placeholder(400, 400, "Photo", "16346b")}
            alt={name || fallbackAlt}
            onError={imgFallback(400, 400, "Photo")}
            className="mx-auto aspect-square w-48 rounded-full border-2 border-gold-500 object-cover object-top"
          />
          {name && <h3 className="mt-3 text-lg font-semibold">{name}</h3>}
          {title && <p className="text-xs uppercase tracking-wide text-gold-400">{title}</p>}
        </div>
        <RichText text={message} className="text-[15px]" />
      </div>
    </Reveal>
  );
}
const InCharge = ({ page }) => <PersonMessage page={page} prefix="incharge" fallbackAlt="In-charge" />;

// Student Leadership: team photo, then each leader's message with the photo alternating right / left, then all members.
function LeaderMessages({ page }) {
  const [showAll, setShowAll] = useState(false);
  const leaders = [["headgirl", "Head Girl"], ["incharge", page.incharge_role || "In-charge"], ["vice", "Vice Captain"]]
    .map(([k, role]) => ({ k, role, name: page[`${k}_name`], message: page[`${k}_message`], photo: page[`${k}_photo_url`] }))
    .filter((p) => p.name || p.message || p.photo);
  return (
    <div className="mt-8">
      {page.team_photo_url && (
        <Reveal from="up">
          <figure>
            <ZoomImage src={page.team_photo_url} alt={`${page.title} team`} onError={imgFallback(1200, 675, "Team photo")} className="w-full rounded-2xl object-cover" />
            <figcaption className="mt-2 text-center text-sm text-white/70">Our Student Leadership Team</figcaption>
          </figure>
        </Reveal>
      )}
      {leaders.length > 0 && (
        <div className="mt-12 space-y-14 md:space-y-20">
          {leaders.map((p, i) => (
            <div key={p.k} className={`grid items-center gap-8 md:gap-14 ${i % 2 ? "md:grid-cols-[320px_1fr]" : "md:grid-cols-[1fr_320px]"}`}>
              {/* Photo comes first on mobile; on desktop it sits right, then left, then right. */}
              <div className={i % 2 ? "" : "md:order-2"}>
                <Reveal from={i % 2 ? "left" : "right"}>
                  <div className="text-center">
                    <ZoomImage
                      src={p.photo || placeholder(400, 400, "Photo", "16346b")}
                      alt={p.name || p.role}
                      onError={imgFallback(400, 400, "Photo")}
                      className="mx-auto aspect-square w-full max-w-[320px] rounded-3xl object-cover object-top shadow-2xl"
                    />
                    {p.name && <h3 className="mt-4 text-xl font-semibold">{p.name}</h3>}
                    <p className="text-xs uppercase tracking-wide text-gold-400">{p.role}</p>
                  </div>
                </Reveal>
              </div>
              <Reveal from={i % 2 ? "right" : "left"}>
                <div>
                  <h2 className="mb-3 text-2xl font-bold md:text-3xl">{p.role}'s Message</h2>
                  <RichText text={p.message} className="text-[15px]" />
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      )}
      {page.items.length > 0 && (
        <div className="mt-12 text-center">
          <button className="btn-gold !px-6 !py-3 text-base" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            <Users size={18} /> {showAll ? "Hide team members" : "See all team members"}
          </button>
        </div>
      )}
      {showAll && <DetailCards items={page.items} kind="leadership" />}
    </div>
  );
}

// Faculty: category filter on the left, compact cards on the right; each card opens the person's own page.
function Faculty({ items }) {
  const [picked, setPicked] = useState("All");
  if (!items.length) return <p className="mt-10 text-center text-white/70">Faculty details coming soon.</p>;
  const category = (t) => t.subtitle?.trim() || "Other";
  const categories = [...new Set(items.map(category))];
  const shown = picked === "All" ? items : items.filter((t) => category(t) === picked);
  return (
    <div className="mt-8 flex flex-col gap-5 md:flex-row md:items-start">
      {/* Chips in a wrapping row on phones, a sticky side list on wider screens. */}
      <div className="flex flex-wrap gap-2 md:sticky md:top-24 md:max-h-[75vh] md:w-48 md:shrink-0 md:flex-col md:flex-nowrap md:overflow-y-auto">
        {["All", ...categories].map((c) => (
          <button key={c} aria-pressed={picked === c} onClick={() => setPicked(c)}
            className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${picked === c ? "bg-gold-500 text-navy-950" : "bg-white/10 hover:bg-white/20"}`}>
            <span>{c}</span>
            <span className="text-xs opacity-60">{c === "All" ? items.length : items.filter((t) => category(t) === c).length}</span>
          </button>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-3 content-start gap-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {shown.map((t) => (
          <Link key={t.id} to={`/academics/faculty/${t.id}`} className="lift block overflow-hidden rounded-xl bg-white/10 text-center focus-visible:ring-2 focus-visible:ring-gold-400">
            <img src={t.image_url || placeholder(300, 300, "Photo", "16346b")} alt="" loading="lazy" onError={imgFallback(300, 300, "Photo")} className="aspect-square w-full object-cover object-top" />
            <div className="p-2">
              <h3 className="text-xs font-semibold leading-snug sm:text-sm">{t.title}</h3>
              {t.designation && <p className="mt-0.5 text-[11px] leading-snug text-gold-400 sm:text-xs">{t.designation}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

// Achievements: photo cards with year/level badge.
function Achievements({ items }) {
  if (!items.length) return <p className="mt-10 text-center text-white/70">Achievements coming soon.</p>;
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <Reveal key={it.id} {...stagger(i)}>
          <article className="lift h-full overflow-hidden rounded-2xl bg-white/10">
            {it.image_url && (
              <ZoomImage src={it.image_url} alt={it.title} loading="lazy" onError={imgFallback(600, 400, it.title)} className="aspect-[3/2] w-full object-cover" />
            )}
            <div className="p-5">
              {it.subtitle && <span className="inline-block rounded-full bg-gold-500 px-3 py-0.5 text-xs font-semibold text-navy-950">{it.subtitle}</span>}
              <h3 className="mt-2 text-lg font-semibold">{it.title}</h3>
              {it.description && <p className="mt-1 whitespace-pre-line text-sm text-white/80">{it.description}</p>}
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

// Sports Overview shows the entries of the Achievements page, so they are only entered once.
function AchievementsSection() {
  const [page, setPage] = useState(null);
  useEffect(() => { getPage("sports-and-activities/achievements").then(setPage).catch(() => setPage(null)); }, []);
  if (!page) return null;
  return (
    <div className="mt-14">
      <h2 className="text-center text-2xl font-bold md:text-3xl">{page.title}</h2>
      <Achievements items={page.items} />
    </div>
  );
}

// Sports / activities / student leadership: clickable cards that open a details modal.
function DetailModal({ item, kind, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const person = kind === "leadership";
  const Row = ({ label, value, photo }) =>
    value || photo ? (
      <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
        {photo ? (
          <ZoomImage
            src={photo}
            alt={value || label}
            onError={imgFallback(200, 200, "Photo")}
            className="h-16 w-16 shrink-0 rounded-full border-2 border-gold-500 object-cover object-top"
          />
        ) : (
          <User size={18} className="shrink-0 text-gold-400" />
        )}
        <div>
          <p className="text-xs uppercase tracking-wide text-gold-400">{label}</p>
          <p className="font-semibold">{value}</p>
        </div>
      </div>
    ) : null;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-navy-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          aria-label="Close"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-white/10 p-2 transition hover:bg-white/25"
        >
          <X size={20} />
        </button>
        <h3 className="pr-10 text-2xl font-bold md:text-3xl">{item.title}</h3>
        {item.subtitle && <p className="mt-1 text-gold-400">{item.subtitle}</p>}

        {person ? (
          <div className="mt-5 grid gap-6 md:grid-cols-[240px_1fr]">
            <ZoomImage
              src={item.image_url || placeholder(400, 400, "Photo", "16346b")}
              alt={item.title}
              onError={imgFallback(400, 400, "Photo")}
              className="aspect-square w-full rounded-2xl object-cover object-top"
            />
            <p className="whitespace-pre-line leading-7 text-white/85">{item.description}</p>
          </div>
        ) : (
          <>
            {item.description && (
              <p className="mt-4 whitespace-pre-line leading-7 text-white/85">{item.description}</p>
            )}
            <div className="mt-5 grid gap-6 md:grid-cols-[200px_1fr]">
              {(item.captain || item.captain_photo_url) && (
                <div className="text-center">
                  <ZoomImage
                    src={item.captain_photo_url || placeholder(300, 300, "Captain", "16346b")}
                    alt={item.captain || "Captain"}
                    onError={imgFallback(300, 300, "Captain")}
                    className="mx-auto aspect-square w-40 rounded-full border-2 border-gold-500 object-cover object-top md:w-full"
                  />
                  <p className="mt-2 text-xs uppercase tracking-wide text-gold-400">Captain</p>
                  <p className="font-semibold">{item.captain}</p>
                </div>
              )}
              {(item.team_photo_url || item.image_url) && (
                <div>
                  <p className="mb-2 text-xs uppercase tracking-wide text-gold-400">Team photo</p>
                  <ZoomImage
                    src={item.team_photo_url || item.image_url}
                    alt={`${item.title} team`}
                    onError={imgFallback(900, 500, "Team photo")}
                    className="w-full rounded-2xl object-cover"
                  />
                </div>
              )}
            </div>
            {item.captain_message && (
              <blockquote className="mt-5 rounded-xl border-l-4 border-gold-500 bg-white/10 p-4">
                <p className="text-xs uppercase tracking-wide text-gold-400">Captain's message</p>
                <p className="mt-1 whitespace-pre-line italic leading-7 text-white/90">{item.captain_message}</p>
              </blockquote>
            )}
            <div className="mt-3">
              <Row label="In-charge" value={item.incharge} photo={item.incharge_photo_url} />
            </div>
            <MasonryGallery urls={parseGallery(item.gallery)} title={item.title} />
          </>
        )}
      </div>
    </div>
  );
}

function DetailCards({ items, kind }) {
  const [sel, setSel] = useState(null);
  const person = kind === "leadership";
  return (
    <>
      <div
        className={`mt-10 grid gap-6 ${person ? "grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}
      >
        {items.map((it, i) => (
          <Reveal key={it.id} {...stagger(i)}>
            <button
              onClick={() => setSel(it)}
              className="lift group block h-full w-full overflow-hidden rounded-2xl bg-white/10 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            >
              <img
                src={it.image_url || placeholder(600, 400, it.title, "16346b")}
                alt={it.title}
                loading="lazy"
                onError={imgFallback(600, 400, it.title)}
                className={`w-full object-cover transition duration-300 group-hover:scale-105 ${person ? "aspect-square object-top" : "aspect-[3/2]"}`}
              />
              <div className="p-4">
                <h3 className="text-lg font-semibold">{it.title}</h3>
                {it.subtitle && (
                  <p className="text-xs uppercase tracking-wide text-gold-400">{it.subtitle}</p>
                )}
                <p className="mt-2 text-xs text-white/60">Click for details</p>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
      {!items.length && (
        <p className="mt-10 text-center text-white/70">Details coming soon.</p>
      )}
      {sel && <DetailModal item={sel} kind={kind} onClose={() => setSel(null)} />}
    </>
  );
}

// One card per sport; each opens its own page.
function SportCards({ items, slug }) {
  if (!items.length) return null;
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <Link key={it.id} to={`/${slug}/${it.id}`} className="lift block overflow-hidden rounded-2xl bg-white/10 focus-visible:ring-2 focus-visible:ring-gold-400">
          <img src={it.image_url || placeholder(600, 400, it.title, "16346b")} alt="" loading="lazy" onError={imgFallback(600, 400, it.title)} className="aspect-[3/2] w-full object-cover" />
          <div className="p-4">
            <h3 className="text-lg font-semibold">{it.title}</h3>
            {it.subtitle && <p className="text-sm text-gold-400">{it.subtitle}</p>}
          </div>
        </Link>
      ))}
    </div>
  );
}

// Embedded tour / video (first item's link). YouTube links are converted to embeds; other URLs (360° tours etc.) are framed as-is.
function Embed({ item }) {
  const url = item?.file_url && item.file_url !== "#" ? item.file_url : "";
  const yt = youtubeId(url);
  const src = yt ? `https://www.youtube.com/embed/${yt}` : url;
  return (
    <Reveal from="up">
      <div className="mt-8 aspect-video w-full overflow-hidden rounded-2xl bg-navy-900 shadow-2xl">
        {/^https?:\/\//.test(src) ? (
          <iframe
            src={src}
            title={item.title || "Virtual tour"}
            className="h-full w-full"
            allow="fullscreen; autoplay; xr-spatial-tracking"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/60">
            The virtual tour will be available soon.
          </div>
        )}
      </div>
    </Reveal>
  );
}

// Path of nav nodes leading to `path`, e.g. [About Us, Vision & Mission].
const trailTo = (nodes, path, acc = []) => {
  for (const n of nodes) {
    if (n.to === path) return [...acc, n];
    const r = n.children && trailTo(n.children, path, [...acc, n]);
    if (r) return r;
  }
  return null;
};

// Small breadcrumb above the title: Home › About Us › Vision & Mission.
function Breadcrumb({ path }) {
  const trail = trailTo(NAV, path);
  if (!trail || trail.length < 2) return null;
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-2 flex flex-wrap items-center gap-1 text-xs text-white/80"
    >
      <Link to="/" className="hover:text-gold-400">
        Home
      </Link>
      {trail.map((n, i) => (
        <span key={n.to} className="flex items-center gap-1">
          <ChevronRight size={12} />
          {i < trail.length - 1 ? (
            <Link to={n.to} className="hover:text-gold-400">
              {n.label}
            </Link>
          ) : (
            <span className="text-gold-400">{n.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export default function DynamicPage() {
  // Full path is the page slug, so nested pages like /about-us/vision-mission work.
  const slug = decodeURIComponent(useLocation().pathname).replace(
    /^\/+|\/+$/g,
    "",
  );
  const [page, setPage] = useState(null);
  const [state, setState] = useState("loading");
  const [heroZoom, setHeroZoom] = useState(false);

  useEffect(() => {
    setState("loading");
    getPage(slug)
      .then((p) => {
        setPage(p);
        setState("ok");
        document.title = `${p.title} | Adarsh Vidya Mandir`;
      })
      .catch((e) => setState(e.response?.status === 404 ? "missing" : "error"));
  }, [slug]);

  if (state !== "ok") {
    return (
      <SiteLayout>
        <div className="section min-h-[50vh] text-center text-white/80">
          {state === "loading"
            ? "Loading…"
            : state === "missing"
              ? "Page not found."
              : "Could not load this page."}
        </div>
      </SiteLayout>
    );
  }

  const L = page.layout;
  // Sports / leadership / activities / working committee pages use the banner as a large group-photo hero.
  const bigHero = (["sports", "leadership"].includes(L) || slug === "about-us/working-committee") && page.banner_url;
  return (
    <SiteLayout>
      <section
        className={`relative flex items-end bg-navy-900 bg-cover bg-center ${bigHero ? "h-72 md:h-[30rem]" : "h-48 md:h-64"}`}
        style={
          page.banner_url
            ? { backgroundImage: `url(${page.banner_url})` }
            : undefined
        }
      >
        <div className={`absolute inset-0 bg-gradient-to-t ${bigHero ? "from-navy-950/85 via-transparent to-transparent" : "from-navy-950/90 to-navy-950/30"}`} />
        {bigHero && (
          <button
            onClick={() => setHeroZoom(true)}
            aria-label="View full photo"
            className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium transition hover:bg-black/70"
          >
            <Maximize2 size={14} /> View photo
          </button>
        )}
        <div className="relative px-4 pb-6 md:px-10 lg:px-20">
          <Breadcrumb path={`/${slug}`} />
          <Reveal from="left" distance={160}>
            <h1 className="text-3xl font-bold md:text-5xl">{slug === WELCOME ? "Welcome Message" : page.title}</h1>
          </Reveal>
          {page.subtitle && (
            <Reveal from="right" distance={160} delay={120}>
              <p className="mt-1 text-white/90">{page.subtitle}</p>
            </Reveal>
          )}
        </div>
      </section>

      {L === "why-avm" && <WhyAVM />}
      <div className={`section mx-auto max-w-9xl  bg-navy-700 ${L === "why-avm" ? "hidden" : ""}`}>
        {L === "sports" && <div className="mb-10"><InCharge page={page} /></div>}
        {L === "process" && <div className="mb-12"><ProcessSteps items={page.items} /></div>}
        {slug === "about-us/about-avm" ? (
          <AboutStory body={page.body} image={page.image_url} title={page.title} />
        ) : L === "profile" ? (
          <>
            {slug === WELCOME && <h2 className="mb-8 text-2xl font-bold md:text-3xl">{page.title}</h2>}
            <Profile person={page.items[0]} image={page.image_url} body={page.body} />
            {slug === WELCOME && <ViceMessage />}
          </>
        ) : (
          <div
            className={
              page.image_url
                ? "grid items-start gap-8 md:grid-cols-[220px_1fr]"
                : ""
            }
          >
            {page.image_url && (
              <Reveal from="left">
                <div className="lift rounded-2xl bg-white p-5 shadow-xl">
                  <img
                    src={page.image_url}
                    alt={page.title}
                    onError={imgFallback(400, 400, page.title)}
                    className="mx-auto aspect-square w-full max-w-[200px] object-contain"
                  />
                </div>
              </Reveal>
            )}
            <Reveal from="right">
              <RichText text={page.body} className="max-w-1xl" />
            </Reveal>
          </div>
        )}
        {page.file_url && page.file_url !== "#" && (
          <Reveal from="up">
            <a
              href={
                /\/backend\/uploads\//.test(page.file_url)
                  ? downloadPageUrl(slug)
                  : page.file_url
              }
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold mt-8 !px-6 !py-3 text-base"
            >
              <Download size={18} /> {page.file_label || "Download PDF"}
            </a>
          </Reveal>
        )}
        {L === "embed" && <Embed item={page.items[0]} />}
        {L === "cards" &&
          (slug.startsWith("pastoral") ? (
            <SplitCards items={page.items} />
          ) : (
            <Cards items={page.items} />
          ))}
        {L === "tabs" && (
          <Reveal from="up">
            <FacilityTabs items={page.items} />
          </Reveal>
        )}
        {L === "members" && (slug === "about-us/working-committee" ? <Committee items={page.items} /> : slug.startsWith("pastoral/house-system/") ? <HouseMembers items={page.items} slug={slug} /> : <Members items={page.items} />)}
        {L === "leadership" && <LeaderMessages page={page} />}
        {L === "achievements" && <Achievements items={page.items} />}
        {L === "sports" && <SportCards items={page.items} slug={slug} />}
        {slug === "sports-and-activities/sports-overview" && <AchievementsSection />}
        {L === "sports" && <MasonryGallery urls={parseGallery(page.gallery)} title={page.title} />}
        {L === "downloads" && <Downloads items={page.items} />}
        {L === "faculty" && <Faculty items={page.items} />}
        {L === "papers" && <Papers items={page.items} />}
        {L === "contact" && <ContactSection />}
      </div>
      {heroZoom && (
        <Lightbox src={page.banner_url} alt={page.title} onClose={() => setHeroZoom(false)} />
      )}
      {L === "testimonials" && <Testimonials />}
      {L === "registration" && (
        <div className="section bg-navy-700">
          <RegistrationForm />
        </div>
      )}
      {L === "admission" && (
        <Reveal from="left" clip>
          <AdmissionForm showHeading={false} />
        </Reveal>
      )}
    </SiteLayout>
  );
}
