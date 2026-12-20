import { lazy, Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { ExternalLink, Lock, AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';
import { decryptRevealData, parseRevealToken } from '../utils/crypto';
import { formatCurrency, getInitials, isSafeHttpUrl } from '../utils/storage';
import { PinLockModal } from './PinLockModal';
import type { Toast, WishlistItem } from '../types';

const GiftBox3D = lazy(() => import('./three/GiftBox3D'));

interface RevealViewProps {
  giverId: string;
  token: string;
  onClose: () => void;
  onToast: (toast: Omit<Toast, 'id'>) => void;
}

interface DecryptedReveal {
  giver: string;
  receiver: string;
  wishlist: string;
  wishlistItems?: WishlistItem[];
  preferences?: string;
  budget: number;
  currency: 'INR' | 'USD';
  pinHash?: string;
  pinSalt?: string;
}

export function RevealView({ giverId, token, onClose, onToast }: RevealViewProps) {
  const [stage, setStage] = useState<'loading' | 'sealed' | 'opening' | 'revealed' | 'error'>('loading');
  const [decryptedData, setDecryptedData] = useState<DecryptedReveal | null>(null);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const openTimerRef = useRef<number | null>(null);

  const decryptToken = useCallback(async () => {
    try {
      const decrypted = await decryptRevealData(token, giverId);
      const parsed = parseRevealToken(decrypted);
      if (!parsed) {
        throw new Error('This reveal link could not be decoded.');
      }
      setDecryptedData(parsed);
      setStage('sealed');
    } catch {
      setErrorMsg('This reveal link appears invalid or incomplete. Please ask your organizer for a fresh link.');
      setStage('error');
      onToast({
        type: 'error',
        title: 'Invalid reveal link',
        message: 'Could not open this assignment',
      });
    }
  }, [giverId, token, onToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void decryptToken();
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, [decryptToken]);

  const isPinProtected = Boolean(decryptedData?.pinHash && decryptedData?.pinSalt);

  const startOpening = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    setStage('opening');
    openTimerRef.current = window.setTimeout(() => {
      setStage('revealed');
    }, 1780);
  };

  const handleOpenGift = () => {
    if (isPinProtected) {
      setIsPinModalOpen(true);
      return;
    }
    startOpening();
  };

  if (stage === 'loading') {
    return (
      <div className="min-h-screen bg-[#070A0F] text-[#F5F0E6] flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 rounded-full border border-[#DFC07A]/30 border-t-[#DFC07A] animate-spin mx-auto" />
          <p className="text-[12px] tracking-[0.22em] uppercase text-[#F5F0E6]/52">
            Preparing your sealed reveal
          </p>
        </div>
      </div>
    );
  }

  if (stage === 'error' || !decryptedData) {
    return (
      <div className="min-h-screen bg-[#070A0F] text-[#F5F0E6] flex items-center justify-center p-6">
        <div className="max-w-[460px] w-full rounded-[8px] border border-[#9E2633]/40 bg-[#0B0F17] p-8 sm:p-10 text-center space-y-5">
          <AlertCircle className="w-9 h-9 text-[#E5A0A7] mx-auto" strokeWidth={1.4} />
          <h1 className="font-display text-3xl font-light text-[#F5F0E6]">
            Unable to open reveal
          </h1>
          <p className="text-[14px] text-[#F5F0E6]/62 font-light leading-[1.7]">
            {errorMsg}
          </p>
          <button
            onClick={onClose}
            className="btn-secondary py-2.5 px-6 text-[12px] tracking-[0.1em] uppercase"
          >
            Return home
          </button>
        </div>
      </div>
    );
  }

  const wishlistItems = decryptedData.wishlistItems ?? [];
  const recipientInitials = getInitials(decryptedData.receiver || 'S');

  return (
    <div className="min-h-screen bg-[#070A0F] text-[#F5F0E6] flex flex-col">
      {/* Subtle Header */}
      <header className="px-6 sm:px-10 py-6 flex items-center justify-between border-b border-[#F5F0E6]/[0.07]">
        <button
          onClick={onClose}
          className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/58 hover:text-[#EFE0B6] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          Secret Santa, Sorted
        </button>
        <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-[#DFC07A]/80">
          <Lock className="w-3 h-3" strokeWidth={1.5} />
          Private link
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-[820px] space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#DFC07A]">
              For {decryptedData.giver}
            </p>
            <h1 className="font-display font-light text-[clamp(2.4rem,5vw,4rem)] leading-[1.04] text-[#F5F0E6]">
              {stage === 'revealed'
                ? 'Your mission: make them smile.'
                : 'Your secret is waiting.'}
            </h1>
          </div>

          {stage !== 'revealed' ? (
            <section className="relative overflow-hidden rounded-[8px] border border-[#DFC07A]/22 bg-[#05080D] min-h-[460px] sm:min-h-[520px] flex flex-col items-center justify-end p-8 sm:p-12 text-center">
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
                    onClick={stage === 'sealed' ? handleOpenGift : undefined}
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
                className={`relative z-10 max-w-[420px] space-y-5 pointer-events-auto transition-all duration-500 ${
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
                    ? 'Opening your gift…'
                    : isPinProtected
                    ? 'Enter your secret code to unwrap'
                    : 'Hover to inspect · Click box or button'}
                </p>
                <button
                  onClick={handleOpenGift}
                  disabled={stage === 'opening'}
                  className="btn-primary py-4 px-10 text-[13px] tracking-[0.14em] uppercase"
                >
                  {stage === 'opening' ? (
                    'Unwrapping…'
                  ) : isPinProtected ? (
                    <>
                      <Lock className="w-4 h-4" strokeWidth={1.75} />
                      Unlock with PIN
                    </>
                  ) : (
                    'Reveal my recipient'
                  )}
                </button>
              </div>
            </section>
          ) : (
            <section className="animate-scale-in rounded-[8px] border border-[#DFC07A]/30 bg-[#0B0F17] overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
              <div className="px-8 py-10 sm:px-12 sm:py-12 bg-gradient-to-br from-[#0F2C22] via-[#0B1714] to-[#0B0F17] border-b border-[#DFC07A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-18 h-18 rounded-full bg-[#143228] border border-[#DFC07A]/45 flex items-center justify-center font-display text-3xl text-[#EFE0B6] flex-shrink-0">
                    {recipientInitials}
                  </div>
                  <div>
                    <p className="text-[11px] tracking-[0.24em] uppercase text-[#DFC07A] mb-1.5">
                      You are gifting for
                    </p>
                    <h2 className="font-display italic text-[clamp(2.2rem,5vw,3.5rem)] leading-none text-[#F5F0E6]">
                      {decryptedData.receiver}
                    </h2>
                  </div>
                </div>

                <div className="sm:text-right border-t sm:border-t-0 pt-4 sm:pt-0 border-[#F5F0E6]/10">
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-1">
                    Gift budget
                  </p>
                  <p className="font-display text-3xl text-[#EFE0B6] tabular-nums">
                    {formatCurrency(decryptedData.budget, decryptedData.currency)}
                  </p>
                </div>
              </div>

              <div className="p-8 sm:p-12 space-y-8">
                {decryptedData.preferences && (
                  <div>
                    <p className="text-[11px] tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-2">
                      Personal preferences
                    </p>
                    <p className="font-display italic text-xl text-[#EFE0B6]/88">
                      &ldquo;{decryptedData.preferences}&rdquo;
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#F5F0E6]/48 mb-4">
                    Wishlist
                  </p>
                  {wishlistItems.length > 0 ? (
                    <div className="divide-y divide-[#F5F0E6]/[0.08] border-y border-[#F5F0E6]/[0.08]">
                      {wishlistItems.map((item) => (
                        <div key={item.id} className="py-4 flex items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-baseline gap-3">
                              <p className="font-display text-2xl font-light text-[#F5F0E6]">
                                {item.name}
                              </p>
                              {item.price !== undefined && (
                                <span className="text-[12px] font-mono text-[#DFC07A]">
                                  {formatCurrency(item.price, decryptedData.currency)}
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <p className="text-[13px] text-[#F5F0E6]/62 font-light mt-1">
                                {item.description}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-x-4 mt-1.5 text-[11px] tracking-[0.12em] uppercase text-[#F5F0E6]/45">
                              {item.colour && <span>Colour: {item.colour}</span>}
                              {item.size && <span>Size: {item.size}</span>}
                            </div>
                          </div>
                          {item.url && isSafeHttpUrl(item.url) && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] tracking-[0.16em] uppercase text-[#DFC07A] hover:text-[#EFE0B6]"
                            >
                              Link
                              <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : decryptedData.wishlist ? (
                    <p className="text-[15px] text-[#F5F0E6]/80 font-light leading-[1.75]">
                      {decryptedData.wishlist}
                    </p>
                  ) : (
                    <p className="text-[14px] text-[#F5F0E6]/48 italic font-light">
                      No specific wishlist items shared — a thoughtful surprise will be lovely.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F5F0E6]/[0.08]">
                  <span className="text-[12px] text-[#F5F0E6]/42 inline-flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-[#DFC07A]/70" strokeWidth={1.5} />
                    Bookmark this page to revisit your reveal anytime.
                  </span>
                  <button
                    onClick={() => setStage('sealed')}
                    className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-[#F5F0E6]/50 hover:text-[#DFC07A] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                    Wrap again
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {isPinProtected && (
        <PinLockModal
          isOpen={isPinModalOpen}
          mode="unlock"
          participantName={decryptedData.giver}
          pinHash={decryptedData.pinHash}
          pinSalt={decryptedData.pinSalt}
          onClose={() => setIsPinModalOpen(false)}
          onUnlock={() => {
            setIsPinModalOpen(false);
            startOpening();
          }}
        />
      )}
    </div>
  );
}
