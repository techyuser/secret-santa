import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ExternalLink, Lock, ShieldCheck, RotateCcw, ArrowRight } from 'lucide-react';
import type { GameState, Guest, WorkspaceSection } from '../../types';
import { formatCurrency, isSafeHttpUrl } from '../../utils/storage';
import { PinLockModal } from '../PinLockModal';

const GiftBox3D = lazy(() => import('../three/GiftBox3D'));

interface AtelierRevealViewProps {
  gameState: GameState;
  onUpdateState: (updates: Partial<GameState>) => void;
  onUpdateGuest: (id: string, updates: Partial<Guest>) => void;
  onNavigate: (section: WorkspaceSection) => void;
  onNotify: (type: 'success' | 'error' | 'warning', title: string, message?: string) => void;
}

export function AtelierRevealView({
  gameState,
  onUpdateState,
  onUpdateGuest,
  onNavigate,
  onNotify,
}: AtelierRevealViewProps) {
  const [revealState, setRevealState] = useState<{
    viewerId: string | null;
    stage: 'sealed' | 'opening' | 'revealed';
  }>({ viewerId: null, stage: 'sealed' });
  const [pinModalMode, setPinModalMode] = useState<'set' | 'unlock' | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const openTimerRef = useRef<number | null>(null);

  const activeGuests = gameState.guests.filter((g) => g.status !== 'withdrawn');
  const viewer =
    activeGuests.find((g) => g.id === gameState.activeParticipantId) ?? activeGuests[0] ?? null;
  const viewerId = viewer?.id ?? null;
  const stage = revealState.viewerId === viewerId ? revealState.stage : 'sealed';
  const isPinProtected = Boolean(viewer?.pinHash && viewer?.pinSalt);

  // Strictly resolve ONLY the active viewer's own assignment
  const myMatch = viewer
    ? gameState.matches.find((m) => m.giverId === viewer.id) ?? null
    : null;
  const recipient = myMatch
    ? gameState.guests.find((g) => g.id === myMatch.receiverId) ?? null
    : null;

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const startOpening = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    setRevealState({ viewerId, stage: 'opening' });
    openTimerRef.current = window.setTimeout(() => {
      setRevealState({ viewerId, stage: 'revealed' });
      if (!gameState.isRevealed) {
        onUpdateState({ isRevealed: true });
      }
    }, 1780);
  };

  const handleRevealClick = () => {
    if (isPinProtected) {
      setPinModalMode('unlock');
      return;
    }
    startOpening();
  };

  const handleWrapAgain = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    setRevealState({ viewerId, stage: 'sealed' });
  };

  if (gameState.matches.length === 0 || !myMatch || !recipient) {
    return (
      <div className="space-y-10 animate-fade-in">
        <div className="border-b border-[#F5F0E6]/[0.09] pb-8">
          <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-3">
            Reveal
          </p>
          <h1 className="font-display font-light text-[clamp(2.2rem,4vw,3.25rem)] leading-[1.06] text-[#F5F0E6]">
            Your secret is waiting.
          </h1>
        </div>

        <div className="rounded-[8px] border border-dashed border-[#F5F0E6]/[0.14] bg-[#0B0F17]/45 p-12 text-center">
          <Lock className="w-8 h-8 text-[#DFC07A]/60 mx-auto mb-4" strokeWidth={1.35} />
          <p className="font-display italic text-3xl text-[#EFE0B6]/88 mb-3">
            No assignment sealed yet.
          </p>
          <p className="text-[14px] text-[#F5F0E6]/54 font-light max-w-[420px] mx-auto mb-8">
            Complete your squad and generate matches first. Once sealed, your private recipient reveal will appear right here.
          </p>
          <button
            onClick={() => onNavigate('matching')}
            className="btn-primary py-3 px-7 text-[12px] tracking-[0.12em] uppercase"
          >
            <span>Go to matching</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    );
  }

  const wishlistItems = recipient.wishlistItems ?? [];

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F5F0E6]/[0.09] pb-6">
        <div>
          <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-2">
            Private reveal · {viewer?.name}
          </p>
          <h1 className="font-display font-light text-[clamp(2.3rem,4.5vw,3.6rem)] leading-[1.05] text-[#F5F0E6]">
            {stage === 'revealed'
              ? 'Your mission: make them smile.'
              : 'Your secret is waiting.'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {viewer && (
            <button
              onClick={() => setPinModalMode('set')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                isPinProtected
                  ? 'border-[#DFC07A]/40 bg-[#DFC07A]/[0.09] text-[#EFE0B6] hover:border-[#DFC07A]'
                  : 'border-[#F5F0E6]/[0.12] text-[#F5F0E6]/62 hover:border-[#DFC07A]/45 hover:text-[#EFE0B6]'
              }`}
            >
              {isPinProtected ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#DFC07A]" strokeWidth={1.5} />
                  PIN locked
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Set 4-digit PIN
                </>
              )}
            </button>
          )}

          {stage === 'revealed' && (
            <button
              onClick={handleWrapAgain}
              className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-[#F5F0E6]/50 hover:text-[#DFC07A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              Wrap again
            </button>
          )}
        </div>
      </div>

      {/* Sealed / Opening Interactive 3D Emerald Gift Box Stage */}
      {stage !== 'revealed' ? (
        <section className="relative overflow-hidden rounded-[8px] border border-[#DFC07A]/20 bg-[#05080D] min-h-[500px] sm:min-h-[560px] flex flex-col items-center justify-end p-8 sm:p-12 text-center">
          {/* Subtle studio radial backdrop glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(20,50,40,0.45) 0%, rgba(5,8,13,0.92) 70%)',
            }}
          />

          <div className="absolute inset-0 z-0">
            <Suspense
              fallback={
                <img
                  src={`${import.meta.env.BASE_URL}images/reveal-emerald-box.jpg`}
                  alt="An emerald-green matte linen Christmas gift box tied with a champagne-gold satin ribbon."
                  className="w-full h-full object-cover opacity-90"
                />
              }
            >
              <GiftBox3D
                isOpening={stage === 'opening'}
                onClick={stage === 'sealed' ? handleRevealClick : undefined}
              />
            </Suspense>
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,8,13,0) 0%, rgba(5,8,13,0) 68%, rgba(5,8,13,0.68) 100%)',
            }}
          />

          {/* Cinematic golden bloom fade at the climax of opening */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 z-[5] pointer-events-none transition-opacity duration-700 ease-out ${
              stage === 'opening' ? 'opacity-100 delay-[1150ms]' : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(255,232,175,0.42) 0%, rgba(223,192,122,0.18) 38%, rgba(11,15,23,0.88) 82%)',
            }}
          />

          <div
            className={`relative z-10 max-w-[440px] space-y-5 pointer-events-auto transition-all duration-500 ${
              stage === 'opening' ? 'opacity-0 translate-y-3 pointer-events-none' : 'opacity-100 translate-y-0'
            }`}
          >
            {isPinProtected && stage === 'sealed' && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A0E16]/78 backdrop-blur-md border border-[#DFC07A]/35 text-[11px] tracking-[0.18em] uppercase text-[#EFE0B6]">
                <Lock className="w-3 h-3 text-[#DFC07A]" strokeWidth={1.6} />
                Protected by 4-digit PIN
              </div>
            )}
            <p className="text-[12px] tracking-[0.2em] uppercase text-[#EFE0B6]/82">
              {stage === 'opening'
                ? 'Unwrapping your assignment…'
                : isPinProtected
                ? 'Enter your secret code to unwrap'
                : 'Hover to inspect · Click box or button'}
            </p>
            <button
              onClick={handleRevealClick}
              disabled={stage === 'opening'}
              className="btn-primary py-4 px-10 text-[13px] tracking-[0.14em] uppercase shadow-[0_18px_50px_rgba(223,192,122,0.3)] disabled:opacity-70"
            >
              {stage === 'opening' ? (
                'Opening…'
              ) : isPinProtected ? (
                <>
                  <Lock className="w-4 h-4" strokeWidth={1.75} />
                  Unlock with PIN
                </>
              ) : (
                'Reveal my recipient'
              )}
            </button>
            <p className="text-[12px] text-[#F5F0E6]/48 font-light">
              No one else in the circle can view this assignment.
            </p>
          </div>
        </section>
      ) : (
        /* Revealed Recipient Sheet */
        <section className="animate-scale-in rounded-[8px] border border-[#DFC07A]/30 bg-[#0B0F17] overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
          {/* Top Emerald Band */}
          <div className="relative px-8 py-12 sm:px-12 sm:py-14 bg-gradient-to-br from-[#0F2C22] via-[#0B1714] to-[#0B0F17] border-b border-[#DFC07A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-[#143228] border border-[#DFC07A]/45 flex items-center justify-center font-display text-3xl text-[#EFE0B6] shadow-[0_12px_36px_rgba(0,0,0,0.45)] flex-shrink-0">
                {recipient.initials}
              </div>
              <div>
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#DFC07A] mb-2">
                  You are gifting for
                </p>
                <h2 className="font-display italic text-[clamp(2.4rem,5vw,3.75rem)] leading-none text-[#F5F0E6]">
                  {recipient.name}
                </h2>
              </div>
            </div>

            <div className="sm:text-right border-t sm:border-t-0 pt-5 sm:pt-0 border-[#F5F0E6]/10">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-1">
                Gift budget
              </p>
              <p className="font-display text-3xl text-[#EFE0B6] tabular-nums">
                {formatCurrency(gameState.budget, gameState.currency)}
              </p>
            </div>
          </div>

          {/* Wishlist & Preferences Body */}
          <div className="p-8 sm:p-12 space-y-10">
            {recipient.preferences && (
              <div>
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-2.5">
                  Personal preferences
                </p>
                <p className="font-display italic text-xl text-[#EFE0B6]/88 leading-[1.5]">
                  &ldquo;{recipient.preferences}&rdquo;
                </p>
              </div>
            )}

            <div>
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-5">
                Their wishlist
              </p>

              {wishlistItems.length > 0 ? (
                <div className="divide-y divide-[#F5F0E6]/[0.08] border-y border-[#F5F0E6]/[0.08]">
                  {wishlistItems.map((item) => (
                    <div
                      key={item.id}
                      className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="flex gap-4 min-w-0">
                        {item.image && isSafeHttpUrl(item.image) && !brokenImages[item.id] && (
                          <img
                            src={item.image}
                            alt={item.name}
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-16 h-20 rounded-[4px] object-cover border border-[#F5F0E6]/10 flex-shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-3">
                            <h3 className="font-display text-2xl font-light text-[#F5F0E6]">
                              {item.name}
                            </h3>
                            {item.price !== undefined && (
                              <span className="text-[12px] font-mono text-[#DFC07A]">
                                {formatCurrency(item.price, gameState.currency)}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-[13px] text-[#F5F0E6]/62 font-light mt-1">
                              {item.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] tracking-[0.12em] uppercase text-[#F5F0E6]/45">
                            {item.colour && <span>Colour: {item.colour}</span>}
                            {item.size && <span>Size: {item.size}</span>}
                            {item.preferences && <span>Note: {item.preferences}</span>}
                          </div>
                        </div>
                      </div>

                      {item.url && isSafeHttpUrl(item.url) && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-[#DFC07A] hover:text-[#EFE0B6] flex-shrink-0"
                        >
                          View link
                          <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : recipient.wishlist.trim() ? (
                <p className="text-[15px] text-[#F5F0E6]/80 font-light leading-[1.75] border-t border-[#F5F0E6]/[0.08] pt-5">
                  {recipient.wishlist}
                </p>
              ) : (
                <p className="text-[14px] text-[#F5F0E6]/48 font-light italic border-t border-[#F5F0E6]/[0.08] pt-5">
                  They haven&apos;t added specific wishes yet — a thoughtful surprise within the budget will be wonderful.
                </p>
              )}
            </div>

            <div className="pt-4 flex items-center gap-2 text-[12px] text-[#F5F0E6]/42">
              <Lock className="w-3.5 h-3.5 text-[#DFC07A]/70" strokeWidth={1.5} />
              <span>You can revisit this reveal anytime from your workspace or private link.</span>
            </div>
          </div>
        </section>
      )}

      {/* Secret PIN Lock / Configure Modal */}
      {viewer && (
        <PinLockModal
          isOpen={pinModalMode !== null}
          mode={pinModalMode ?? 'unlock'}
          participantName={viewer.name}
          pinHash={viewer.pinHash}
          pinSalt={viewer.pinSalt}
          hasExistingPin={isPinProtected}
          onClose={() => setPinModalMode(null)}
          onUnlock={() => {
            setPinModalMode(null);
            startOpening();
          }}
          onSavePin={(pinHash, pinSalt) => {
            onUpdateGuest(viewer.id, { pinHash, pinSalt });
            setPinModalMode(null);
            onNotify(
              'success',
              'Secret PIN enabled',
              'Your gift reveal is now locked with a 4-digit PIN. Refresh links in Matching to update your shareable link.'
            );
          }}
          onRemovePin={() => {
            onUpdateGuest(viewer.id, { pinHash: undefined, pinSalt: undefined });
            setPinModalMode(null);
            onNotify('success', 'Secret PIN removed', 'Your gift reveal is now unlocked.');
          }}
        />
      )}
    </div>
  );
}
