import { ArrowRight } from 'lucide-react';

interface FinalCtaSectionProps {
  onStartExchange: () => void;
}

export function FinalCtaSection({ onStartExchange }: FinalCtaSectionProps) {
  return (
    <section
      className="relative min-h-[78vh] flex items-center justify-center py-28 sm:py-36 px-6 overflow-hidden bg-[#06090E]"
      aria-labelledby="finale-heading"
    >
      {/* Festive atmospheric background */}
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}images/cta-finale.jpg`}
          alt="Snow-dusted evergreen pine branches illuminated by warm golden fairy lights against a serene midnight-blue winter sky."
          className="w-full h-full object-cover object-center opacity-90"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(7,10,15,0.42) 0%, rgba(7,10,15,0.78) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,10,15,1) 0%, rgba(7,10,15,0) 24%, rgba(7,10,15,0) 76%, rgba(7,10,15,1) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[820px] mx-auto text-center reveal-on-scroll">
        <div className="editorial-frame gilded-frame rounded-[12px] bg-[#070A0F]/62 backdrop-blur-xl px-7 py-14 sm:px-14 sm:py-20">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-medium tracking-[0.28em] uppercase text-[#EFE0B6]/88 mb-7">
            <span className="text-[#DFC07A] animate-star-twinkle" aria-hidden="true">✦</span>
            <span>The Christmas Edition · 2026</span>
            <span className="text-[#DFC07A] animate-star-twinkle" aria-hidden="true">✦</span>
          </p>

          <h2
            id="finale-heading"
            className="font-display font-light text-[clamp(2.6rem,5.8vw,5rem)] leading-[1.03] text-[#F5F0E6] mb-6"
          >
            Make this Christmas{' '}
            <span className="italic text-champagne-gradient">one to remember.</span>
          </h2>

          <p className="text-[15px] sm:text-[16px] text-[#F5F0E6]/66 font-light leading-[1.75] max-w-[460px] mx-auto mb-10">
            Gather your circle, seal every pairing in secret, and unwrap a moment that feels genuinely special.
          </p>

          <button
            onClick={onStartExchange}
            className="btn-primary group px-10 py-4 text-[13px] tracking-[0.12em] uppercase"
          >
            <span>Start your gift exchange</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.75} />
          </button>

          <div className="mt-10 pt-7 border-t border-[#DFC07A]/[0.14] flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/48">
            <span>Zero accounts required</span>
            <span className="text-[#DFC07A]/50 hidden sm:inline" aria-hidden="true">✦</span>
            <span>Host-blind matching</span>
            <span className="text-[#DFC07A]/50 hidden sm:inline" aria-hidden="true">✦</span>
            <span>4-digit Secret PIN</span>
          </div>
        </div>
      </div>
    </section>
  );
}
