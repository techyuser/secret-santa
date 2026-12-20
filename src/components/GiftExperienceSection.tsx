import { useState } from 'react';
import { ExternalLink, Heart, Palette, Sparkles, Tag, Bookmark } from 'lucide-react';

interface WishlistProfile {
  id: string;
  name: string;
  note: string;
  giftIdeas: string[];
  interests: string[];
  colours: Array<{ name: string; hex: string }>;
  preferences: string;
  links: Array<{ label: string; domain: string }>;
}

const profiles: WishlistProfile[] = [
  {
    id: 'ananya',
    name: 'Ananya Sharma',
    note: 'I love slow filter-coffee mornings, handwritten letters, and anything warm and crafted by hand.',
    giftIdeas: [
      'Hand-thrown ceramic pour-over carafe',
      'Handloom wool stole in deep forest green',
      'Linen-bound reading journal (unruled)',
    ],
    interests: ['Filter coffee', 'Winter reading', 'Ceramics', 'Analog film'],
    colours: [
      { name: 'Forest', hex: '#1E3F33' },
      { name: 'Warm Ivory', hex: '#EDE6D6' },
      { name: 'Champagne', hex: '#DFC07A' },
    ],
    preferences: 'No overly sweet floral scents. Prefer natural materials like cotton, wool, wood, and stoneware.',
    links: [
      { label: 'Blue Tokai Pour-Over Carafe', domain: 'bluetokaicoffee.com' },
      { label: 'Nicobar Linen Notebook', domain: 'nicobar.com' },
    ],
  },
  {
    id: 'rohan',
    name: 'Rohan Deshmukh',
    note: 'Always hunting for single-estate coffee beans, minimal desk objects, and vinyl for rainy evenings.',
    giftIdeas: [
      'Single-estate Chikmagalur winter roast',
      'Minimalist brass bookmark or letter opener',
      'Smoked cedar & bergamot soy candle',
    ],
    interests: ['Vinyl records', 'Espresso', 'Architecture', 'Running'],
    colours: [
      { name: 'Obsidian', hex: '#1B1F27' },
      { name: 'Saddle', hex: '#6E4F3A' },
      { name: 'Brushed Brass', hex: '#C5A059' },
    ],
    preferences: 'Medium roast beans only. Size L if gifting apparel.',
    links: [
      { label: 'Subko Specialty Winter Roast', domain: 'subko.coffee' },
      { label: 'Chumbak Cedarwood Candle', domain: 'chumbak.com' },
    ],
  },
  {
    id: 'meera',
    name: 'Meera Iyer',
    note: 'A thoughtful little thing for the kitchen, a great novel, or single-origin dark chocolate will always win.',
    giftIdeas: [
      'Single-origin dark chocolate tasting box',
      'Hardcover edition of a modern classic',
      'Ceremonial matcha whisk & bamboo scoop',
    ],
    interests: ['Cooking', 'Botany', 'Indie cinema', 'Matcha'],
    colours: [
      { name: 'Oxblood', hex: '#6E1B24' },
      { name: 'Sage', hex: '#7A8B7B' },
      { name: 'Cream', hex: '#F2EBE0' },
    ],
    preferences: 'Vegetarian & nut-free treats preferred. Love supporting independent Indian makers.',
    links: [
      { label: 'Paul And Mike Dark Chocolate Set', domain: 'paulandmike.co' },
      { label: 'Good Earth Brass Tea Infuser', domain: 'goodearth.in' },
    ],
  },
];

const capabilityItems = [
  { icon: Sparkles, label: 'Gift ideas' },
  { icon: Heart, label: 'Personal interests' },
  { icon: Palette, label: 'Favourite colours' },
  { icon: Tag, label: 'Preferences' },
  { icon: Bookmark, label: 'Product links' },
];

export function GiftExperienceSection() {
  const [activeId, setActiveId] = useState<string>(profiles[0].id);
  const active = profiles.find((p) => p.id === activeId) ?? profiles[0];

  return (
    <section
      id="the-experience"
      className="relative py-28 sm:py-36 bg-[#090D14] border-y border-[#F5F0E6]/[0.06] overflow-hidden"
      aria-labelledby="gift-experience-heading"
    >
      {/* Soft evergreen atmospheric glow */}
      <div
        aria-hidden="true"
        className="absolute -left-40 top-1/3 w-[520px] h-[520px] rounded-full blur-[130px] opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #143228 0%, transparent 70%)' }}
      />

      <div className="relative max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left column: Headline + Curated Still Life Photograph */}
          <div className="lg:col-span-5 reveal-on-scroll">
            <div className="flex items-center gap-4 mb-6">
              <span className="w-8 h-px bg-[#DFC07A]/60" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC07A]">
                The gift experience
              </span>
            </div>

            <h2
              id="gift-experience-heading"
              className="font-display font-light text-[clamp(2.5rem,4.6vw,4.15rem)] leading-[1.06] text-[#F5F0E6] mb-6"
            >
              Good gifts begin with{' '}
              <span className="italic text-[#EFE0B6]">knowing someone.</span>
            </h2>

            <p className="text-[15px] sm:text-[16px] text-[#F5F0E6]/66 font-light leading-[1.78] mb-8 max-w-[440px]">
              Every participant keeps a quiet, private note for their Secret Santa — sharing just enough to spark the right idea without ever spoiling the surprise.
            </p>

            {/* Tactile capability list */}
            <div className="flex flex-wrap gap-x-6 gap-y-3 mb-10 border-t border-[#F5F0E6]/10 pt-6">
              {capabilityItems.map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-2 text-[12px] tracking-[0.08em] uppercase text-[#F5F0E6]/68"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#DFC07A]" strokeWidth={1.5} />
                    {item.label}
                  </span>
                );
              })}
            </div>

            <div className="relative overflow-hidden rounded-[4px] aspect-[3/4] max-w-[440px] bg-[#070A0F] border border-[#F5F0E6]/[0.07] group">
              <img
                src={`${import.meta.env.BASE_URL}images/gift-experience.jpg`}
                alt="Curated Christmas gifts arranged on dark wood: forest-green cashmere scarf, charcoal ceramic carafe, ivory linen book, glowing amber candle, and wax-sealed parcel."
                className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                loading="lazy"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#070A0F]/45 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Right column: Interactive Private Wishlist Preview */}
          <div className="lg:col-span-7 lg:pt-20 reveal-on-scroll">
            {/* Profile Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <span className="text-[11px] tracking-[0.22em] uppercase text-[#F5F0E6]/48">
                Preview a private wishlist
              </span>
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#070A0F]/70 border border-[#F5F0E6]/[0.1]">
                {profiles.map((p) => {
                  const isActive = p.id === activeId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setActiveId(p.id)}
                      className={`px-4 py-1.5 rounded-full text-[12px] tracking-[0.06em] transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'bg-[#DFC07A] text-[#070A0F] font-medium'
                          : 'text-[#F5F0E6]/62 hover:text-[#F5F0E6]'
                      }`}
                    >
                      {p.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wishlist Sheet */}
            <div
              key={active.id}
              className="animate-fade-in rounded-[6px] bg-[#0C1018]/90 border border-[#F5F0E6]/[0.1] p-7 sm:p-11 shadow-[0_32px_80px_rgba(0,0,0,0.5)]"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-[#F5F0E6]/[0.09] pb-6 mb-8">
                <div>
                  <p className="text-[11px] tracking-[0.24em] uppercase text-[#DFC07A] mb-2">
                    Recipient note · Private
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-light text-[#F5F0E6]">
                    {active.name}
                  </h3>
                </div>
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/40">
                  Visible only to their Santa
                </span>
              </div>

              <p className="font-display italic text-[20px] sm:text-[22px] leading-[1.5] text-[#EFE0B6]/88 mb-9">
                &ldquo;{active.note}&rdquo;
              </p>

              {/* Structured Details Grid */}
              <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
                {/* Gift Ideas */}
                <div className="sm:col-span-2">
                  <h4 className="font-body text-[11px] font-medium tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-4">
                    Gift ideas
                  </h4>
                  <ul className="divide-y divide-[#F5F0E6]/[0.07]">
                    {active.giftIdeas.map((idea) => (
                      <li
                        key={idea}
                        className="py-3 flex items-center gap-3.5 text-[15px] text-[#F5F0E6]/88 font-light"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#DFC07A]/75 flex-shrink-0" aria-hidden="true" />
                        <span>{idea}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Personal Interests */}
                <div>
                  <h4 className="font-body text-[11px] font-medium tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-3.5">
                    Personal interests
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {active.interests.map((interest) => (
                      <span
                        key={interest}
                        className="px-3.5 py-1.5 rounded-full text-[12px] text-[#F5F0E6]/78 bg-[#F5F0E6]/[0.04] border border-[#F5F0E6]/[0.09]"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Favourite Colours */}
                <div>
                  <h4 className="font-body text-[11px] font-medium tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-3.5">
                    Favourite colours
                  </h4>
                  <div className="flex flex-wrap gap-4">
                    {active.colours.map((colour) => (
                      <div key={colour.name} className="flex items-center gap-2.5">
                        <span
                          className="w-5 h-5 rounded-full border border-[#F5F0E6]/25 shadow-inner"
                          style={{ backgroundColor: colour.hex }}
                          aria-hidden="true"
                        />
                        <span className="text-[13px] text-[#F5F0E6]/75 font-light">
                          {colour.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preferences */}
                <div className="sm:col-span-2 pt-2">
                  <h4 className="font-body text-[11px] font-medium tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-2.5">
                    Preferences & notes
                  </h4>
                  <p className="text-[14px] text-[#F5F0E6]/68 font-light leading-[1.7]">
                    {active.preferences}
                  </p>
                </div>

                {/* Product Links */}
                <div className="sm:col-span-2 border-t border-[#F5F0E6]/[0.08] pt-6">
                  <h4 className="font-body text-[11px] font-medium tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-3.5">
                    Saved product links
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {active.links.map((link) => (
                      <div
                        key={link.label}
                        className="flex items-center justify-between gap-3 px-4 py-3 rounded-[4px] bg-[#070A0F]/60 border border-[#F5F0E6]/[0.08]"
                      >
                        <div className="min-w-0">
                          <p className="text-[13px] text-[#F5F0E6]/88 truncate">{link.label}</p>
                          <p className="text-[11px] font-mono text-[#DFC07A]/70 truncate">{link.domain}</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-[#F5F0E6]/38 flex-shrink-0" strokeWidth={1.5} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
