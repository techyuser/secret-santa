import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import type { GameState, WorkspaceSection } from '../../types';
import { formatCurrency, formatDeadline, getDaysRemaining } from '../../utils/storage';
import { useChristmasCountdown } from '../../hooks/useChristmasCountdown';

interface OverviewViewProps {
  gameState: GameState;
  onNavigate: (section: WorkspaceSection) => void;
}

export function OverviewView({ gameState, onNavigate }: OverviewViewProps) {
  const activeGuests = gameState.guests.filter((g) => g.status !== 'withdrawn');
  const guestsWithWishlists = activeGuests.filter(
    (g) => (g.wishlistItems && g.wishlistItems.length > 0) || g.wishlist.trim().length > 0
  );
  const wishlistPct =
    activeGuests.length > 0
      ? Math.round((guestsWithWishlists.length / activeGuests.length) * 100)
      : 0;

  const isMatched = gameState.matches.length > 0;
  const daysRemaining = getDaysRemaining(gameState.deadline);
  const formattedDeadline = formatDeadline(gameState.deadline);
  const countdown = useChristmasCountdown();

  const checklist: Array<{
    done: boolean;
    label: string;
    detail: string;
    action: string;
    target: WorkspaceSection;
  }> = [
    {
      done: activeGuests.length >= 2,
      label: 'Gather your squad',
      detail:
        activeGuests.length === 0
          ? 'Add at least two participants to begin.'
          : `${activeGuests.length} ${activeGuests.length === 1 ? 'participant' : 'participants'} added to the circle.`,
      action: 'Manage squad',
      target: 'squad',
    },
    {
      done: gameState.budget > 0 && Boolean(gameState.deadline),
      label: 'Set budget & gift rules',
      detail: `${formatCurrency(gameState.budget, gameState.currency)} budget · ${gameState.exclusions.length} exclusion ${gameState.exclusions.length === 1 ? 'rule' : 'rules'}.`,
      action: 'Edit rules',
      target: 'rules',
    },
    {
      done: activeGuests.length > 0 && guestsWithWishlists.length === activeGuests.length,
      label: 'Complete wishlists',
      detail:
        activeGuests.length === 0
          ? 'Wishlists open as soon as participants join.'
          : `${guestsWithWishlists.length} of ${activeGuests.length} participants have shared ideas.`,
      action: 'Open wishlist',
      target: 'wishlist',
    },
    {
      done: isMatched,
      label: 'Generate secret pairings',
      detail: isMatched
        ? `${gameState.matches.length} sealed reveal links ready to distribute.`
        : 'Host-blind matching ensures everyone stays surprised.',
      action: isMatched ? 'View reveal' : 'Go to matching',
      target: isMatched ? 'reveal' : 'matching',
    },
  ];

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Editorial Header Banner with restrained seasonal photography */}
      <section className="relative overflow-hidden rounded-[8px] gilded-frame bg-[#0B0F17]">
        <div className="absolute inset-0 z-0">
          <img
            src={`${import.meta.env.BASE_URL}images/atelier-overview.jpg`}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-right opacity-75"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(11,15,23,0.96) 0%, rgba(11,15,23,0.85) 48%, rgba(11,15,23,0.22) 100%)',
            }}
          />
        </div>

        {/* Festive Countdown Plaque */}
        <div className="hidden md:flex flex-col items-end absolute top-7 right-8 z-10 text-right">
          <span className="text-[9px] tracking-[0.26em] uppercase text-[#DFC07A]/85 mb-1">
            {countdown.isChristmasDay ? 'Season’s greetings' : 'Christmas Eve'}
          </span>
          <span className="font-display text-3xl font-light text-[#EFE0B6] tabular-nums leading-none">
            {countdown.isChristmasDay ? '✦ Today' : `${countdown.days}d ${String(countdown.hours).padStart(2, '0')}h`}
          </span>
        </div>

        <div className="relative z-10 px-7 py-10 sm:px-11 sm:py-14 max-w-[600px]">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-4">
            <span className="animate-star-twinkle" aria-hidden="true">✦</span>
            <span>{gameState.exchangeName || 'Winter Circle 2026'}</span>
          </p>
          <h1 className="font-display font-light text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1.06] text-[#F5F0E6] mb-5">
            Your little circle of{' '}
            <span className="italic text-[#EFE0B6]">Christmas magic.</span>
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#F5F0E6]/68 font-light leading-[1.7] mb-8 max-w-[440px]">
            {isMatched
              ? 'Pairings are sealed and ready. Share private links with your squad or open your own reveal.'
              : 'Prepare your guest list, set thoughtful gift rules, and let everyone add a few wishes before the draw.'}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() =>
                onNavigate(
                  isMatched ? 'reveal' : activeGuests.length >= 2 ? 'matching' : 'squad'
                )
              }
              className="btn-primary py-3 px-6 text-[12px] tracking-[0.1em] uppercase"
            >
              <span>
                {isMatched
                  ? 'Open my reveal'
                  : activeGuests.length >= 2
                  ? 'Proceed to matching'
                  : 'Invite your squad'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <button
              onClick={() => onNavigate('wishlist')}
              className="btn-secondary py-3 px-6 text-[12px] tracking-[0.1em] uppercase"
            >
              Curate wishlist
            </button>
          </div>
        </div>
      </section>

      {/* Restrained Unified Editorial Ledger — not disconnected floating stat cards */}
      <section aria-label="Exchange summary" className="border-y border-[#F5F0E6]/[0.09] py-8">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8 lg:divide-x lg:divide-[#F5F0E6]/[0.08]">
          <div>
            <dt className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/46 mb-2">
              Participants
            </dt>
            <dd className="font-display text-3xl sm:text-4xl font-light text-[#F5F0E6] tabular-nums">
              {activeGuests.length}
            </dd>
            <p className="text-[12px] text-[#F5F0E6]/48 mt-1">
              {gameState.guests.length - activeGuests.length > 0
                ? `${gameState.guests.length - activeGuests.length} withdrawn`
                : 'Active in circle'}
            </p>
          </div>

          <div className="lg:pl-8">
            <dt className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/46 mb-2">
              Gift budget
            </dt>
            <dd className="font-display text-3xl sm:text-4xl font-light text-[#EFE0B6] tabular-nums">
              {formatCurrency(gameState.budget, gameState.currency)}
            </dd>
            <p className="text-[12px] text-[#F5F0E6]/48 mt-1">Per participant</p>
          </div>

          <div className="lg:pl-8">
            <dt className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/46 mb-2">
              Exchange date
            </dt>
            <dd className="font-display text-2xl sm:text-[26px] font-light text-[#F5F0E6] leading-tight">
              {formattedDeadline}
            </dd>
            <p className="text-[12px] text-[#F5F0E6]/48 mt-1">
              {!gameState.deadline
                ? 'Set a date in rules'
                : daysRemaining > 0
                ? `${daysRemaining} days remaining`
                : daysRemaining === 0
                ? 'Today'
                : 'Deadline passed'}
            </p>
          </div>

          <div className="lg:pl-8">
            <dt className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/46 mb-2">
              Matching status
            </dt>
            <dd className="font-display text-2xl sm:text-[26px] font-light text-[#F5F0E6]">
              {isMatched ? 'Complete' : activeGuests.length >= 2 ? 'Ready' : 'Pending'}
            </dd>
            <p className="text-[12px] text-[#F5F0E6]/48 mt-1">
              {isMatched ? `${gameState.matches.length} sealed links` : 'Awaiting draw'}
            </p>
          </div>
        </dl>

        {/* Wishlist Completion Bar */}
        <div className="mt-8 pt-6 border-t border-[#F5F0E6]/[0.07]">
          <div className="flex items-center justify-between text-[12px] mb-2.5">
            <span className="tracking-[0.16em] uppercase text-[#F5F0E6]/52">
              Wishlist completion
            </span>
            <span className="font-mono text-[#DFC07A]">
              {wishlistPct}% · {guestsWithWishlists.length}/{activeGuests.length || 0}
            </span>
          </div>
          <div className="h-[3px] w-full rounded-full bg-[#F5F0E6]/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1E4F3D] via-[#DFC07A] to-[#EFE0B6] transition-all duration-700 ease-out"
              style={{ width: `${wishlistPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Preparation Checklist */}
      <section aria-labelledby="atelier-checklist-heading">
        <div className="flex items-baseline justify-between mb-6">
          <h2
            id="atelier-checklist-heading"
            className="font-display text-2xl sm:text-3xl font-light text-[#F5F0E6]"
          >
            Exchange checklist
          </h2>
          <span className="text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/42">
            {checklist.filter((c) => c.done).length} of {checklist.length} done
          </span>
        </div>

        <div className="divide-y divide-[#F5F0E6]/[0.08] border-y border-[#F5F0E6]/[0.08]">
          {checklist.map((item) => (
            <div
              key={item.label}
              className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                {item.done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#6BB392] flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                ) : (
                  <Circle className="w-5 h-5 text-[#F5F0E6]/28 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                )}
                <div>
                  <p className={`text-[15px] ${item.done ? 'text-[#F5F0E6]' : 'text-[#F5F0E6]/88'}`}>
                    {item.label}
                  </p>
                  <p className="text-[13px] text-[#F5F0E6]/50 font-light mt-0.5">
                    {item.detail}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigate(item.target)}
                className="self-start sm:self-center text-[11px] tracking-[0.16em] uppercase text-[#DFC07A] hover:text-[#EFE0B6] transition-colors inline-flex items-center gap-1.5 cursor-pointer flex-shrink-0 pl-9 sm:pl-0"
              >
                {item.action}
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
