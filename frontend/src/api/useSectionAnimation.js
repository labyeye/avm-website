import { useEffect } from 'react';

// Fades each section's content up every time it scrolls into view, including sections loaded later.
// Uses the Web Animations API, so no styles are left behind once an animation ends.
export default function useSectionAnimation(pathname) {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver || !Element.prototype.animate) return undefined;
    const visible = new WeakSet();
    // Cards inside grids / wrapped rows pop in one after another instead of all at once.
    const stagger = (section) => {
      const kids = [...section.querySelectorAll(':scope .grid > *, :scope .flex-wrap > *')]
        .filter((el) => !el.closest('[data-reveal]') && !el.matches('[class*="animate-"], [class*="absolute"], [class*="fixed"]') && el.getBoundingClientRect().height > 0)
        .slice(0, 24);
      kids.forEach((el, i) => el.animate(
        [{ opacity: 0, transform: 'translateY(28px) scale(.96)' }, { opacity: 1, transform: 'none' }],
        { duration: 600, delay: 180 + Math.min(i, 9) * 70, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' },
      ));
    };
    const play = (section) => {
      stagger(section);
      // Skip overlays (they are positioned, not content) and parts that <Reveal> already animates.
      [...section.children]
        .filter((el) => !el.matches('[data-reveal]') && !el.querySelector(':scope > [data-reveal]') && !['absolute', 'fixed'].includes(getComputedStyle(el).position))
        .forEach((el, i) => el.animate(
          [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }],
          { duration: 700, delay: Math.min(i, 5) * 100, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' },
        ));
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) visible.delete(e.target);
      else if (!visible.has(e.target)) { visible.add(e.target); play(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });

    const seen = new WeakSet();
    const scan = () => document.querySelectorAll('main section, main .section, footer').forEach((el) => {
      if (seen.has(el) || el.closest('[data-reveal]') || el.parentElement.closest('main section, main .section')) return;
      seen.add(el);
      io.observe(el);
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);
}
