import { useEffect, useRef, useState } from 'react';
import {
  LayoutGrid,
  Users,
  Gift,
  SlidersHorizontal,
  Shuffle,
  Mail,
  Menu,
  X,
  ArrowLeft,
  ChevronDown,
  Check,
} from 'lucide-react';
import type { GameState, WorkspaceSection } from '../../types';
import { useChristmasCountdown } from '../../hooks/useChristmasCountdown';
import { BrandMark } from '../BrandMark';

interface WorkspaceShellProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  gameState: GameState;
  onSelectProfile: (participantId: string) => void;
  onExitWorkspace: () => void;
  children: React.ReactNode;
}

const navItems: Array<{
  id: WorkspaceSection;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'squad', label: 'Your Squad', icon: Users },
    { id: 'wishlist', label: 'Wishlist', icon: Gift },
    { id: 'rules', label: 'Gift Rules', icon: SlidersHorizontal },
    { id: 'matching', label: 'Matching', icon: Shuffle },
    { id: 'reveal', label: 'Reveal', icon: Mail },
  ];

export function WorkspaceShell({
  activeSection,
  onSelectSection,
  gameState,
  onSelectProfile,
  onExitWorkspace,
  children,
}: WorkspaceShellProps) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);
  const countdown = useChristmasCountdown();

  const activeGuests = gameState.guests.filter((g) => g.status !== 'withdrawn');
  const activeParticipant =
    activeGuests.find((g) => g.id === gameState.activeParticipantId) ?? activeGuests[0] ?? null;
  const guestsWithWishlists = activeGuests.filter(
    (g) => (g.wishlistItems && g.wishlistItems.length > 0) || g.wishlist.trim().length > 0
  );

  const isMatched = gameState.matches.length > 0;
  const isReady = activeGuests.length >= 2;
  const statusLabel = isMatched ? 'Matched' : isReady ? 'Ready to match' : 'Draft';
  const statusDotClass = isMatched
    ? 'bg-[#6BB392]'
    : isReady
      ? 'bg-[#DFC07A]'
      : 'bg-[#F5F0E6]/38';

  const progressSteps = [
    activeGuests.length >= 2,
    gameState.budget > 0 && Boolean(gameState.deadline),
    activeGuests.length > 0 && guestsWithWishlists.length === activeGuests.length,
    isMatched,
  ].filter(Boolean).length;
  const progressPct = Math.round((progressSteps / 4) * 100);

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    if (!isProfileOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileOpen]);

  // Lock scroll and support Escape for mobile drawer
  useEffect(() => {
    if (!isMobileNavOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileNavOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileNavOpen]);

  const handleNav = (section: WorkspaceSection) => {
    onSelectSection(section);
    setIsMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#070A0F] atelier-backdrop text-[#F5F0E6] flex flex-col lg:flex-row relative">
      {/* Subtle festive hairline at top of viewport */}
      <div aria-hidden="true" className="fixed top-0 inset-x-0 z-50 festive-hairline pointer-events-none" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[272px] lg:fixed lg:inset-y-0 lg:left-0 bg-[#0A0E16]/94 backdrop-blur-xl border-r border-[#DFC07A]/[0.1] z-40">
        {/* Brand Header */}
        <div className="px-7 pt-7 pb-6 border-b border-[#F5F0E6]/[0.07]">
          <button
            onClick={onExitWorkspace}
            className="group flex items-center gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DFC07A] rounded-sm"
            aria-label="Return to Secret Santa landing page"
          >
            <BrandMark className="w-6 h-6 text-[#DFC07A] transition-transform duration-300 group-hover:scale-105" />
            <div>
              <span className="block font-display text-[17px] tracking-[0.16em] uppercase text-[#F5F0E6] leading-tight">
                Secret Santa
              </span>
              <span className="block text-[10px] tracking-[0.22em] uppercase text-[#F5F0E6]/42 mt-0.5">
                Atelier Workspace
              </span>
            </div>
          </button>
        </div>

        {/* Active Exchange Context */}
        <div className="px-7 py-5 border-b border-[#F5F0E6]/[0.07]">
          <p className="text-[10px] tracking-[0.22em] uppercase text-[#F5F0E6]/40 mb-1.5">
            Current exchange
          </p>
          <p className="font-display text-[20px] font-light text-[#EFE0B6] leading-snug truncate">
            {gameState.exchangeName || 'Winter Circle 2026'}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] tracking-[0.1em] uppercase text-[#F5F0E6]/70">
            <span className="inline-flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} aria-hidden="true" />
              <span>{statusLabel}</span>
            </span>
            <span className="font-mono text-[10px] text-[#DFC07A]/80 tabular-nums">
              {progressSteps}/4
            </span>
          </div>
          <div className="mt-2.5 h-[2px] w-full rounded-full bg-[#F5F0E6]/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2A624E] via-[#DFC07A] to-[#EFE0B6] transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-3.5 inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-[#EFE0B6]/65">
            <span className="text-[#DFC07A] animate-star-twinkle" aria-hidden="true">✦</span>
            <span>
              {countdown.isChristmasDay
                ? 'Merry Christmas'
                : `${countdown.days} ${countdown.days === 1 ? 'day' : 'days'} to Christmas`}
            </span>
          </p>
        </div>

        {/* Primary Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const badge =
              item.id === 'squad' && activeGuests.length > 0
                ? activeGuests.length
                : item.id === 'reveal' && isMatched
                  ? 'Open'
                  : null;

            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[6px] text-[13px] tracking-[0.03em] transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#DFC07A]/[0.11] text-[#EFE0B6] border border-[#DFC07A]/[0.24]'
                    : 'text-[#F5F0E6]/62 hover:text-[#F5F0E6] hover:bg-[#F5F0E6]/[0.04] border border-transparent'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full bg-[#DFC07A]"
                  />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-[17px] h-[17px] transition-colors ${isActive ? 'text-[#DFC07A]' : 'text-[#F5F0E6]/42 group-hover:text-[#F5F0E6]/75'
                      }`}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                </span>
                {badge !== null && (
                  <span
                    className={`text-[10px] font-mono tracking-[0.08em] uppercase px-1.5 py-0.5 rounded-sm ${isActive
                      ? 'text-[#DFC07A] bg-[#DFC07A]/10'
                      : 'text-[#F5F0E6]/42 bg-[#F5F0E6]/[0.04]'
                      }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Participant Profile & Return */}
        <div className="p-4 border-t border-[#F5F0E6]/[0.07] space-y-2.5">
          {activeParticipant && (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-[6px] bg-[#070A0F]/65 border border-[#F5F0E6]/[0.08] hover:border-[#DFC07A]/35 transition-colors cursor-pointer"
                aria-expanded={isProfileOpen}
                aria-haspopup="listbox"
                aria-label="Switch active participant profile"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#143228] border border-[#DFC07A]/30 flex items-center justify-center font-display text-[13px] text-[#EFE0B6] flex-shrink-0">
                    {activeParticipant.initials}
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-[12px] text-[#F5F0E6] truncate leading-tight">
                      {activeParticipant.name}
                    </p>
                    <p className="text-[10px] tracking-[0.1em] uppercase text-[#F5F0E6]/40">
                      Viewing as
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#F5F0E6]/45 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>

              {isProfileOpen && (
                <div
                  role="listbox"
                  aria-label="Participants"
                  className="absolute bottom-full left-0 right-0 mb-2 rounded-[6px] bg-[#0C1018] border border-[#F5F0E6]/[0.12] shadow-[0_18px_40px_rgba(0,0,0,0.65)] max-h-[220px] overflow-y-auto py-1 z-50"
                >
                  {activeGuests.map((guest) => {
                    const selected = guest.id === activeParticipant.id;
                    return (
                      <button
                        key={guest.id}
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onSelectProfile(guest.id);
                          setIsProfileOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 text-left text-[12px] transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#DFC07A]/10 text-[#EFE0B6]'
                            : 'text-[#F5F0E6]/70 hover:bg-[#F5F0E6]/[0.05]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-[#143228]/80 border border-[#F5F0E6]/10 flex items-center justify-center text-[10px] font-display text-[#EFE0B6] flex-shrink-0">
                            {guest.initials}
                          </span>
                          <span className="truncate">{guest.name}</span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#DFC07A] flex-shrink-0" strokeWidth={1.75} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <button
            onClick={onExitWorkspace}
            className="w-full flex items-center justify-center gap-2 py-2 text-[11px] tracking-[0.16em] uppercase text-[#F5F0E6]/48 hover:text-[#EFE0B6] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Back to landing page
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 h-[60px] bg-[#0A0E16]/94 backdrop-blur-xl border-b border-[#F5F0E6]/[0.08] px-4 flex items-center justify-between">
        <button
          onClick={() => handleNav('overview')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <BrandMark className="w-6 h-6 text-[#DFC07A]" />
          <div className="min-w-0">
            <span className="block font-display text-[15px] tracking-[0.14em] uppercase text-[#F5F0E6] leading-none">
              Secret Santa
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-[#F5F0E6]/50 mt-1">
              <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
              {statusLabel}
            </span>
          </div>
        </button>

        <button
          onClick={() => setIsMobileNavOpen((v) => !v)}
          className="p-2 text-[#F5F0E6]/80 hover:text-[#DFC07A] transition-colors cursor-pointer"
          aria-expanded={isMobileNavOpen}
          aria-controls="workspace-mobile-drawer"
          aria-label="Toggle workspace menu"
        >
          {isMobileNavOpen ? <X className="w-5 h-5" strokeWidth={1.5} /> : <Menu className="w-5 h-5" strokeWidth={1.5} />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {isMobileNavOpen && (
        <div
          id="workspace-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace menu"
          className="lg:hidden fixed inset-0 top-[60px] z-50 bg-[#070A0F]/96 backdrop-blur-2xl overflow-y-auto animate-fade-in"
        >
          <div className="p-5 space-y-6">
            <div className="border-b border-[#F5F0E6]/[0.08] pb-4">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#F5F0E6]/40 mb-1">
                Current exchange
              </p>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-2xl text-[#EFE0B6] truncate">
                  {gameState.exchangeName || 'Winter Circle 2026'}
                </p>
                <span className="font-mono text-[11px] text-[#DFC07A]/80 tabular-nums flex-shrink-0">
                  {progressSteps}/4
                </span>
              </div>
              <div className="mt-3 h-[2px] w-full rounded-full bg-[#F5F0E6]/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2A624E] via-[#DFC07A] to-[#EFE0B6] transition-all duration-500 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <nav className="space-y-1" aria-label="Mobile workspace navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                const badge =
                  item.id === 'squad' && activeGuests.length > 0
                    ? activeGuests.length
                    : item.id === 'reveal' && isMatched
                    ? 'Open'
                    : null;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-3.5 px-4 py-3 rounded-[6px] text-[15px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#DFC07A]/[0.12] text-[#EFE0B6] border border-[#DFC07A]/25'
                        : 'text-[#F5F0E6]/70 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <Icon className="w-4 h-4 text-[#DFC07A]" strokeWidth={1.5} />
                      <span>{item.label}</span>
                    </span>
                    {badge !== null && (
                      <span className="text-[10px] font-mono tracking-[0.08em] uppercase px-1.5 py-0.5 rounded-sm text-[#DFC07A] bg-[#DFC07A]/10">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {activeParticipant && activeGuests.length > 0 && (
              <div className="pt-4 border-t border-[#F5F0E6]/[0.08] space-y-2.5">
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#F5F0E6]/40">
                  Viewing as
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeGuests.map((guest) => {
                    const selected = guest.id === activeParticipant.id;
                    return (
                      <button
                        key={guest.id}
                        onClick={() => {
                          onSelectProfile(guest.id);
                          setIsMobileNavOpen(false);
                        }}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#DFC07A] text-[#070A0F] border-[#DFC07A] font-medium'
                            : 'border-[#F5F0E6]/[0.12] text-[#F5F0E6]/72 hover:border-[#DFC07A]/40'
                        }`}
                      >
                        <span>{guest.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#F5F0E6]/[0.08]">
              <button
                onClick={onExitWorkspace}
                className="flex items-center gap-2 text-[12px] tracking-[0.16em] uppercase text-[#F5F0E6]/55 hover:text-[#EFE0B6] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                Back to landing page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Stage */}
      <main className="flex-1 lg:pl-[272px] min-h-screen">
        <div
          key={activeSection}
          className="animate-view-enter max-w-[1100px] mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12 lg:py-14"
        >
          {children}
        </div>
      </main>
    </div>
  );
}
