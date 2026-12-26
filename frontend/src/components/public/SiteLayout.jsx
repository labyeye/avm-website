import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import NoticeTicker from './NoticeTicker';
import Footer from './Footer';
import Reveal from './Reveal';
import AdmissionBanner from './AdmissionBanner';
import AdmissionsOpenButton from './AdmissionsOpenButton';
import FloatingActions from './FloatingActions';
import useSettings from '../../api/useSettings';
import useSectionAnimation from '../../api/useSectionAnimation';

export default function SiteLayout({ children }) {
  const settings = useSettings();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useSectionAnimation(pathname);
  return (
    <>
      {/* Menu, notices and admissions strip stay on screen together while scrolling. */}
      <div className="sticky top-0 z-40">
        <Navbar />
        <NoticeTicker />
        <AdmissionBanner text={settings.admission_banner} />
      </div>
      <main key={pathname} className="theme-light animate-pageIn">{children}</main>
      <FloatingActions settings={settings} />
      {settings.admission_button_visible === 'true' && <AdmissionsOpenButton />}
      <Reveal from="up" clip><Footer settings={settings} /></Reveal>
    </>
  );
}
