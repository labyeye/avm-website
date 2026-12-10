import { Link } from 'react-router-dom';

export default function About({ text, heading, subheading }) {
  const paragraphs = (text || '').split(/\n{2,}/).filter(Boolean);
  return (
    <section id="about" className="section scroll-mt-20 bg-navy-700">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-3xl font-semibold md:text-4xl">{heading || 'Welcome to Adarsh Vidya Mandir'}</h2>
        <p className="mb-6 mt-2 text-lg text-white/90">{subheading || 'A Legacy of Excellence in Muzaffarpur, Bihar'}</p>
        <div className="space-y-4 text-base leading-relaxed text-white/90 text-justify [text-align-last:center]">
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <Link to="/about-us/about-avm" className="btn-gold mt-6">Read more</Link>
      </div>
    </section>
  );
}
