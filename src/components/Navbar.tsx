import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  onCreateExchange: () => void;
  onJoinExchange: () => void;
  guestCount: number;
}

export function Navbar({ onCreateExchange, onJoinExchange, guestCount }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setIsScrolled(y > 48);
        setScrollProgress(Math.min(1, Math.max(0, y / max)));
        ticking = false;
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { label: 'How it works', href: '#how-it-works' },
    { label: 'The experience', href: '#the-experience' },
    { label: 'FAQ', href: '#faq' },
  ];

  const handleLinkClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-[#070A0F]/82 backdrop-blur-xl border-b border-[#DFC07A]/[0.12] py-3.5'
          : 'bg-gradient-to-b from-[#070A0F]/65 via-[#070A0F]/20 to-transparent py-6'
      }`}
    >
      <div aria-hidden="true" className="absolute top-0 inset-x-0 festive-hairline pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[1.5px] bg-gradient-to-r from-[#2A624E] via-[#DFC07A] to-[#EFE0B6] transition-[width] duration-75 ease-out pointer-events-none"
        style={{ width: `${scrollProgress * 100}%`, opacity: isScrolled ? 0.9 : 0 }}
      />
      <nav
        className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 flex items-center justify-between"
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Left: Gift-inspired logo & wordmark */}
        <a
          href="#top"
          className="group flex items-center gap-3 text-[#F5F0E6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DFC07A] rounded-sm"
          aria-label="Secret Santa, Sorted — Home"
        >
          <BrandMark className="w-7 h-7 text-[#DFC07A] transition-transform duration-500 group-hover:scale-105" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-[17px] sm:text-[18px] tracking-[0.22em] uppercase text-[#F5F0E6] font-medium">
              Secret Santa
            </span>
          </div>
        </a>

        {/* Center: Editorial links */}
        <div className="hidden lg:flex items-center gap-10">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-[12px] tracking-[0.16em] uppercase text-[#F5F0E6]/72 hover:text-[#EFE0B6] transition-colors duration-300 after:content-[''] after:absolute after:-bottom-1.5 after:left-0 after:w-0 after:h-px after:bg-[#DFC07A] after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="hidden lg:flex items-center gap-6">
          <button
            onClick={onJoinExchange}
            className="text-[12px] tracking-[0.14em] uppercase text-[#F5F0E6]/78 hover:text-[#EFE0B6] transition-colors duration-300 cursor-pointer"
          >
            Join an exchange
          </button>
          <button
            onClick={onCreateExchange}
            className="group relative inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-[#DFC07A]/45 bg-[#DFC07A]/[0.08] text-[12px] tracking-[0.14em] uppercase text-[#EFE0B6] hover:bg-[#DFC07A] hover:text-[#070A0F] hover:border-[#DFC07A] transition-all duration-300 cursor-pointer"
          >
            <span>Create an exchange</span>
            {guestCount > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#DFC07A] group-hover:bg-[#070A0F]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          className="lg:hidden p-2 text-[#F5F0E6]/85 hover:text-[#DFC07A] transition-colors cursor-pointer"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" strokeWidth={1.5} /> : <Menu className="w-6 h-6" strokeWidth={1.5} />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden animate-slide-down bg-[#070A0F]/96 backdrop-blur-2xl border-b border-[#F5F0E6]/10"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="px-6 py-8 flex flex-col gap-6">
            <div className="flex flex-col gap-4 border-b border-[#F5F0E6]/10 pb-6">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick}
                  className="font-display text-2xl text-[#F5F0E6]/90 hover:text-[#DFC07A] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onCreateExchange();
                }}
                className="btn-primary w-full justify-center"
              >
                Create an exchange
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onJoinExchange();
                }}
                className="btn-secondary w-full justify-center"
              >
                Join an exchange
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
