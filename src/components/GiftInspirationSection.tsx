import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface GiftIdea {
  id: string;
  title: string;
  category: 'cozy' | 'gourmet' | 'craft';
  priceLabel: string;
  mood: string;
  note: string;
}

const IDEAS: GiftIdea[] = [
  {
    id: 'carafe',
    title: 'Hand-thrown ceramic pour-over carafe',
    category: 'craft',
    priceLabel: '₹1,450 · $18',
    mood: 'Slow mornings',
    note: 'Speckled stoneware with a warm matte glaze for filter-coffee lovers.',
  },
  {
    id: 'candle',
    title: 'Smoked cedar & bergamot soy candle',
    category: 'cozy',
    priceLabel: '₹890 · $12',
    mood: 'Winter evening',
    note: 'Hand-poured in amber apothecary glass with a crackling wood wick.',
  },
  {
    id: 'chocolate',
    title: 'Single-origin dark chocolate tasting flight',
    category: 'gourmet',
    priceLabel: '₹950 · $14',
    mood: 'Sweet indulgence',
    note: 'Small-batch 70% cacao bars paired with cardamom, sea salt, and orange peel.',
  },
  {
    id: 'stole',
    title: 'Forest-green brushed wool stole',
    category: 'cozy',
    priceLabel: '₹2,200 · $28',
    mood: 'Timeless warmth',
    note: 'Feather-light weave in deep evergreen that elevates every winter coat.',
  },
  {
    id: 'journal',
    title: 'Linen-bound unruled reading journal',
    category: 'craft',
    priceLabel: '₹1,150 · $15',
    mood: 'Quiet reflection',
    note: 'Fountain-pen friendly cotton paper wrapped in warm ivory bookcloth.',
  },
  {
    id: 'roast',
    title: 'Chikmagalur winter harvest coffee tin',
    category: 'gourmet',
    priceLabel: '₹780 · $11',
    mood: 'Artisan roast',
    note: 'Limited micro-lot beans with tasting notes of toasted hazelnut and cocoa.',
  },
];

const FILTERS: Array<{ id: 'all' | GiftIdea['category']; label: string }> = [
  { id: 'all', label: 'All curations' },
  { id: 'cozy', label: 'Cozy & Warm' },
  { id: 'gourmet', label: 'Gourmet' },
  { id: 'craft', label: 'Design & Craft' },
];

export function GiftInspirationSection() {
  const [activeFilter, setActiveFilter] = useState<'all' | GiftIdea['category']>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible =
    activeFilter === 'all' ? IDEAS : IDEAS.filter((item) => item.category === activeFilter);

  const handleCopy = async (idea: GiftIdea) => {
    try {
      await navigator.clipboard.writeText(`${idea.title} (${idea.priceLabel})`);
      setCopiedId(idea.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === idea.id ? null : prev)), 1800);
    } catch {
      // Ignore if clipboard permission is unavailable
    }
  };

  return (
    <section
      className="relative py-24 sm:py-32 bg-[#070A0F] overflow-hidden"
      aria-labelledby="inspiration-heading"
    >
      <div
        aria-hidden="true"
        className="absolute right-[10%] top-[20%] w-[520px] h-[420px] rounded-full blur-[150px] opacity-18 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(223,192,122,0.4) 0%, transparent 72%)' }}
      />

      <div className="relative max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 sm:mb-14 reveal-on-scroll">
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <span className="w-8 h-px bg-[#DFC07A]/60" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC07A]">
                Curated edit · 2026
              </span>
            </div>
            <h2
              id="inspiration-heading"
              className="font-display font-light text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] text-[#F5F0E6]"
            >
              A few ideas worth <span className="italic text-[#EFE0B6]">wrapping.</span>
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((filter) => {
              const selected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`px-4 py-2 rounded-full text-[11px] tracking-[0.14em] uppercase border transition-all duration-300 cursor-pointer ${
                    selected
                      ? 'bg-[#DFC07A] text-[#070A0F] border-[#DFC07A] font-medium'
                      : 'border-[#F5F0E6]/[0.12] text-[#F5F0E6]/65 hover:border-[#DFC07A]/45 hover:text-[#EFE0B6]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 reveal-on-scroll">
          {visible.map((idea, idx) => (
            <article
              key={idea.id}
              className="editorial-frame rounded-[10px] border border-[#F5F0E6]/[0.09] bg-[#0B0F17]/80 backdrop-blur-xl p-7 flex flex-col justify-between gap-7 hover:border-[#DFC07A]/35 transition-all duration-300 group"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <span className="font-mono text-[11px] tracking-[0.18em] text-[#DFC07A]/80">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#F5F0E6]/48 px-2.5 py-1 rounded-full border border-[#F5F0E6]/[0.08] bg-[#F5F0E6]/[0.02]">
                    {idea.mood}
                  </span>
                </div>

                <h3 className="font-display text-[26px] font-light text-[#F5F0E6] leading-snug mb-3 group-hover:text-[#EFE0B6] transition-colors">
                  {idea.title}
                </h3>
                <p className="text-[13px] text-[#F5F0E6]/58 font-light leading-[1.7]">
                  {idea.note}
                </p>
              </div>

              <div className="pt-5 border-t border-[#F5F0E6]/[0.08] flex items-center justify-between gap-3">
                <span className="font-mono text-[12px] text-[#DFC07A]">{idea.priceLabel}</span>
                <button
                  type="button"
                  onClick={() => void handleCopy(idea)}
                  className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase text-[#F5F0E6]/58 hover:text-[#EFE0B6] transition-colors cursor-pointer"
                >
                  {copiedId === idea.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#9AD0B8]" strokeWidth={1.75} />
                      <span className="text-[#9AD0B8]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Copy idea</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
