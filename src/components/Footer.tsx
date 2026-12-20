import { BrandMark } from './BrandMark';

interface FooterProps {
  onOpenPrivacy: () => void;
}

export function Footer({ onOpenPrivacy }: FooterProps) {
  return (
    <footer className="bg-[#070A0F] border-t border-[#F5F0E6]/[0.08]">
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 pb-14 border-b border-[#F5F0E6]/[0.08]">
          {/* Branding */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <BrandMark className="w-7 h-7 text-[#DFC07A]" />
              <span className="font-display text-2xl tracking-[0.06em] text-[#F5F0E6] font-light">
                Secret Santa, Sorted
              </span>
            </div>
            <p className="text-[14px] text-[#F5F0E6]/48 font-light max-w-[340px] leading-[1.7]">
              A quieter, more thoughtful way to bring your favourite people together for the holidays.
            </p>
          </div>

          {/* Editorial Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-10 gap-y-4"
          >
            <a
              href="#how-it-works"
              className="text-[12px] tracking-[0.18em] uppercase text-[#F5F0E6]/65 hover:text-[#EFE0B6] transition-colors"
            >
              How it works
            </a>
            <button
              onClick={onOpenPrivacy}
              className="text-[12px] tracking-[0.18em] uppercase text-[#F5F0E6]/65 hover:text-[#EFE0B6] transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <a
              href="#faq"
              className="text-[12px] tracking-[0.18em] uppercase text-[#F5F0E6]/65 hover:text-[#EFE0B6] transition-colors"
            >
              FAQ
            </a>
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] tracking-[0.08em] text-[#F5F0E6]/38">
          <p>&copy; 2026 Secret Santa, Sorted. All rights reserved.</p>
          <p className="uppercase tracking-[0.2em] text-[11px]">
            The Christmas Edition · 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
