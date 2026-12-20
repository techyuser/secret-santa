const STORIES = [
  {
    quote:
      'For the first time in five years, nobody guessed their Secret Santa in the group chat — and even I got to stay completely surprised.',
    author: 'Priya Nair',
    circle: 'Design Studio · 14 participants',
  },
  {
    quote:
      'The 4-digit PIN and the emerald gift box reveal made everyone actually slow down and enjoy opening their match.',
    author: 'Kabir Malhotra',
    circle: 'College Friends · 11 participants',
  },
  {
    quote:
      'It feels like receiving a handwritten invitation instead of filling out another cold spreadsheet.',
    author: 'Elena D’Souza',
    circle: 'Family Table · 9 participants',
  },
];

export function TestimonialsSection() {
  return (
    <section
      className="relative py-24 sm:py-32 bg-[#080C12] border-y border-[#DFC07A]/[0.1] overflow-hidden"
      aria-labelledby="voices-heading"
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[680px] h-[300px] rounded-full blur-[140px] opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #143228 0%, transparent 72%)' }}
      />

      <div className="relative max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="text-center mb-14 sm:mb-16 reveal-on-scroll">
          <div className="inline-flex items-center gap-4 mb-5">
            <span className="w-8 h-px bg-[#DFC07A]/55" aria-hidden="true" />
            <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC07A]">
              From the table
            </span>
            <span className="w-8 h-px bg-[#DFC07A]/55" aria-hidden="true" />
          </div>
          <h2
            id="voices-heading"
            className="font-display font-light text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] text-[#F5F0E6]"
          >
            Stories from <span className="italic text-[#EFE0B6]">winter circles.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-7 lg:gap-9 reveal-on-scroll">
          {STORIES.map((story) => (
            <figure
              key={story.author}
              className="rounded-[10px] border border-[#F5F0E6]/[0.08] bg-[#0B0F17]/65 backdrop-blur-lg p-7 sm:p-8 flex flex-col justify-between gap-7"
            >
              <div>
                <span
                  aria-hidden="true"
                  className="block font-display text-5xl leading-none text-[#DFC07A]/45 mb-2"
                >
                  &ldquo;
                </span>
                <blockquote className="font-display italic text-[21px] sm:text-[23px] font-light leading-[1.48] text-[#F5F0E6]/90">
                  {story.quote}
                </blockquote>
              </div>
              <figcaption className="pt-5 border-t border-[#DFC07A]/[0.14]">
                <p className="text-[13px] font-medium tracking-[0.06em] text-[#EFE0B6]">
                  {story.author}
                </p>
                <p className="text-[11px] tracking-[0.16em] uppercase text-[#F5F0E6]/45 mt-1">
                  {story.circle}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
