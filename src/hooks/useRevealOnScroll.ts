import { useEffect } from 'react';

/**
 * Attaches an IntersectionObserver to `.reveal-on-scroll` elements.
 * Re-runs cleanly whenever `key` changes (e.g., returning to the landing page
 * after exiting the workspace) so newly mounted sections never stay hidden.
 */
export function useRevealOnScroll(key: string | boolean | number = 0) {
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll');
    if (!elements.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [key]);
}
