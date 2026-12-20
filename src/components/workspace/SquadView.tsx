import { useState } from 'react';
import { Copy, Check, UserPlus, UserMinus, RotateCcw, Mail, Trash2, Lock } from 'lucide-react';
import type { Guest } from '../../types';
import { createGuest, validateGuestName } from '../../utils/storage';
import { generatePinSalt, hashPin } from '../../utils/crypto';
import { PinLockModal } from '../PinLockModal';

interface SquadViewProps {
  guests: Guest[];
  exchangeName?: string;
  revealTokens: Record<string, string>;
  onAddGuest: (guest: Guest) => void;
  onUpdateGuest: (id: string, updates: Partial<Guest>) => void;
  onRemoveGuest: (id: string) => void;
  onNotify: (type: 'success' | 'error', title: string, message?: string) => void;
}

export function SquadView({
  guests,
  exchangeName,
  revealTokens,
  onAddGuest,
  onUpdateGuest,
  onRemoveGuest,
  onNotify,
}: SquadViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');
  const [inviteCopied, setInviteCopied] = useState(false);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [pinTargetGuest, setPinTargetGuest] = useState<Guest | null>(null);

  const activeCount = guests.filter((g) => g.status !== 'withdrawn').length;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateGuestName(name, guests);
    if (validationError) {
      setError(validationError);
      return;
    }

    const trimmedPin = pinInput.trim();
    if (trimmedPin.length > 0 && !/^\d{4}$/.test(trimmedPin)) {
      setError('Secret PIN must be exactly 4 digits (or leave blank).');
      return;
    }

    let pinHash: string | undefined;
    let pinSalt: string | undefined;
    if (trimmedPin.length === 4) {
      pinSalt = generatePinSalt();
      pinHash = await hashPin(trimmedPin, pinSalt);
    }

    const newGuest = createGuest(name);
    onAddGuest({
      ...newGuest,
      email: email.trim() || undefined,
      status: 'joined',
      wishlistItems: [],
      pinHash,
      pinSalt,
    });
    setName('');
    setEmail('');
    setPinInput('');
    setError('');
    setShowAddForm(false);
  };

  const handleCopyInvite = async () => {
    try {
      const baseUrl = window.location.origin + window.location.pathname;
      const inviteText = `You're invited to ${exchangeName || 'Secret Santa, Sorted'}! Join our circle here: ${baseUrl}`;
      await navigator.clipboard.writeText(inviteText);
      setInviteCopied(true);
      onNotify('success', 'Invitation copied', 'Share it with your squad to invite them');
      window.setTimeout(() => setInviteCopied(false), 2000);
    } catch {
      onNotify('error', 'Could not copy link', 'Please allow clipboard access and try again.');
    }
  };

  const handleCopyReveal = async (guest: Guest) => {
    const token = revealTokens[guest.id];
    if (!token) return;
    try {
      const baseUrl = window.location.origin + window.location.pathname;
      await navigator.clipboard.writeText(`${baseUrl}#reveal/${guest.id}/${token}`);
      setCopiedGuestId(guest.id);
      onNotify('success', 'Reveal link copied', `Private link ready for ${guest.name}`);
      window.setTimeout(() => setCopiedGuestId((prev) => (prev === guest.id ? null : prev)), 2000);
    } catch {
      onNotify('error', 'Could not copy link', 'Please allow clipboard access and try again.');
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#F5F0E6]/[0.09] pb-8">
        <div>
          <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-3">
            Your squad
          </p>
          <h1 className="font-display font-light text-[clamp(2.2rem,4vw,3.25rem)] leading-[1.06] text-[#F5F0E6]">
            The people around your table.
          </h1>
          <p className="text-[14px] text-[#F5F0E6]/58 font-light mt-2">
            {activeCount} active {activeCount === 1 ? 'participant' : 'participants'} in {exchangeName || 'this exchange'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleCopyInvite}
            className="btn-secondary py-2.5 px-5 text-[12px] tracking-[0.08em] uppercase"
          >
            {inviteCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#DFC07A]" />
                Copied invite
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                Copy invite link
              </>
            )}
          </button>
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="btn-primary py-2.5 px-5 text-[12px] tracking-[0.08em] uppercase"
          >
            <UserPlus className="w-3.5 h-3.5" strokeWidth={1.75} />
            Add participant
          </button>
        </div>
      </div>

      {/* Add Participant Inline Form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-[6px] bg-[#0C1018] border border-[#DFC07A]/25 p-6 sm:p-8 space-y-5 animate-slide-down"
        >
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-light text-[#F5F0E6]">
              Invite or add a participant
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setError('');
              }}
              className="text-[11px] tracking-[0.16em] uppercase text-[#F5F0E6]/48 hover:text-[#F5F0E6] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="participant-name" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                Full name *
              </label>
              <input
                id="participant-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="e.g. Aarav Mehta"
                className="input-field"
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="participant-email" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                Email (optional)
              </label>
              <input
                id="participant-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="participant-pin" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                Secret PIN (optional)
              </label>
              <input
                id="participant-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setError('');
                }}
                placeholder="4-digit lock"
                className="input-field font-mono tracking-[0.35em]"
              />
            </div>
          </div>

          {error && <p className="text-[12px] text-[#E5A0A7]">{error}</p>}

          <div className="flex justify-end">
            <button type="submit" className="btn-primary py-2.5 px-7 text-[12px] tracking-[0.1em] uppercase">
              Add to squad
            </button>
          </div>
        </form>
      )}

      {/* Participant List or Empty State */}
      {guests.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-[#F5F0E6]/[0.14] rounded-[6px] bg-[#0B0F17]/45">
          <p className="font-display italic text-3xl text-[#EFE0B6]/85 mb-3">
            Your table is waiting.
          </p>
          <p className="text-[14px] text-[#F5F0E6]/52 font-light max-w-[380px] mx-auto mb-7">
            Add at least two friends, family members, or colleagues to prepare your Secret Santa draw.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-primary py-3 px-7 text-[12px] tracking-[0.1em] uppercase"
          >
            <UserPlus className="w-3.5 h-3.5" strokeWidth={1.75} />
            Add your first participant
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#F5F0E6]/[0.08] border-y border-[#F5F0E6]/[0.08]">
          {guests.map((guest) => {
            const isWithdrawn = guest.status === 'withdrawn';
            const wishlistCount =
              (guest.wishlistItems?.length ?? 0) + (guest.wishlist.trim() ? 1 : 0);
            const hasWishlist = wishlistCount > 0;
            const hasToken = Boolean(revealTokens[guest.id]);

            return (
              <div
                key={guest.id}
                className={`py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-opacity ${
                  isWithdrawn ? 'opacity-50' : ''
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#143228] to-[#0C1018] border border-[#DFC07A]/28 flex items-center justify-center font-display text-[16px] text-[#EFE0B6] flex-shrink-0">
                    {guest.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className={`text-[16px] text-[#F5F0E6] truncate ${isWithdrawn ? 'line-through' : ''}`}>
                        {guest.name}
                      </p>
                      <span
                        className={`text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-full border ${
                          isWithdrawn
                            ? 'text-[#E5A0A7] border-[#9E2633]/40 bg-[#6E1B24]/20'
                            : guest.status === 'invited'
                            ? 'text-[#EFE0B6] border-[#DFC07A]/30 bg-[#DFC07A]/10'
                            : 'text-[#8FC4AD] border-[#2A624E]/50 bg-[#143228]/40'
                        }`}
                      >
                        {isWithdrawn ? 'Withdrawn' : guest.status === 'invited' ? 'Invited' : 'Joined'}
                      </span>
                      {guest.pinHash && !isWithdrawn && (
                        <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-full border text-[#DFC07A] border-[#DFC07A]/30 bg-[#DFC07A]/[0.08]">
                          <Lock className="w-2.5 h-2.5" strokeWidth={1.75} />
                          PIN locked
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[12px] text-[#F5F0E6]/48">
                      <span>
                        {hasWishlist
                          ? `Wishlist ready${guest.wishlistItems?.length ? ` (${guest.wishlistItems.length} ${guest.wishlistItems.length === 1 ? 'item' : 'items'})` : ''}`
                          : 'No wishlist yet'}
                      </span>
                      {guest.email && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <Mail className="w-3 h-3" strokeWidth={1.5} />
                          {guest.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pl-[60px] sm:pl-0">
                  {hasToken && !isWithdrawn && (
                    <button
                      onClick={() => handleCopyReveal(guest)}
                      className="btn-secondary py-1.5 px-3.5 text-[11px] tracking-[0.08em] uppercase"
                    >
                      {copiedGuestId === guest.id ? (
                        <>
                          <Check className="w-3 h-3 text-[#DFC07A]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" strokeWidth={1.5} />
                          Reveal link
                        </>
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => setPinTargetGuest(guest)}
                    className={`p-2 rounded-full border transition-colors cursor-pointer ${
                      guest.pinHash
                        ? 'border-[#DFC07A]/45 text-[#DFC07A] bg-[#DFC07A]/[0.08] hover:border-[#DFC07A]'
                        : 'border-[#F5F0E6]/[0.1] text-[#F5F0E6]/52 hover:text-[#EFE0B6] hover:border-[#DFC07A]/40'
                    }`}
                    title={guest.pinHash ? 'Manage 4-digit secret PIN' : 'Add 4-digit secret PIN'}
                    aria-label={
                      guest.pinHash
                        ? `Manage secret PIN for ${guest.name}`
                        : `Set secret PIN for ${guest.name}`
                    }
                  >
                    <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>

                  <button
                    onClick={() =>
                      onUpdateGuest(guest.id, {
                        status: isWithdrawn ? 'joined' : 'withdrawn',
                      })
                    }
                    className="p-2 rounded-full border border-[#F5F0E6]/[0.1] text-[#F5F0E6]/58 hover:text-[#EFE0B6] hover:border-[#DFC07A]/40 transition-colors cursor-pointer"
                    title={isWithdrawn ? 'Restore participant' : 'Mark as withdrawn'}
                    aria-label={isWithdrawn ? `Restore ${guest.name}` : `Withdraw ${guest.name}`}
                  >
                    {isWithdrawn ? (
                      <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <UserMinus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                  </button>

                  <button
                    onClick={() => onRemoveGuest(guest.id)}
                    className="p-2 rounded-full border border-[#F5F0E6]/[0.1] text-[#F5F0E6]/48 hover:text-[#E5A0A7] hover:border-[#9E2633]/50 transition-colors cursor-pointer"
                    title="Remove participant"
                    aria-label={`Remove ${guest.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Secret PIN Configuration Modal */}
      <PinLockModal
        isOpen={Boolean(pinTargetGuest)}
        mode="set"
        participantName={pinTargetGuest?.name}
        hasExistingPin={Boolean(pinTargetGuest?.pinHash)}
        onClose={() => setPinTargetGuest(null)}
        onSavePin={(pinHash, pinSalt) => {
          if (!pinTargetGuest) return;
          onUpdateGuest(pinTargetGuest.id, { pinHash, pinSalt });
          onNotify(
            'success',
            'Secret PIN saved',
            `${pinTargetGuest.name}'s reveal is now protected with a 4-digit PIN.`
          );
          setPinTargetGuest(null);
        }}
        onRemovePin={() => {
          if (!pinTargetGuest) return;
          onUpdateGuest(pinTargetGuest.id, { pinHash: undefined, pinSalt: undefined });
          onNotify(
            'success',
            'Secret PIN removed',
            `${pinTargetGuest.name}'s reveal can now be opened without a PIN.`
          );
          setPinTargetGuest(null);
        }}
      />
    </div>
  );
}
