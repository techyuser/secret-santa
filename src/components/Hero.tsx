import { ArrowRight } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { useChristmasCountdown } from '../hooks/useChristmasCountdown';

const HeroAtmosphere3D = lazy(() => import('./three/HeroAtmosphere3D'));

interface HeroProps {
  onCreateExchange: () => void;
  onJoinExchange: () => void;
}

export function Hero({ onCreateExchange, onJoinExchange }: HeroProps) {
  const [scrollY, setScrollY] = useState(0);
  const countdown = useChristmasCountdown();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(Math.min(window.scrollY, 900));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const bgOffset = scrollY * 0.18;
  const contentOffset = scrollY * 0.08;
  const contentOpacity = Math.max(0.25, 1 - scrollY / 760);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] w-full flex items-center overflow-hidden bg-[#070A0F]"
      aria-label="Secret Santa, Sorted — Christmas Campaign Hero"
    >
      {/* Background photorealistic Christmas interior with subtle parallax */}
      <div
        className="absolute inset-0 z-0 will-change-transform"
        style={{ transform: `translate3d(0, ${bgOffset}px, 0)` }}
      >
        <img
          src={`${import.meta.env.BASE_URL}images/hero-interior.jpg`}
          alt="A grand Christmas living room at night featuring a glowing evergreen tree, glass ornaments, wrapped gifts, and gentle snowfall outside an arched window."
          className="w-full h-full object-cover object-[70%_center] hero-ken-burns select-none"
          fetchPriority="high"
        />
      </div>

      {/* Layered atmospheric lighting & legibility vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'linear-gradient(95deg, rgba(7,10,15,0.92) 0%, rgba(7,10,15,0.74) 36%, rgba(7,10,15,0.22) 68%, rgba(7,10,15,0.34) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,10,15,0.38) 0%, rgba(7,10,15,0) 28%, rgba(7,10,15,0) 68%, rgba(7,10,15,1) 100%)',
        }}
      />
      {/* Warm ambient glow from the Christmas tree side */}
      <div
        aria-hidden="true"
        className="absolute right-[10%] top-[24%] w-[520px] h-[520px] rounded-full pointer-events-none z-[1] blur-[120px] animate-gold-breath"
        style={{
          background: 'radial-gradient(circle, rgba(223,192,122,0.52) 0%, rgba(158,38,51,0.12) 55%, transparent 72%)',
        }}
      />

      {/* Subtle lazy-loaded Three.js atmospheric depth layer */}
      <Suspense fallback={null}>
        <HeroAtmosphere3D />
      </Suspense>

      {/* Foreground editorial content */}
      <div
        className="relative z-10 max-w-[1380px] mx-auto w-full px-6 sm:px-10 lg:px-14 pt-28 pb-20 will-change-transform"
        style={{
          transform: `translate3d(0, ${contentOffset}px, 0)`,
          opacity: contentOpacity,
        }}
      >
        <div className="max-w-[680px]">
          {/* Seasonal Label */}
          <div
            className="flex items-center gap-3.5 mb-8 opacity-0 animate-fade-in"
            style={{ animationDelay: '120ms' }}
          >
            <span className="w-10 h-px bg-gradient-to-r from-[#DFC07A]/20 to-[#DFC07A]" aria-hidden="true" />
            <span className="text-[#DFC07A] text-xs animate-star-twinkle select-none" aria-hidden="true">✦</span>
            <span className="text-[11px] sm:text-[12px] font-medium tracking-[0.26em] uppercase text-[#EFE0B6]/90">
              THE CHRISTMAS EDITION · 2026
            </span>
          </div>

          {/* Exact Campaign Headline */}
          <h1
            className="font-display font-light uppercase text-[#F5F0E6] text-[clamp(3rem,6.8vw,6.25rem)] leading-[0.98] tracking-[0.02em] mb-8 opacity-0 animate-slide-up"
            style={{ animationDelay: '220ms' }}
          >
            <span className="block">The magic of</span>
            <span className="block">
              <span className="italic font-normal text-champagne-gradient pr-3">giving</span>
              <span>is back.</span>
            </span>
          </h1>

          {/* Supporting Copy */}
          <p
            className="text-[16px] sm:text-[18px] text-[#F5F0E6]/74 font-light leading-[1.7] max-w-[490px] mb-11 opacity-0 animate-slide-up"
            style={{ animationDelay: '340ms' }}
          >
            Bring your favourite people together. Share a little joy. Make someone&apos;s Christmas unforgettable.
          </p>

          {/* Interactive CTAs */}
          <div
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 opacity-0 animate-slide-up"
            style={{ animationDelay: '460ms' }}
          >
            <button
              onClick={onCreateExchange}
              className="btn-primary group px-8 py-4 text-[13px] tracking-[0.1em] uppercase"
            >
              <span>Create your Secret Santa</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.75} />
            </button>

            <button
              onClick={onJoinExchange}
              className="btn-secondary px-8 py-4 text-[13px] tracking-[0.1em] uppercase"
            >
              Join an exchange
            </button>
          </div>

          {/* Refined Live Christmas Countdown */}
          <div
            className="mt-12 pt-7 border-t border-[#DFC07A]/[0.16] max-w-[440px] opacity-0 animate-fade-in"
            style={{ animationDelay: '580ms' }}
            aria-label="Countdown to Christmas"
          >
            {countdown.isChristmasDay ? (
              <p className="inline-flex items-center gap-2.5 text-[12px] tracking-[0.24em] uppercase text-[#EFE0B6]">
                <span className="text-[#DFC07A] animate-star-twinkle" aria-hidden="true">✦</span>
                Merry Christmas · The magic is here
              </p>
            ) : (
              <div className="flex items-center gap-6 sm:gap-8">
                {[
                  { value: countdown.days, label: 'Days' },
                  { value: countdown.hours, label: 'Hrs' },
                  { value: countdown.minutes, label: 'Min' },
                  { value: countdown.seconds, label: 'Sec' },
                ].map((unit, idx) => (
                  <div key={unit.label} className="flex items-baseline gap-6 sm:gap-8">
                    <div>
                      <span className="block font-display text-[28px] sm:text-[34px] font-light leading-none text-[#EFE0B6] tabular-nums">
                        {String(unit.value).padStart(2, '0')}
                      </span>
                      <span className="block text-[9px] tracking-[0.26em] uppercase text-[#F5F0E6]/48 mt-1.5">
                        {unit.label}
                      </span>
                    </div>
                    {idx < 3 && (
                      <span className="h-6 w-px bg-[#DFC07A]/18 self-center" aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Minimal Scroll Cue */}
      <a
        href="#how-it-works"
        aria-label="Scroll to discover how it works"
        className="hidden sm:flex absolute bottom-9 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-3 group opacity-0 animate-fade-in"
        style={{ animationDelay: '700ms' }}
      >
        <span className="text-[10px] tracking-[0.28em] uppercase text-[#F5F0E6]/45 group-hover:text-[#DFC07A] transition-colors">
          Discover
        </span>
        <span className="w-px h-10 bg-gradient-to-b from-[#DFC07A]/70 to-transparent group-hover:h-12 transition-all duration-500" />
      </a>
    </section>
  );
}
