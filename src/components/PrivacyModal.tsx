import { useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyModal({ isOpen, onClose }: PrivacyModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#04060A]/80 backdrop-blur-xl animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[520px] rounded-[8px] bg-[#0B0F17] border border-[#F5F0E6]/[0.12] p-8 sm:p-10 shadow-[0_32px_90px_rgba(0,0,0,0.75)] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close privacy dialog"
          className="absolute top-5 right-5 p-2 text-[#F5F0E6]/45 hover:text-[#F5F0E6] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="flex items-center gap-2.5 text-[11px] tracking-[0.24em] uppercase text-[#DFC07A] mb-4">
          <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
          Privacy first
        </div>

        <h3 id="privacy-modal-title" className="font-display text-3xl sm:text-4xl font-light text-[#F5F0E6] mb-5">
          Built to keep the secret.
        </h3>

        <div className="space-y-4 text-[14px] text-[#F5F0E6]/68 font-light leading-[1.78]">
          <p>
            Your exchange list, exclusion rules, and pairings stay strictly within your session. No advertising trackers, no public directories, and no third-party data sharing.
          </p>
          <p>
            Each generated reveal link uses a unique token tied to one participant so that gift assignments remain private — even from the person organizing the exchange.
          </p>
          <p>
            You may reset and clear all session data at any time from inside the exchange studio.
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-[#F5F0E6]/[0.08] flex justify-end">
          <button
            onClick={onClose}
            className="btn-secondary px-7 py-2.5 text-[12px] tracking-[0.12em] uppercase"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
