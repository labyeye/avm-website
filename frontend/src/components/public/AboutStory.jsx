import { BookOpen, Building2, Eye, Quote, Sparkles, Target } from 'lucide-react';
import Reveal from './Reveal';
import RichText from './RichText';
import ZoomImage from './ZoomImage';

const ICONS = [[/story|history/i, BookOpen], [/campus/i, Building2], [/vision/i, Eye], [/mission/i, Target]];

// "Intro\n\n## Heading\n\nText…" (the format edited in admin → Content) -> intro + sections.
const parse = (body = '') => {
  const [intro, ...rest] = body.replace(/\r\n/g, '\n').split(/^## +/m);
  return {
    intro: intro.trim(),
    sections: rest.map((chunk) => {
      const [title, ...text] = chunk.split('\n');
      return { title: title.trim(), text: text.join('\n').trim() };
    }),
  };
};

// About page: lead text beside a large photo, one card per section, and the motto as a closing banner.
export default function AboutStory({ body, image, title }) {
  const { intro, sections } = parse(body);
  const motto = sections.find((s) => /motto/i.test(s.title));
  const cards = sections.filter((s) => s !== motto);
  return (
    <div className="mx-auto max-w-6xl">
      <div className={`grid items-center gap-8 md:gap-12 ${image ? 'md:grid-cols-2' : ''}`}>
        {intro && (
          <Reveal from="left">
            <div className="border-l-4 border-gold-500 pl-5">
              <p className="whitespace-pre-line text-xl font-medium leading-relaxed md:text-2xl">{intro}</p>
            </div>
          </Reveal>
        )}
        {image && (
          <Reveal from="right">
            <ZoomImage src={image} alt={title} className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl" />
          </Reveal>
        )}
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {cards.map((s, i) => {
          const Icon = ICONS.find(([re]) => re.test(s.title))?.[1] || Sparkles;
          return (
            // A last card left alone on its row takes the full width.
            <div key={s.title} className={cards.length % 2 && i === cards.length - 1 ? 'md:col-span-2' : ''}>
              <Reveal from="up" delay={(i % 2) * 120}>
                <article className="lift rounded-2xl border border-white/10 bg-white/10 p-6 md:min-h-44">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500 text-navy-950"><Icon size={22} /></span>
                  <h2 className="mt-4 text-xl font-bold">{s.title}</h2>
                  <RichText text={s.text} className="mt-2 text-[15px]" />
                </article>
              </Reveal>
            </div>
          );
        })}
      </div>

      {motto && (
        <Reveal from="up">
          <div className="keep-dark mt-8 rounded-3xl bg-navy-900 px-6 py-10 text-center text-white">
            <Quote size={28} className="mx-auto text-gold-400" />
            <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-gold-400">{motto.title}</p>
            <p className="mx-auto mt-3 max-w-3xl whitespace-pre-line text-2xl font-semibold leading-relaxed md:text-3xl">{motto.text}</p>
          </div>
        </Reveal>
      )}
    </div>
  );
}
