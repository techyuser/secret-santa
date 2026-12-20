const ITEMS = [
  'Private Host-Blind Matching',
  '4-Digit Secret PIN Lock',
  'Interactive 3D Gift Reveal',
  'Curated Holiday Wishlists',
  'Smart Exclusion Rules',
  'Zero Accounts Required',
  'The Christmas Edition · 2026',
];

export function MarqueeRibbon() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      className="marquee-track relative overflow-hidden border-y border-[#DFC07A]/[0.16] bg-[#080C12] py-4 select-none"
      aria-hidden="true"
    >
      {/* Edge fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[#080C12] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[#080C12] to-transparent" />

      <div className="animate-marquee items-center">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center flex-shrink-0">
            <span className="font-display italic text-[17px] sm:text-[19px] tracking-[0.04em] text-[#EFE0B6]/82 px-7 whitespace-nowrap">
              {label}
            </span>
            <span className="text-[#DFC07A]/60 text-[10px]" aria-hidden="true">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
