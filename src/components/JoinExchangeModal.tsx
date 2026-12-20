import { useEffect, useState } from 'react';
import { X, ArrowRight, Lock } from 'lucide-react';
import { parseRevealLink } from '../utils/crypto';

interface JoinExchangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReveal: (data: { giverId: string; token: string }) => void;
}

export function JoinExchangeModal({ isOpen, onClose, onReveal }: JoinExchangeModalProps) {
  const [link, setLink] = useState('');
  const [error, setError] = useState('');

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = link.trim();
    if (!trimmed) {
      setError('Please paste the private reveal link shared by your host.');
      return;
    }

    const hashIndex = trimmed.indexOf('#reveal/');
    const candidate = hashIndex !== -1 ? trimmed.slice(hashIndex) : trimmed.startsWith('reveal/') ? `#${trimmed}` : `#reveal/${trimmed}`;
    const parsed = parseRevealLink(candidate);

    if (!parsed) {
      setError('That link does not look right. Paste the full link containing #reveal/ from your host.');
      return;
    }

    onReveal(parsed);
    setLink('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#04060A]/80 backdrop-blur-xl animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[480px] rounded-[8px] bg-[#0B0F17] border border-[#F5F0E6]/[0.12] p-8 sm:p-10 shadow-[0_32px_90px_rgba(0,0,0,0.75)] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 text-[#F5F0E6]/45 hover:text-[#F5F0E6] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="flex items-center gap-2.5 text-[11px] tracking-[0.24em] uppercase text-[#DFC07A] mb-4">
          <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
          Private invitation
        </div>

        <h3 id="join-modal-title" className="font-display text-3xl sm:text-4xl font-light text-[#F5F0E6] mb-3">
          Join an exchange
        </h3>
        <p className="text-[14px] text-[#F5F0E6]/62 font-light leading-[1.7] mb-7">
          Paste the sealed reveal link sent to you by your Secret Santa organizer to open your private assignment.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reveal-link-input" className="sr-only">
              Private reveal link
            </label>
            <input
              id="reveal-link-input"
              type="text"
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                setError('');
              }}
              placeholder="Paste your #reveal/... link here"
              className="input-field py-3.5"
              autoFocus
            />
            {error && (
              <p className="mt-2.5 text-[12px] text-[#E5A0A7]">{error}</p>
            )}
          </div>

          <button type="submit" className="btn-primary w-full justify-center py-3.5 text-[12px] tracking-[0.12em] uppercase">
            <span>Open my reveal</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </form>
      </div>
    </div>
  );
}
