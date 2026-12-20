import { useState } from 'react';
import { Lock, RotateCcw } from 'lucide-react';

export function SecretSection() {
  const [isUnsealed, setIsUnsealed] = useState(false);

  return (
    <section
      className="relative min-h-[82vh] flex items-center py-28 sm:py-36 bg-[#05070B] overflow-hidden"
      aria-labelledby="secret-heading"
    >
      {/* Dramatic Wax-Sealed Envelope Photography */}
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}images/secret-envelope.jpg`}
          alt="A deckle-edged charcoal and ivory cotton envelope sealed with a glossy deep crimson wax seal embossed with a star on midnight silk velvet."
          className="w-full h-full object-cover object-[72%_center] opacity-85"
          loading="lazy"
        />
        {/* Deep obsidian left gradient for dramatic editorial readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,7,11,0.96) 0%, rgba(5,7,11,0.82) 38%, rgba(5,7,11,0.28) 72%, rgba(5,7,11,0.55) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,10,15,0.95) 0%, rgba(5,7,11,0) 20%, rgba(5,7,11,0) 80%, rgba(7,10,15,1) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto w-full px-6 sm:px-10 lg:px-14">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 reveal-on-scroll">
            <div className="flex items-center gap-4 mb-6">
              <span className="w-8 h-px bg-[#DFC07A]/60" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC07A]">
                Private matching
              </span>
            </div>

            <h2
              id="secret-heading"
              className="font-display font-light text-[clamp(2.6rem,5vw,4.5rem)] leading-[1.04] text-[#F5F0E6] mb-7"
            >
              Some surprises are worth{' '}
              <span className="italic text-[#EFE0B6]">keeping secret.</span>
            </h2>

            <p className="text-[15px] sm:text-[17px] text-[#F5F0E6]/70 font-light leading-[1.8] max-w-[500px] mb-10">
              Every pairing is sealed behind a unique, encrypted reveal link. Assignments stay completely private — never stored in a shared sheet, never visible to the organizer, and opened solely by the person meant to receive them.
            </p>

            {/* Minimal Privacy Assurances */}
            <div className="grid sm:grid-cols-2 gap-6 border-t border-[#F5F0E6]/12 pt-8 mb-10 max-w-[500px]">
              <div>
                <p className="text-[12px] tracking-[0.16em] uppercase text-[#EFE0B6] mb-2 flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#DFC07A]" strokeWidth={1.5} />
                  Zero host peeking
                </p>
                <p className="text-[13px] text-[#F5F0E6]/56 font-light leading-[1.65]">
                  Organizers can share every link cleanly without ever seeing who drew whom.
                </p>
              </div>
              <div>
                <p className="text-[12px] tracking-[0.16em] uppercase text-[#EFE0B6] mb-2">
                  Private reveal links
                </p>
                <p className="text-[13px] text-[#F5F0E6]/56 font-light leading-[1.65]">
                  Each recipient receives their own sealed link — ready whenever they are.
                </p>
              </div>
            </div>

            {/* Interactive Sample Seal Break */}
            <div className="flex flex-wrap items-center gap-5">
              {!isUnsealed ? (
                <button
                  onClick={() => setIsUnsealed(true)}
                  className="group inline-flex items-center gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC07A] rounded-full pr-4"
                >
                  <span className="wax-seal-btn w-14 h-14 flex items-center justify-center flex-shrink-0">
                    <span className="font-display text-lg text-[#EFE0B6]/90 select-none">✦</span>
                  </span>
                  <span className="text-left">
                    <span className="block text-[12px] tracking-[0.2em] uppercase text-[#EFE0B6] group-hover:text-[#DFC07A] transition-colors">
                      Preview a sealed reveal
                    </span>
                    <span className="block text-[12px] text-[#F5F0E6]/48 font-light">
                      Click the wax seal to open a sample assignment
                    </span>
                  </span>
                </button>
              ) : (
                <div className="animate-scale-in w-full max-w-[440px] rounded-[6px] bg-[#0B0F17]/92 backdrop-blur-xl border border-[#DFC07A]/35 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="text-[10px] tracking-[0.24em] uppercase text-[#DFC07A] mb-1">
                        Sample private reveal
                      </p>
                      <p className="text-[12px] text-[#F5F0E6]/50">You are gifting for</p>
                    </div>
                    <button
                      onClick={() => setIsUnsealed(false)}
                      className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#F5F0E6]/50 hover:text-[#DFC07A] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reseal
                    </button>
                  </div>
                  <p className="font-display italic text-4xl text-[#EFE0B6] mb-3">
                    Ananya Sharma
                  </p>
                  <p className="text-[13px] text-[#F5F0E6]/66 font-light leading-[1.6]">
                    Loves filter coffee, forest-green wool stoles, and handwritten journals. Budget: ₹2,000.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
