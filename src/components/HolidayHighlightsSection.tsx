import { useState } from 'react';
import { Lock, ShieldCheck, Gift, Users, Sparkles, ArrowRight } from 'lucide-react';

interface HolidayHighlightsSectionProps {
  onStartExchange: () => void;
}

const INTEREST_TAGS = [
  'Ceramic pour-over',
  'Vinyl records',
  'Single-estate coffee',
  'Cashmere stole',
  'Hardcover classics',
  'Cedarwood candle',
  'Dark chocolate',
  'Analog film',
];

export function HolidayHighlightsSection({ onStartExchange }: HolidayHighlightsSectionProps) {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [pinPreview, setPinPreview] = useState<string>('12');

  const budgetExamples =
    currency === 'INR'
      ? ['₹500', '₹1,500', '₹3,000']
      : ['$20', '$50', '$100'];

  const handleTapMiniDigit = () => {
    setPinPreview((prev) => (prev.length >= 4 ? '1' : prev + String((prev.length + 2) % 10)));
  };

  return (
    <section
      className="relative py-24 sm:py-32 bg-[#070A0F] overflow-hidden"
      aria-labelledby="highlights-heading"
    >
      {/* Subtle ambient glows */}
      <div
        aria-hidden="true"
        className="absolute left-1/4 top-1/2 -translate-y-1/2 w-[560px] h-[420px] rounded-full blur-[150px] opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #143228 0%, transparent 72%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute right-0 top-10 w-[420px] h-[420px] rounded-full blur-[140px] opacity-16 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(223,192,122,0.4) 0%, transparent 72%)' }}
      />

      <div className="relative max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 sm:mb-16 reveal-on-scroll">
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <span className="w-8 h-px bg-[#DFC07A]/60" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC07A] inline-flex items-center gap-2">
                <span className="animate-star-twinkle" aria-hidden="true">✦</span>
                Crafted for modern gifting
              </span>
            </div>
            <h2
              id="highlights-heading"
              className="font-display font-light text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] text-[#F5F0E6]"
            >
              Every detail, <span className="italic text-[#EFE0B6]">considered.</span>
            </h2>
          </div>

          <button
            onClick={onStartExchange}
            className="self-start lg:self-end inline-flex items-center gap-2.5 text-[12px] tracking-[0.18em] uppercase text-[#DFC07A] hover:text-[#EFE0B6] transition-colors cursor-pointer group pb-1 border-b border-[#DFC07A]/30 hover:border-[#EFE0B6]"
          >
            <span>Open the atelier</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.6} />
          </button>
        </div>

        {/* Modern Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5 sm:gap-6 reveal-on-scroll">
          {/* Card 1: Host-Blind Privacy (Wide) */}
          <article className="md:col-span-6 lg:col-span-7 rounded-[12px] gilded-frame bg-[#0B0F17]/82 backdrop-blur-xl p-7 sm:p-9 flex flex-col justify-between gap-8 group hover:border-[#DFC07A]/40 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#DFC07A] mb-2">
                  Host-blind architecture
                </p>
                <h3 className="font-display text-3xl sm:text-[34px] font-light text-[#F5F0E6] leading-tight">
                  Even the organizer stays surprised.
                </h3>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#143228]/70 border border-[#DFC07A]/30 flex items-center justify-center text-[#EFE0B6] flex-shrink-0">
                <ShieldCheck className="w-5 h-5" strokeWidth={1.4} />
              </div>
            </div>

            <div className="rounded-[8px] border border-[#F5F0E6]/[0.09] bg-[#070A0F]/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block text-[10px] tracking-[0.2em] uppercase text-[#F5F0E6]/40 mb-1">
                  Sealed personal reveal link
                </span>
                <code className="font-mono text-[12px] sm:text-[13px] text-[#EFE0B6]/85 truncate block">
                  secretsanta.app/#reveal/ananya/•••8fA9kQ2
                </code>
              </div>
              <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#143228]/55 border border-[#2A624E]/60 text-[10px] tracking-[0.14em] uppercase text-[#9AD0B8] flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6BB392]" aria-hidden="true" />
                Encrypted
              </span>
            </div>
          </article>

          {/* Card 2: Interactive 4-Digit Secret PIN Preview */}
          <article
            onClick={handleTapMiniDigit}
            className="md:col-span-3 lg:col-span-5 rounded-[12px] gilded-frame bg-gradient-to-br from-[#0F241D]/75 via-[#0B0F17]/90 to-[#0B0F17] p-7 sm:p-9 flex flex-col justify-between gap-7 cursor-pointer group hover:border-[#DFC07A]/45 transition-all"
            title="Click to preview PIN entry"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#DFC07A] mb-2">
                  Secret vault · Tap to test
                </p>
                <h3 className="font-display text-3xl font-light text-[#F5F0E6] leading-tight">
                  4-digit PIN lock.
                </h3>
              </div>
              <Lock className="w-5 h-5 text-[#DFC07A]" strokeWidth={1.4} />
            </div>

            <div className="flex items-center justify-center gap-3 py-2">
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < pinPreview.length;
                return (
                  <div
                    key={idx}
                    className={`w-12 h-14 rounded-[8px] border flex items-center justify-center transition-all duration-200 ${
                      filled
                        ? 'border-[#DFC07A]/60 bg-[#DFC07A]/[0.1]'
                        : 'border-[#F5F0E6]/[0.12] bg-[#070A0F]/65'
                    }`}
                  >
                    {filled && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#DFC07A] shadow-[0_0_10px_rgba(223,192,122,0.7)] animate-pin-pop" />
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-[12px] text-[#F5F0E6]/52 font-light">
              Hashed with salted SHA-256 so nobody can peek at your recipient.
            </p>
          </article>

          {/* Card 3: Zero Accounts Metric */}
          <article className="md:col-span-3 lg:col-span-4 rounded-[12px] border border-[#F5F0E6]/[0.09] bg-[#0B0F17]/75 backdrop-blur-xl p-7 flex flex-col justify-between gap-6 hover:border-[#DFC07A]/30 transition-colors">
            <Users className="w-5 h-5 text-[#DFC07A]" strokeWidth={1.4} />
            <div>
              <p className="font-display text-5xl sm:text-6xl font-light text-[#EFE0B6] leading-none tabular-nums">
                0
              </p>
              <p className="text-[12px] tracking-[0.2em] uppercase text-[#F5F0E6]/55 mt-3">
                Accounts or downloads required
              </p>
              <p className="text-[13px] text-[#F5F0E6]/48 font-light mt-2 leading-relaxed">
                Send a single link over WhatsApp, iMessage, or Slack and open directly in the browser.
              </p>
            </div>
          </article>

          {/* Card 4: Interactive Budget Currency Switcher */}
          <article className="md:col-span-3 lg:col-span-4 rounded-[12px] border border-[#F5F0E6]/[0.09] bg-[#0B0F17]/75 backdrop-blur-xl p-7 flex flex-col justify-between gap-6 hover:border-[#DFC07A]/30 transition-colors">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#DFC07A]">
                Smart budgets
              </span>
              <div className="inline-flex rounded-full p-0.5 bg-[#070A0F] border border-[#F5F0E6]/[0.1]">
                {(['INR', 'USD'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                      currency === code
                        ? 'bg-[#DFC07A] text-[#070A0F] font-medium'
                        : 'text-[#F5F0E6]/55 hover:text-[#F5F0E6]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-2xl sm:text-[26px] font-light text-[#F5F0E6] mb-3">
                Live budget guardrails.
              </h3>
              <div className="flex flex-wrap gap-2">
                {budgetExamples.map((amt) => (
                  <span
                    key={amt}
                    className="px-3 py-1 rounded-full border border-[#DFC07A]/25 bg-[#DFC07A]/[0.06] font-mono text-[12px] text-[#EFE0B6]"
                  >
                    {amt}
                  </span>
                ))}
              </div>
            </div>
          </article>

          {/* Card 5: Curated Wishlists */}
          <article className="md:col-span-3 lg:col-span-4 rounded-[12px] border border-[#F5F0E6]/[0.09] bg-[#0B0F17]/75 backdrop-blur-xl p-7 flex flex-col justify-between gap-6 hover:border-[#DFC07A]/30 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#DFC07A]">
                Private wishlists
              </span>
              <Gift className="w-5 h-5 text-[#DFC07A]" strokeWidth={1.4} />
            </div>

            <div className="flex flex-wrap gap-2">
              {INTEREST_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full border border-[#F5F0E6]/[0.09] bg-[#F5F0E6]/[0.03] text-[11px] text-[#F5F0E6]/74"
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>

          {/* Card 6: Interactive 3D Reveal Banner */}
          <article className="md:col-span-6 lg:col-span-12 rounded-[12px] gilded-frame bg-[#0B0F17] overflow-hidden grid lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-10 space-y-4">
              <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.24em] uppercase text-[#DFC07A]">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                Three-act gift ceremony
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-light text-[#F5F0E6]">
                A moment designed to be <span className="italic text-[#EFE0B6]">remembered.</span>
              </h3>
              <p className="text-[14px] text-[#F5F0E6]/62 font-light max-w-[520px] leading-relaxed">
                From the first shimmer of the ribbon to the golden ember burst inside our interactive 3D emerald gift box, every reveal feels like unwrapping something truly special.
              </p>
            </div>
            <div className="lg:col-span-5 relative h-[220px] lg:h-full min-h-[220px]">
              <img
                src={`${import.meta.env.BASE_URL}images/reveal-emerald-box.jpg`}
                alt="Emerald-green linen Christmas gift box tied with champagne satin ribbon."
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0B0F17] via-[#0B0F17]/35 to-transparent hidden lg:block"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-transparent to-transparent lg:hidden"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
