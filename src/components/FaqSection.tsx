import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

interface FaqItem {
  q: string;
  a: string;
}

const faqs: FaqItem[] = [
  {
    q: 'Can the organizer see who drew whom?',
    a: 'No. Secret Santa, Sorted generates a unique, sealed reveal link for every participant. As the host, you simply distribute each link — pairings stay completely private from start to finish.',
  },
  {
    q: 'Do participants need to create an account?',
    a: 'Not at all. Gather names and optional email or wishlist hints right in the studio. Participants open their private reveal link directly in the browser with zero sign-up friction.',
  },
  {
    q: 'Can we prevent couples or family members from matching?',
    a: 'Yes. Set any number of exclusion rules before generating matches. Our pairing engine guarantees a complete, valid circle that honours every rule you define.',
  },
  {
    q: 'How do wishlists and gift preferences work?',
    a: 'Participants can privately note gift ideas, personal interests, favourite colours, dietary or sizing preferences, and direct product links — visible solely to the person gifting for them.',
  },
  {
    q: 'Is my exchange data private?',
    a: 'Yes. Reveal tokens are unique to each participant and can be protected with a 4-digit Secret PIN. Nobody outside your exchange can view your guest list, rules, or pairings.',
  },
  {
    q: 'How does the 4-digit Secret PIN lock work?',
    a: 'Anyone can lock their reveal with a 4-digit PIN (stored as a salted SHA-256 hash—never plaintext). Opening the 3D gift box then requires entering the matching code on our luxury PIN vault before unwrapping.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative py-28 sm:py-36 bg-[#070A0F] overflow-hidden"
      aria-labelledby="faq-heading"
    >
      {/* Ambient velvet glow */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 -translate-x-1/2 top-0 w-[680px] h-[360px] rounded-full blur-[140px] opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(223,192,122,0.35) 0%, transparent 72%)' }}
      />

      <div className="relative max-w-[920px] mx-auto px-6 sm:px-10">
        <div className="text-center mb-16 sm:mb-20 reveal-on-scroll">
          <div className="inline-flex items-center gap-4 mb-6">
            <span className="w-8 h-px bg-[#DFC07A]/60" aria-hidden="true" />
            <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC07A] inline-flex items-center gap-2">
              <span className="animate-star-twinkle" aria-hidden="true">✦</span>
              Questions
            </span>
            <span className="w-8 h-px bg-[#DFC07A]/60" aria-hidden="true" />
          </div>
          <h2
            id="faq-heading"
            className="font-display font-light text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1.08] text-[#F5F0E6]"
          >
            Everything you need to know.
          </h2>
        </div>

        <div className="space-y-3.5 reveal-on-scroll">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`rounded-[10px] border transition-all duration-400 backdrop-blur-md ${
                  isOpen
                    ? 'bg-[#0C1119]/90 border-[#DFC07A]/35 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(239,224,182,0.12)]'
                    : 'bg-[#0A0E16]/55 border-[#F5F0E6]/[0.08] hover:border-[#DFC07A]/22 hover:bg-[#0B1018]/75'
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-5 px-6 sm:px-8 py-5 sm:py-6 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DFC07A] rounded-[10px]"
                >
                  <span className="flex items-baseline gap-4 sm:gap-5 min-w-0">
                    <span className="font-mono text-[11px] tracking-[0.18em] text-[#DFC07A]/70 flex-shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`font-display text-[21px] sm:text-[25px] font-light leading-snug transition-colors ${
                        isOpen ? 'text-[#EFE0B6]' : 'text-[#F5F0E6] group-hover:text-[#EFE0B6]'
                      }`}
                    >
                      {item.q}
                    </span>
                  </span>
                  <span
                    className={`flex-shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 ${
                      isOpen
                        ? 'border-[#DFC07A]/60 bg-[#DFC07A]/12 text-[#EFE0B6]'
                        : 'border-[#F5F0E6]/14 text-[#DFC07A] group-hover:border-[#DFC07A]/50'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-500 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-[15px] text-[#F5F0E6]/66 font-light leading-[1.8] max-w-[680px] pl-[52px] sm:pl-[62px] pr-6 sm:pr-12 pb-6">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
