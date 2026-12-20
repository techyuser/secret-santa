import { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Gift,
  ArrowRight,
  RotateCcw,
  Lock,
} from 'lucide-react';
import type { GameState, WorkspaceSection } from '../../types';
import { generateMatches, validateExclusions } from '../../utils/matcher';
import {
  createRevealToken,
  decryptFallback,
  encryptRevealData,
  parseRevealToken,
} from '../../utils/crypto';

interface MatchingViewProps {
  gameState: GameState;
  onUpdateState: (updates: Partial<GameState>) => void;
  onNavigate: (section: WorkspaceSection) => void;
  onNotify: (type: 'success' | 'error' | 'warning', title: string, message?: string) => void;
}

export function MatchingView({
  gameState,
  onUpdateState,
  onNavigate,
  onNotify,
}: MatchingViewProps) {
  const [isMatching, setIsMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeGuests = gameState.guests.filter((g) => g.status !== 'withdrawn');
  const guestsReady = activeGuests.length >= 2;
  const rulesWarning = guestsReady
    ? validateExclusions(activeGuests, gameState.exclusions)
    : 'At least two active participants are required.';
  const rulesValid = guestsReady && !rulesWarning;
  const isMatched = gameState.matches.length > 0;

  // Detect if budget, currency, wishlists, preferences, or PIN changed since tokens were sealed
  const hasStaleTokens =
    isMatched &&
    gameState.matches.some((match) => {
      const token = gameState.revealTokens[match.giverId];
      const giver = gameState.guests.find((g) => g.id === match.giverId);
      const receiver = gameState.guests.find((g) => g.id === match.receiverId);
      if (!token || !giver || !receiver) return true;
      try {
        const parsed = parseRevealToken(decryptFallback(token));
        if (!parsed) return true;
        if (parsed.budget !== gameState.budget || parsed.currency !== gameState.currency) {
          return true;
        }
        if ((parsed.pinHash ?? '') !== (giver.pinHash ?? '')) return true;
        if ((parsed.pinSalt ?? '') !== (giver.pinSalt ?? '')) return true;
        if ((parsed.preferences ?? '') !== (receiver.preferences ?? '')) return true;
        if (parsed.wishlist !== receiver.wishlist) return true;
        const currentItems = JSON.stringify(receiver.wishlistItems ?? []);
        const sealedItems = JSON.stringify(parsed.wishlistItems ?? []);
        return currentItems !== sealedItems;
      } catch {
        return true;
      }
    });

  const handleRunMatching = async () => {
    setMatchError(null);
    if (!guestsReady) {
      setMatchError('Add at least two active participants before generating matches.');
      return;
    }

    setIsMatching(true);
    try {
      // Run real derangement matching algorithm honoring selected mode
      const newMatches = generateMatches(
        activeGuests,
        gameState.exclusions,
        gameState.matchMode ?? 'balanced'
      );

      // Generate real reveal tokens for every participant
      const tokens: Record<string, string> = {};
      for (const match of newMatches) {
        const giver = activeGuests.find((g) => g.id === match.giverId);
        const receiver = activeGuests.find((g) => g.id === match.receiverId);
        if (!giver || !receiver) {
          throw new Error('Could not resolve matched participants.');
        }

        const payload = createRevealToken(
          giver.name,
          receiver.name,
          receiver.wishlist,
          gameState.budget,
          gameState.currency,
          receiver.wishlistItems,
          receiver.preferences,
          giver.pinHash,
          giver.pinSalt
        );
        tokens[giver.id] = await encryptRevealData(payload);
      }

      onUpdateState({
        matches: newMatches,
        revealTokens: tokens,
        isRevealed: false,
        step: 3,
      });
      onNotify(
        'success',
        'Matches sealed',
        `${newMatches.length} private reveal links generated without exposing pairings.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate valid matches.';
      setMatchError(msg);
      onNotify('error', 'Matching failed', msg);
    } finally {
      setIsMatching(false);
    }
  };

  const handleCopyLink = async (giverId: string, giverName: string) => {
    const token = gameState.revealTokens[giverId];
    if (!token) return;
    try {
      const baseUrl = window.location.origin + window.location.pathname;
      await navigator.clipboard.writeText(`${baseUrl}#reveal/${giverId}/${token}`);
      setCopiedId(giverId);
      onNotify('success', 'Link copied', `Ready to send privately to ${giverName}`);
      window.setTimeout(() => setCopiedId((prev) => (prev === giverId ? null : prev)), 2000);
    } catch {
      onNotify('error', 'Could not copy link', 'Please allow clipboard access and try again.');
    }
  };

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Header */}
      <div className="border-b border-[#F5F0E6]/[0.09] pb-8">
        <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-3">
          Matching
        </p>
        <h1 className="font-display font-light text-[clamp(2.2rem,4vw,3.25rem)] leading-[1.06] text-[#F5F0E6]">
          Let a little Christmas magic decide.
        </h1>
        <p className="text-[14px] text-[#F5F0E6]/58 font-light mt-2 max-w-[540px]">
          Pairings are computed using your exact exclusion rules and sealed behind individual links — so even the organizer stays surprised.
        </p>
      </div>

      {/* Preparation Readiness Checklist */}
      <section className="divide-y divide-[#F5F0E6]/[0.08] border-y border-[#F5F0E6]/[0.08]">
        <div className="py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {guestsReady ? (
              <CheckCircle2 className="w-5 h-5 text-[#6BB392]" strokeWidth={1.5} />
            ) : (
              <AlertCircle className="w-5 h-5 text-[#DFC07A]" strokeWidth={1.5} />
            )}
            <div>
              <p className="text-[15px] text-[#F5F0E6]">Participants ready</p>
              <p className="text-[12px] text-[#F5F0E6]/48 font-light">
                {activeGuests.length} active {activeGuests.length === 1 ? 'participant' : 'participants'} in this circle
              </p>
            </div>
          </div>
          {!guestsReady && (
            <button
              onClick={() => onNavigate('squad')}
              className="text-[11px] tracking-[0.16em] uppercase text-[#DFC07A] hover:text-[#EFE0B6] cursor-pointer"
            >
              Add guests
            </button>
          )}
        </div>

        <div className="py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {rulesValid ? (
              <CheckCircle2 className="w-5 h-5 text-[#6BB392]" strokeWidth={1.5} />
            ) : (
              <AlertCircle className="w-5 h-5 text-[#E5A0A7]" strokeWidth={1.5} />
            )}
            <div>
              <p className="text-[15px] text-[#F5F0E6]">Rules validated</p>
              <p className="text-[12px] text-[#F5F0E6]/48 font-light">
                {rulesWarning || `${gameState.exclusions.length} exclusion ${gameState.exclusions.length === 1 ? 'rule' : 'rules'} verified with no conflicts`}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('rules')}
            className="text-[11px] tracking-[0.16em] uppercase text-[#DFC07A] hover:text-[#EFE0B6] cursor-pointer"
          >
            Review rules
          </button>
        </div>
      </section>

      {/* Error State (real algorithm failure only) */}
      {matchError && (
        <div
          role="alert"
          className="rounded-[6px] border border-[#9E2633]/45 bg-[#6E1B24]/20 p-5 flex items-start gap-3 text-[14px] text-[#E5A0A7]"
        >
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <p className="font-medium text-[#F5F0E6]">Matching could not be completed</p>
            <p className="text-[13px] mt-1 font-light">{matchError}</p>
          </div>
        </div>
      )}

      {/* Stale Reveal Links Notice */}
      {hasStaleTokens && (
        <div
          role="status"
          className="rounded-[6px] border border-[#DFC07A]/35 bg-[#DFC07A]/[0.07] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-[#EFE0B6]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-[#DFC07A] flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            <p className="font-light leading-relaxed">
              Wishlists, budget, or currency changed since your reveal links were sealed.
              Re-draw matches to update everyone&apos;s private links.
            </p>
          </div>
          <button
            onClick={handleRunMatching}
            disabled={!guestsReady || isMatching}
            className="btn-secondary py-2 px-4 text-[11px] tracking-[0.1em] uppercase self-start sm:self-center flex-shrink-0"
          >
            Refresh links
          </button>
        </div>
      )}

      {/* Action Stage */}
      <section className="rounded-[8px] bg-[#0B0F17] border border-[#F5F0E6]/[0.09] p-8 sm:p-12 text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-[#143228]/60 border border-[#DFC07A]/35 flex items-center justify-center">
          <Gift
            className={`w-7 h-7 text-[#DFC07A] ${isMatching ? 'animate-pulse' : ''}`}
            strokeWidth={1.4}
          />
        </div>

        <div className="max-w-[460px] mx-auto">
          <h2 className="font-display text-3xl font-light text-[#F5F0E6] mb-2">
            {isMatching
              ? 'Sealing your pairings…'
              : isMatched
              ? 'Pairings are sealed.'
              : 'Ready to draw names.'}
          </h2>
          <p className="text-[14px] text-[#F5F0E6]/58 font-light leading-[1.7]">
            {isMatched
              ? `${gameState.matches.length} private reveal links have been generated. Distribute each link directly — assignments remain hidden here.`
              : 'When you press the button below, our matching engine computes a valid, conflict-free circle and seals one link per person.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={handleRunMatching}
            disabled={!guestsReady || isMatching}
            className="btn-primary py-3.5 px-8 text-[12px] tracking-[0.12em] uppercase disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isMatched ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                Re-draw matches
              </>
            ) : (
              <>
                <span>{isMatching ? 'Generating…' : 'Generate secret matches'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </>
            )}
          </button>

          {isMatched && (
            <button
              onClick={() => onNavigate('reveal')}
              className="btn-secondary py-3.5 px-7 text-[12px] tracking-[0.12em] uppercase"
            >
              Go to my reveal
            </button>
          )}
        </div>
      </section>

      {/* Sealed Reveal Links Distribution (host-blind) */}
      {isMatched && (
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-2xl font-light text-[#F5F0E6]">
              Private reveal links
            </h3>
            <span className="text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/42">
              Host-blind · Share privately
            </span>
          </div>

          <div className="divide-y divide-[#F5F0E6]/[0.08] border-y border-[#F5F0E6]/[0.08]">
            {gameState.matches.map((match) => {
              const giver = gameState.guests.find((g) => g.id === match.giverId);
              if (!giver) return null;
              return (
                <div
                  key={match.giverId}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#143228] border border-[#DFC07A]/25 flex items-center justify-center font-display text-[13px] text-[#EFE0B6] flex-shrink-0">
                      {giver.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[15px] text-[#F5F0E6] truncate">{giver.name}</p>
                        {giver.pinHash && (
                          <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-full border border-[#DFC07A]/30 bg-[#DFC07A]/[0.08] text-[#DFC07A]">
                            <Lock className="w-2.5 h-2.5" strokeWidth={1.75} />
                            PIN locked
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#F5F0E6]/45">Sealed assignment ready</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopyLink(giver.id, giver.name)}
                    className="btn-secondary py-2 px-4 text-[11px] tracking-[0.1em] uppercase flex-shrink-0"
                  >
                    {copiedId === giver.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#DFC07A]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                        Copy link
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
