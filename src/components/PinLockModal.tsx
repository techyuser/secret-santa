import { useCallback, useEffect, useRef, useState } from 'react';
import { Lock, LockOpen, Delete, Eye, EyeOff, X, ShieldCheck, Trash2 } from 'lucide-react';
import { generatePinSalt, hashPin, verifyPin } from '../utils/crypto';

interface PinLockModalProps {
  isOpen: boolean;
  mode: 'set' | 'unlock';
  participantName?: string;
  pinHash?: string;
  pinSalt?: string;
  hasExistingPin?: boolean;
  onClose: () => void;
  onUnlock?: () => void;
  onSavePin?: (pinHash: string, pinSalt: string) => void;
  onRemovePin?: () => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function PinLockModal({
  isOpen,
  mode,
  participantName,
  pinHash,
  pinSalt,
  hasExistingPin = false,
  onClose,
  onUnlock,
  onSavePin,
  onRemovePin,
}: PinLockModalProps) {
  if (!isOpen) return null;

  return (
    <PinLockDialog
      key={`${mode}-${participantName ?? 'default'}`}
      mode={mode}
      participantName={participantName}
      pinHash={pinHash}
      pinSalt={pinSalt}
      hasExistingPin={hasExistingPin}
      onClose={onClose}
      onUnlock={onUnlock}
      onSavePin={onSavePin}
      onRemovePin={onRemovePin}
    />
  );
}

function PinLockDialog({
  mode,
  participantName,
  pinHash,
  pinSalt,
  hasExistingPin,
  onClose,
  onUnlock,
  onSavePin,
  onRemovePin,
}: Omit<PinLockModalProps, 'isOpen'>) {
  const [digits, setDigits] = useState('');
  const [setStep, setSetStep] = useState<'create' | 'confirm'>('create');
  const [firstPin, setFirstPin] = useState('');
  const [showDigits, setShowDigits] = useState(false);
  const [status, setStatus] = useState<'idle' | 'verifying' | 'error' | 'success'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeTick, setShakeTick] = useState(0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimer();
    };
  }, [clearTimer]);

  const triggerError = useCallback(
    (message: string) => {
      clearTimer();
      setStatus('error');
      setErrorMsg(message);
      setShakeTick((n) => n + 1);
      timerRef.current = window.setTimeout(() => {
        setDigits('');
        setStatus('idle');
      }, 650);
    },
    [clearTimer]
  );

  const completePin = useCallback(
    async (fullPin: string) => {
      if (mode === 'unlock') {
        if (!pinHash || !pinSalt) {
          onUnlock?.();
          return;
        }
        setStatus('verifying');
        const ok = await verifyPin(fullPin, pinSalt, pinHash);
        if (ok) {
          setStatus('success');
          setErrorMsg('');
          timerRef.current = window.setTimeout(() => {
            onUnlock?.();
          }, 520);
        } else {
          triggerError('Incorrect PIN. Please try again.');
        }
        return;
      }

      // mode === 'set'
      if (setStep === 'create') {
        setFirstPin(fullPin);
        setDigits('');
        setErrorMsg('');
        setSetStep('confirm');
        return;
      }

      if (fullPin !== firstPin) {
        triggerError('PINs did not match. Let’s try confirming again.');
        return;
      }

      setStatus('verifying');
      const salt = generatePinSalt();
      const hashed = await hashPin(fullPin, salt);
      setStatus('success');
      setErrorMsg('');
      timerRef.current = window.setTimeout(() => {
        onSavePin?.(hashed, salt);
      }, 520);
    },
    [mode, pinHash, pinSalt, setStep, firstPin, onUnlock, onSavePin, triggerError]
  );

  const appendDigit = useCallback(
    (d: string) => {
      if (status === 'verifying' || status === 'success') return;
      if (digits.length >= 4) return;
      const next = digits + d;
      setDigits(next);
      setErrorMsg('');
      if (status === 'error') setStatus('idle');
      if (next.length === 4) {
        void completePin(next);
      }
    },
    [digits, status, completePin]
  );

  const removeDigit = useCallback(() => {
    if (status === 'verifying' || status === 'success') return;
    setDigits((prev) => prev.slice(0, -1));
    setErrorMsg('');
    if (status === 'error') setStatus('idle');
  }, [status]);

  const clearDigits = useCallback(() => {
    if (status === 'verifying' || status === 'success') return;
    setDigits('');
    setErrorMsg('');
    if (status === 'error') setStatus('idle');
  }, [status]);

  // Global keyboard support (typing digits, backspace, paste, escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        appendDigit(e.key);
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        removeDigit();
        return;
      }
      if (e.key === 'Delete') {
        e.preventDefault();
        clearDigits();
      }
    };

    const onPaste = (e: ClipboardEvent) => {
      const pasted = e.clipboardData?.getData('text') ?? '';
      const cleaned = pasted.replace(/\D/g, '').slice(0, 4);
      if (cleaned.length > 0 && status !== 'verifying' && status !== 'success') {
        e.preventDefault();
        setDigits(cleaned);
        setErrorMsg('');
        if (cleaned.length === 4) {
          void completePin(cleaned);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [onClose, appendDigit, removeDigit, clearDigits, status, completePin]);

  const title =
    mode === 'unlock'
      ? 'Enter secret PIN'
      : setStep === 'create'
      ? 'Create a 4-digit PIN'
      : 'Confirm your PIN';

  const subtitle =
    mode === 'unlock'
      ? participantName
        ? `This gift reveal for ${participantName} is sealed with a private code.`
        : 'Enter the 4-digit PIN to unwrap this gift.'
      : setStep === 'create'
      ? 'Protect this gift reveal so only the right person can unwrap it.'
      : 'Re-enter the same 4 digits to lock this reveal.';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#030508]/84 backdrop-blur-2xl animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-lock-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[400px] rounded-[12px] overflow-hidden bg-[#0A0E16]/95 border border-[#DFC07A]/[0.24] shadow-[0_36px_100px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(239,224,182,0.16)] animate-scale-in"
      >
        {/* Ambient Atelier Glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[300px] h-[220px] rounded-full pointer-events-none blur-[70px] opacity-40"
          style={{
            background:
              status === 'success'
                ? 'radial-gradient(circle, #2A624E 0%, transparent 72%)'
                : status === 'error'
                ? 'radial-gradient(circle, #9E2633 0%, transparent 72%)'
                : 'radial-gradient(circle, #143228 0%, rgba(223,192,122,0.18) 55%, transparent 75%)',
          }}
        />

        {/* Delicate Top Hairline */}
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#DFC07A]/65 to-transparent"
        />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close PIN dialog"
          className="absolute top-4 right-4 z-10 p-2 rounded-full text-[#F5F0E6]/45 hover:text-[#F5F0E6] hover:bg-[#F5F0E6]/[0.06] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.6} />
        </button>

        <div className="relative z-10 px-7 pt-9 pb-7 flex flex-col items-center text-center">
          {/* Lock Medallion */}
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center border transition-all duration-300 mb-5 ${
              status === 'success'
                ? 'bg-[#143228] border-[#6BB392] text-[#9AD0B8] animate-pin-success'
                : status === 'error'
                ? 'bg-[#6E1B24]/35 border-[#C84351]/70 text-[#E5A0A7]'
                : 'bg-gradient-to-br from-[#143228]/85 to-[#0C1018] border-[#DFC07A]/40 text-[#EFE0B6] shadow-[0_10px_30px_rgba(0,0,0,0.5)]'
            }`}
          >
            {status === 'success' ? (
              <LockOpen className="w-6 h-6" strokeWidth={1.5} />
            ) : (
              <Lock className="w-6 h-6" strokeWidth={1.5} />
            )}
          </div>

          {/* Step / Security Eyebrow */}
          <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.24em] uppercase text-[#DFC07A] mb-2">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>
              {mode === 'unlock'
                ? 'Protected gift reveal'
                : `Secret PIN · Step ${setStep === 'create' ? '1' : '2'} of 2`}
            </span>
          </div>

          <h2
            id="pin-lock-title"
            className="font-display text-[30px] font-light leading-tight text-[#F5F0E6]"
          >
            {title}
          </h2>
          <p className="text-[13px] text-[#F5F0E6]/56 font-light leading-[1.6] mt-1.5 max-w-[290px]">
            {subtitle}
          </p>

          {/* 4 Sculpted Digit Slots */}
          <div
            key={shakeTick}
            className={`mt-7 flex items-center justify-center gap-3.5 ${
              status === 'error' ? 'animate-pin-shake' : ''
            }`}
            aria-label={`PIN entry, ${digits.length} of 4 digits entered`}
          >
            {[0, 1, 2, 3].map((slotIdx) => {
              const char = digits[slotIdx];
              const isFilled = Boolean(char);
              const isActive = status === 'idle' && digits.length === slotIdx;

              const borderClass =
                status === 'success'
                  ? 'border-[#6BB392] bg-[#143228]/55 shadow-[0_0_24px_rgba(107,179,146,0.28)]'
                  : status === 'error'
                  ? 'border-[#C84351] bg-[#6E1B24]/25 shadow-[0_0_20px_rgba(200,67,81,0.22)]'
                  : isActive
                  ? 'border-[#DFC07A]/80 bg-[#DFC07A]/[0.07] shadow-[0_0_22px_rgba(223,192,122,0.18)]'
                  : isFilled
                  ? 'border-[#DFC07A]/45 bg-[#111621]/90'
                  : 'border-[#F5F0E6]/[0.12] bg-[#070A0F]/75';

              return (
                <div
                  key={slotIdx}
                  className={`relative w-[56px] h-[64px] rounded-[10px] border flex items-center justify-center transition-all duration-200 ${borderClass}`}
                >
                  {isFilled ? (
                    showDigits ? (
                      <span className="font-mono text-2xl font-medium text-[#EFE0B6] animate-pin-pop">
                        {char}
                      </span>
                    ) : (
                      <span
                        className={`w-3 h-3 rounded-full animate-pin-pop ${
                          status === 'success'
                            ? 'bg-[#9AD0B8]'
                            : status === 'error'
                            ? 'bg-[#E5A0A7]'
                            : 'bg-[#DFC07A] shadow-[0_0_12px_rgba(223,192,122,0.65)]'
                        }`}
                      />
                    )
                  ) : isActive ? (
                    <span className="w-5 h-[2px] rounded-full bg-[#DFC07A]/80 animate-pulse" />
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Feedback / Visibility Toggle Row */}
          <div className="mt-4 min-h-[22px] flex items-center justify-center">
            {status === 'success' ? (
              <p className="text-[12px] tracking-[0.06em] text-[#9AD0B8]">
                {mode === 'unlock' ? 'Unlocked — unwrapping your gift…' : 'Secret PIN saved.'}
              </p>
            ) : status === 'error' && errorMsg ? (
              <p role="alert" className="text-[12px] text-[#E5A0A7]">
                {errorMsg}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setShowDigits((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#F5F0E6]/45 hover:text-[#EFE0B6] transition-colors cursor-pointer"
              >
                {showDigits ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Hide digits
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Show digits
                  </>
                )}
              </button>
            )}
          </div>

          {/* Tactile Numeric Keypad */}
          <div className="mt-5 w-full max-w-[276px] grid grid-cols-3 gap-2.5">
            {KEYPAD_ROWS.flat().map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => appendDigit(key)}
                disabled={status === 'verifying' || status === 'success'}
                className="h-[52px] rounded-[10px] border border-[#F5F0E6]/[0.09] bg-[#111621]/70 text-[#F5F0E6] font-mono text-lg font-normal hover:border-[#DFC07A]/45 hover:bg-[#DFC07A]/[0.09] hover:text-[#EFE0B6] active:scale-[0.95] transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {key}
              </button>
            ))}

            <button
              type="button"
              onClick={clearDigits}
              disabled={digits.length === 0 || status === 'verifying' || status === 'success'}
              className="h-[52px] rounded-[10px] border border-transparent text-[11px] tracking-[0.16em] uppercase text-[#F5F0E6]/45 hover:text-[#EFE0B6] hover:bg-[#F5F0E6]/[0.04] transition-all duration-150 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
              aria-label="Clear digits"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => appendDigit('0')}
              disabled={status === 'verifying' || status === 'success'}
              className="h-[52px] rounded-[10px] border border-[#F5F0E6]/[0.09] bg-[#111621]/70 text-[#F5F0E6] font-mono text-lg font-normal hover:border-[#DFC07A]/45 hover:bg-[#DFC07A]/[0.09] hover:text-[#EFE0B6] active:scale-[0.95] transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              0
            </button>

            <button
              type="button"
              onClick={removeDigit}
              disabled={digits.length === 0 || status === 'verifying' || status === 'success'}
              className="h-[52px] rounded-[10px] border border-transparent flex items-center justify-center text-[#F5F0E6]/58 hover:text-[#EFE0B6] hover:bg-[#F5F0E6]/[0.04] active:scale-[0.95] transition-all duration-150 cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
              aria-label="Delete last digit"
            >
              <Delete className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Secondary Actions (Set mode) */}
          {mode === 'set' && (
            <div className="mt-5 pt-4 border-t border-[#F5F0E6]/[0.08] w-full flex items-center justify-between gap-3">
              {setStep === 'confirm' ? (
                <button
                  type="button"
                  onClick={() => {
                    setSetStep('create');
                    setFirstPin('');
                    setDigits('');
                    setErrorMsg('');
                  }}
                  className="text-[11px] tracking-[0.14em] uppercase text-[#F5F0E6]/50 hover:text-[#EFE0B6] cursor-pointer"
                >
                  Start over
                </button>
              ) : hasExistingPin && onRemovePin ? (
                <button
                  type="button"
                  onClick={onRemovePin}
                  className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#E5A0A7]/85 hover:text-[#E5A0A7] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Remove PIN
                </button>
              ) : (
                <span className="text-[11px] text-[#F5F0E6]/38">Use keyboard or keypad</span>
              )}

              <button
                type="button"
                onClick={onClose}
                className="text-[11px] tracking-[0.14em] uppercase text-[#F5F0E6]/50 hover:text-[#EFE0B6] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {mode === 'unlock' && (
            <p className="mt-5 text-[11px] text-[#F5F0E6]/36 tracking-[0.06em]">
              Type digits on your keyboard or tap the keypad above
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
