interface StepItem {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  detail: string;
  image: string;
  alt: string;
  layout: 'left-wide' | 'right-framed' | 'left-overlap' | 'right-intimate';
}

const steps: StepItem[] = [
  {
    number: '01',
    title: 'Gather your people.',
    subtitle: 'Friends, family, or the whole studio',
    description:
      'Add everyone you want around the table — close friends, distant cousins, or your favourite colleagues. No accounts, no endless group-chat threads, no chasing email confirmations.',
    detail: 'Invite links ready in seconds',
    image: `${import.meta.env.BASE_URL}images/step-gather.jpg`,
    alt: 'Friends gathered around a candlelit walnut dining table with linen napkins, pine sprigs, and warm golden bokeh.',
    layout: 'left-wide',
  },
  {
    number: '02',
    title: 'Set your rules.',
    subtitle: 'Thoughtful boundaries, effortlessly kept',
    description:
      'Define your gift budget, choose your exchange date, and quietly set pairing exclusions so partners, siblings, or last year’s match never draw each other again.',
    detail: 'Smart exclusions & custom budgets',
    image: `${import.meta.env.BASE_URL}images/step-rules.jpg`,
    alt: 'Deckle-edged cotton stationery cards, antique brass fountain pen, champagne silk ribbon, and pine sprig on dark slate.',
    layout: 'right-framed',
  },
  {
    number: '03',
    title: 'Let the magic happen.',
    subtitle: 'Encrypted pairing behind closed doors',
    description:
      'With one quiet click, every participant is matched into a seamless, conflict-free circle. Sealed private links are generated immediately — so even the host stays surprised.',
    detail: 'Private host-blind matching',
    image: `${import.meta.env.BASE_URL}images/step-magic.jpg`,
    alt: 'Hands tying a champagne-gold silk ribbon bow around a matte obsidian-black wrapped gift box with warm bokeh behind.',
    layout: 'left-overlap',
  },
  {
    number: '04',
    title: 'Reveal your secret.',
    subtitle: 'A moment worth opening slowly',
    description:
      'Share each personal link directly. When opened, your recipient discovers who they are gifting for, alongside their curated wishes, favourite colours, and thoughtful hints.',
    detail: 'One private link per person',
    image: `${import.meta.env.BASE_URL}images/step-reveal.jpg`,
    alt: 'A person in a dark knit sweater smiling warmly by firelight while opening a textured cream cotton envelope.',
    layout: 'right-intimate',
  },
];

export function ExperienceSection() {
  return (
    <section
      id="how-it-works"
      className="relative py-28 sm:py-36 lg:py-44 bg-[#070A0F] overflow-hidden"
      aria-labelledby="experience-heading"
    >
      {/* Ambient luxury candlelight glows behind the spreads */}
      <div
        aria-hidden="true"
        className="absolute -right-40 top-[10%] w-[560px] h-[560px] rounded-full blur-[140px] opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(223,192,122,0.45) 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-48 top-[46%] w-[620px] h-[620px] rounded-full blur-[150px] opacity-25 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #143228 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-44 bottom-[10%] w-[540px] h-[540px] rounded-full blur-[140px] opacity-18 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #6E1B24 0%, transparent 70%)' }}
      />

      {/* Subtle architectural top divider */}
      <div className="relative max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Editorial Intro */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-24 sm:mb-32 reveal-on-scroll">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-4 mb-6">
              <span className="w-8 h-px bg-[#DFC07A]/60" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC07A]">
                How it works
              </span>
            </div>
            <h2
              id="experience-heading"
              className="font-display font-light text-[clamp(2.6rem,5.2vw,4.75rem)] leading-[1.04] text-[#F5F0E6]"
            >
              One little tradition.
              <br />
              <span className="italic text-[#EFE0B6]/92">A thousand happy moments.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-2">
            <p className="text-[15px] sm:text-[16px] text-[#F5F0E6]/62 font-light leading-[1.75] max-w-[360px]">
              We stripped away the spreadsheets, awkward screenshots, and spoiled surprises — leaving only the quiet anticipation of giving well.
            </p>
          </div>
        </div>

        {/* Alternating Editorial Spreads */}
        <div className="space-y-28 sm:space-y-36 lg:space-y-44">
          {steps.map((step) => {
            if (step.layout === 'left-wide') {
              return (
                <article
                  key={step.number}
                  className="relative grid lg:grid-cols-12 gap-10 lg:gap-16 items-center reveal-on-scroll"
                >
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -top-20 -right-4 font-display text-[170px] leading-none text-[#DFC07A]/[0.035] select-none pointer-events-none"
                  >
                    {step.number}
                  </span>
                  <div className="lg:col-span-7">
                    <div className="editorial-frame p-2 sm:p-3 border border-[#F5F0E6]/[0.08] rounded-[6px] bg-[#0B0F17]/55">
                      <div className="relative overflow-hidden rounded-[3px] aspect-[4/3] bg-[#0C1018] group">
                        <img
                          src={step.image}
                          alt={step.alt}
                          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-[#070A0F]/65 via-transparent to-transparent pointer-events-none"
                          aria-hidden="true"
                        />
                        <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#070A0F]/72 backdrop-blur-md border border-[#DFC07A]/25 text-[10px] tracking-[0.2em] uppercase text-[#EFE0B6]">
                          <span className="text-[#DFC07A]" aria-hidden="true">✦</span>
                          {step.detail}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-5 lg:pl-4 relative z-10">
                    <div className="flex items-baseline gap-4 mb-5">
                      <span className="font-mono text-[13px] tracking-[0.18em] text-[#DFC07A]">
                        {step.number}
                      </span>
                      <span className="w-8 h-px bg-[#DFC07A]/35" aria-hidden="true" />
                      <span className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/48">
                        {step.subtitle}
                      </span>
                    </div>
                    <h3 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-light leading-[1.1] text-[#F5F0E6] mb-6">
                      {step.title}
                    </h3>
                    <p className="text-[15px] sm:text-[16px] text-[#F5F0E6]/68 font-light leading-[1.8] mb-8 max-w-[440px]">
                      {step.description}
                    </p>
                    <p className="text-[12px] tracking-[0.18em] uppercase text-[#EFE0B6]/78 border-t border-[#DFC07A]/18 pt-5 inline-block">
                      {step.detail}
                    </p>
                  </div>
                </article>
              );
            }

            if (step.layout === 'right-framed') {
              return (
                <article
                  key={step.number}
                  className="relative grid lg:grid-cols-12 gap-10 lg:gap-16 items-center reveal-on-scroll"
                >
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -top-20 -left-4 font-display text-[170px] leading-none text-[#DFC07A]/[0.035] select-none pointer-events-none"
                  >
                    {step.number}
                  </span>
                  <div className="lg:col-span-5 order-2 lg:order-1 lg:pr-6 relative z-10">
                    <div className="flex items-baseline gap-4 mb-5">
                      <span className="font-mono text-[13px] tracking-[0.18em] text-[#DFC07A]">
                        {step.number}
                      </span>
                      <span className="w-8 h-px bg-[#DFC07A]/35" aria-hidden="true" />
                      <span className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/48">
                        {step.subtitle}
                      </span>
                    </div>
                    <h3 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-light leading-[1.1] text-[#F5F0E6] mb-6">
                      {step.title}
                    </h3>
                    <p className="text-[15px] sm:text-[16px] text-[#F5F0E6]/68 font-light leading-[1.8] mb-8 max-w-[430px]">
                      {step.description}
                    </p>
                    <p className="text-[12px] tracking-[0.18em] uppercase text-[#EFE0B6]/78 border-t border-[#DFC07A]/18 pt-5 inline-block">
                      {step.detail}
                    </p>
                  </div>
                  <div className="lg:col-span-7 order-1 lg:order-2">
                    <div className="editorial-frame relative p-2 sm:p-3 border border-[#F5F0E6]/[0.08] rounded-[6px] bg-[#0C1018]/50">
                      <div className="relative overflow-hidden rounded-[3px] aspect-[4/3] group">
                        <img
                          src={step.image}
                          alt={step.alt}
                          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-[#070A0F]/65 via-transparent to-transparent pointer-events-none"
                          aria-hidden="true"
                        />
                        <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#070A0F]/72 backdrop-blur-md border border-[#DFC07A]/25 text-[10px] tracking-[0.2em] uppercase text-[#EFE0B6]">
                          <span className="text-[#DFC07A]" aria-hidden="true">✦</span>
                          {step.detail}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            }

            if (step.layout === 'left-overlap') {
              return (
                <article
                  key={step.number}
                  className="relative grid lg:grid-cols-12 gap-10 lg:gap-0 items-center reveal-on-scroll"
                >
                  <div className="lg:col-span-7 relative">
                    <div className="editorial-frame p-2 sm:p-3 border border-[#F5F0E6]/[0.08] rounded-[6px] bg-[#0B0F17]/50">
                      <div className="relative overflow-hidden rounded-[3px] aspect-[4/3] bg-[#0C1018] group">
                        <img
                          src={step.image}
                          alt={step.alt}
                          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#070A0F]/65 hidden lg:block pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-5 lg:-ml-16 relative z-10 lg:bg-[#0B0F17]/90 lg:backdrop-blur-xl lg:p-12 lg:gilded-frame rounded-[6px]">
                    <div className="flex items-baseline gap-4 mb-5">
                      <span className="font-mono text-[13px] tracking-[0.18em] text-[#DFC07A]">
                        {step.number}
                      </span>
                      <span className="w-8 h-px bg-[#DFC07A]/35" aria-hidden="true" />
                      <span className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/48">
                        {step.subtitle}
                      </span>
                    </div>
                    <h3 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-light leading-[1.1] text-[#F5F0E6] mb-6">
                      {step.title}
                    </h3>
                    <p className="text-[15px] sm:text-[16px] text-[#F5F0E6]/68 font-light leading-[1.8] mb-8">
                      {step.description}
                    </p>
                    <p className="text-[12px] tracking-[0.18em] uppercase text-[#EFE0B6]/78 border-t border-[#DFC07A]/18 pt-5 inline-block">
                      {step.detail}
                    </p>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={step.number}
                className="relative grid lg:grid-cols-12 gap-10 lg:gap-16 items-center reveal-on-scroll"
              >
                <span
                  aria-hidden="true"
                  className="hidden lg:block absolute -top-20 -left-4 font-display text-[170px] leading-none text-[#DFC07A]/[0.035] select-none pointer-events-none"
                >
                  {step.number}
                </span>
                <div className="lg:col-span-5 order-2 lg:order-1 relative z-10">
                  <div className="flex items-baseline gap-4 mb-5">
                    <span className="font-mono text-[13px] tracking-[0.18em] text-[#DFC07A]">
                      {step.number}
                    </span>
                    <span className="w-8 h-px bg-[#DFC07A]/35" aria-hidden="true" />
                    <span className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/48">
                      {step.subtitle}
                    </span>
                  </div>
                  <h3 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-light leading-[1.1] text-[#F5F0E6] mb-6">
                    {step.title}
                  </h3>
                  <p className="text-[15px] sm:text-[16px] text-[#F5F0E6]/68 font-light leading-[1.8] mb-8 max-w-[430px]">
                    {step.description}
                  </p>
                  <p className="text-[12px] tracking-[0.18em] uppercase text-[#EFE0B6]/78 border-t border-[#DFC07A]/18 pt-5 inline-block">
                    {step.detail}
                  </p>
                </div>
                <div className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2">
                  <div className="editorial-frame p-2 sm:p-3 border border-[#F5F0E6]/[0.08] rounded-[6px] bg-[#0B0F17]/50">
                    <div className="relative overflow-hidden rounded-[3px] aspect-[4/3] bg-[#0C1018] group">
                      <img
                        src={step.image}
                        alt={step.alt}
                        className="w-full h-full object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#070A0F]/65 via-transparent to-transparent pointer-events-none"
                        aria-hidden="true"
                      />
                      <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#070A0F]/72 backdrop-blur-md border border-[#DFC07A]/25 text-[10px] tracking-[0.2em] uppercase text-[#EFE0B6]">
                        <span className="text-[#DFC07A]" aria-hidden="true">✦</span>
                        {step.detail}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
