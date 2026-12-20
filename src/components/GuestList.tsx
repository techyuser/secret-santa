import { Trash2, Edit2, Check, X, Heart, UserPlus, Mail, User, AlertCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { Guest } from '../types';
import { createGuest, validateGuestName, getInitials } from '../utils/storage';

interface GuestListProps {
  guests: Guest[];
  onAddGuest: (guest: Guest) => void;
  onUpdateGuest: (id: string, updates: Partial<Guest>) => void;
  onRemoveGuest: (id: string) => void;
  onValidationError?: (message: string) => void;
}

export function GuestList({
  guests,
  onAddGuest,
  onUpdateGuest,
  onRemoveGuest,
  onValidationError
}: GuestListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newWishlist, setNewWishlist] = useState('');
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editWishlist, setEditWishlist] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [editError, setEditError] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement | null>(null);

  // Focus input when opening add/edit mode
  useEffect(() => {
    if (isAdding) {
      setTimeout(() => nameInputRef.current?.focus(), 100);
    }
    if (editingId) {
      setTimeout(() => editInputRef.current?.focus(), 100);
    }
  }, [isAdding, editingId]);

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateGuestName(newName, guests);
    if (error) {
      setNameError(error);
      onValidationError?.(error);
      return;
    }
    if (newEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      setEmailError('Please enter a valid email address');
      onValidationError?.('Please enter a valid email address');
      return;
    }

    const guest = createGuest(newName, newWishlist);
    // Add email as a custom property if provided
    if (newEmail.trim()) {
      (guest as Guest & { email?: string }).email = newEmail.trim();
    }
    onAddGuest(guest);
    setNewName('');
    setNewEmail('');
    setNewWishlist('');
    setIsAdding(false);
    setNameError('');
    setEmailError('');
  };

  const handleStartEdit = (guest: Guest) => {
    setEditingId(guest.id);
    setEditName(guest.name);
    setEditEmail((guest as Guest & { email?: string }).email || '');
    setEditWishlist(guest.wishlist);
    setEditError('');
    setEmailError('');
  };

  const handleSaveEdit = (guest: Guest) => {
    const error = validateGuestName(editName, guests, guest.id);
    if (error) {
      setEditError(error);
      onValidationError?.(error);
      return;
    }
    if (editEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
      setEmailError('Please enter a valid email address');
      onValidationError?.('Please enter a valid email address');
      return;
    }

    const updates: Partial<Guest> = {
      name: editName.trim(),
      wishlist: editWishlist.trim(),
      initials: getInitials(editName.trim()),
    };
    if (editEmail.trim()) {
      (updates as Guest & { email?: string }).email = editEmail.trim();
    }
    onUpdateGuest(guest.id, updates);
    setEditingId(null);
    setEditError('');
    setEmailError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditError('');
    setEmailError('');
  };

  const handleRemove = (id: string) => {
    const guest = guests.find(g => g.id === id);
    if (guest && window.confirm(`Remove ${guest.name}? This cannot be undone.`)) {
      onRemoveGuest(id);
    }
  };

  const canGenerate = guests.length >= 2;

  return (
    <section id="squad" className="py-16 px-4" aria-labelledby="squad-heading">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 id="squad-heading" className="font-display text-3xl sm:text-4xl font-medium mb-1">
              Your Squad
            </h2>
            <p className="text-white/60">
              {guests.length} {guests.length === 1 ? 'guest' : 'guests'} added
              {!canGenerate && ' — need at least 2 to play'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {!isAdding && guests.length < 20 && (
              <button
                onClick={() => setIsAdding(true)}
                className="btn-primary group inline-flex items-center gap-2"
                aria-label="Add new guest"
              >
                <UserPlus className="w-5 h-5" aria-hidden="true" />
                <span>Add Guest</span>
              </button>
            )}
            {guests.length > 0 && (
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium tabular-nums ${
                canGenerate
                  ? 'bg-[var(--color-evergreen)]/20 text-[var(--color-evergreen-light)] border border-[var(--color-evergreen)]/30'
                  : 'bg-[var(--color-crimson)]/10 text-[var(--color-crimson-light)] border border-[var(--color-crimson)]/30'
              }`}>
              {canGenerate ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-evergreen-light)] animate-pulse" aria-hidden="true" />
                  Ready to match
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Need {2 - guests.length} more
                </>
              )}
            </span>
            )}
          </div>
        </div>

        {/* Add Guest Form - Glass Panel */}
        {isAdding && (
          <form onSubmit={handleAddGuest} className="glass-card p-6 sm:p-8 rounded-2xl mb-6 animate-slide-down border border-[var(--color-obsidian-border)]" style={{ animationDuration: '300ms' }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-medium text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[var(--color-champagne)]" aria-hidden="true" />
                Add New Guest
              </h3>
              <button
                type="button"
                onClick={() => { setIsAdding(false); setNameError(''); setEmailError(''); }}
                className="p-2 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] text-white/50 hover:text-white hover:border-[var(--color-champagne)]/50 transition-all duration-200"
                aria-label="Close form"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div className="lg:col-span-1">
                <label htmlFor="new-guest-name" className="block text-sm font-medium text-white/70 mb-2">
                  Name <span className="text-[var(--color-crimson-light)]" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                  <input
                    ref={nameInputRef}
                    id="new-guest-name"
                    type="text"
                    value={newName}
                    onChange={(e) => {
                      setNewName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    onBlur={() => {
                      const error = validateGuestName(newName, guests);
                      if (error) setNameError(error);
                    }}
                    placeholder="Alex Morgan"
                    className={`input-field pl-10 ${nameError ? 'border-[var(--color-crimson-light)]' : ''}`}
                    autoComplete="name"
                    maxLength={50}
                    aria-invalid={!!nameError}
                    aria-describedby={nameError ? 'name-error' : undefined}
                  />
                </div>
                {nameError && (
                  <p id="name-error" className="mt-1.5 text-sm text-[var(--color-crimson-light)] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    {nameError}
                  </p>
                )}
              </div>

              <div className="lg:col-span-1">
                <label htmlFor="new-guest-email" className="block text-sm font-medium text-white/70 mb-2">
                  Email / Handle (optional)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                  <input
                    id="new-guest-email"
                    type="text"
                    value={newEmail}
                    onChange={(e) => {
                      setNewEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    onBlur={() => {
                      if (newEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
                        setEmailError('Please enter a valid email address');
                      }
                    }}
                    placeholder="alex@example.com or @alex"
                    className={`input-field pl-10 ${emailError ? 'border-[var(--color-crimson-light)]' : ''}`}
                    autoComplete="email"
                    maxLength={100}
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? 'email-error' : undefined}
                  />
                </div>
                {emailError && (
                  <p id="email-error" className="mt-1.5 text-sm text-[var(--color-crimson-light)] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    {emailError}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label htmlFor="new-guest-wishlist" className="block text-sm font-medium text-white/70 mb-2">
                  Wishlist Hint (optional)
                </label>
                <div className="relative">
                  <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                  <input
                    id="new-guest-wishlist"
                    type="text"
                    value={newWishlist}
                    onChange={(e) => setNewWishlist(e.target.value)}
                    placeholder="Cozy socks, mystery novels, dark chocolate..."
                    className="input-field pl-10"
                    maxLength={200}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-obsidian-border)]">
              <button
                type="button"
                onClick={() => { setIsAdding(false); setNameError(''); setEmailError(''); }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={!newName.trim()}
              >
                Add Guest
              </button>
            </div>
          </form>
        )}

        {/* Guest List - Glass Panel */}
        <div className="glass-card rounded-2xl border border-[var(--color-obsidian-border)] overflow-hidden animate-fade-in">
          {guests.length === 0 ? (
            <div className="p-12 sm:p-16 text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-champagne)]/10 to-[var(--color-evergreen)]/10 flex items-center justify-center mx-auto mb-6">
                <Heart className="w-10 h-10 text-white/40" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl sm:text-2xl text-white/80 mb-3">No guests yet</h3>
              <p className="text-white/50 mb-8 max-w-sm mx-auto">Add your first Secret Santa participant to get started</p>
              <button
                onClick={() => setIsAdding(true)}
                className="btn-primary inline-flex items-center gap-2"
              >
                <UserPlus className="w-5 h-5" aria-hidden="true" />
                <span>Add First Guest</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-obsidian-border)]">
              {guests.map((guest, index) => (
                <GuestCard
                  key={guest.id}
                  guest={guest}
                  index={index}
                  isEditing={editingId === guest.id}
                  editName={editName}
                  editEmail={editEmail}
                  editWishlist={editWishlist}
                  editError={editError}
                  emailError={emailError}
                  onStartEdit={handleStartEdit}
                  onSaveEdit={() => handleSaveEdit(guest)}
                  onCancelEdit={handleCancelEdit}
                  onRemove={handleRemove}
                  onEditNameChange={setEditName}
                  onEditEmailChange={setEditEmail}
                  onEditWishlistChange={setEditWishlist}
                  editInputRef={editInputRef}
                />
              ))}
            </div>
          )}
        </div>

        {/* Min Guests Warning */}
        {guests.length > 0 && !canGenerate && (
          <div className="mt-6 p-4 rounded-xl bg-[var(--color-crimson)]/10 border border-[var(--color-crimson)]/30 flex items-center gap-3 animate-slide-up">
            <span className="w-9 h-9 rounded-full bg-[var(--color-crimson)]/20 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-[var(--color-crimson-light)]" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-[var(--color-crimson-light)]">Need at least 2 guests</p>
              <p className="text-white/60 text-sm">Add {2 - guests.length} more person{2 - guests.length === 1 ? '' : 's'} to enable matching</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface GuestCardProps {
  guest: Guest;
  index: number;
  isEditing: boolean;
  editName: string;
  editEmail: string;
  editWishlist: string;
  editError: string;
  emailError: string;
  onStartEdit: (guest: Guest) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onRemove: (id: string) => void;
  onEditNameChange: (name: string) => void;
  onEditEmailChange: (email: string) => void;
  onEditWishlistChange: (wishlist: string) => void;
  editInputRef: React.RefObject<HTMLInputElement | null>;
}

function GuestCard({
  guest,
  index,
  isEditing,
  editName,
  editEmail,
  editWishlist,
  editError,
  emailError,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onRemove,
  onEditNameChange,
  onEditEmailChange,
  onEditWishlistChange,
  editInputRef,
}: GuestCardProps) {
  const hasEmail = (guest as Guest & { email?: string }).email;

  return (
    <article
      className={`p-5 sm:p-6 animate-slide-up relative ${isEditing ? 'ring-2 ring-[var(--color-champagne)]/50 bg-[var(--color-champagne)]/5' : ''}`}
      style={{ animationDelay: `${Math.min(index * 40, 300)}ms` }}
      role="listitem"
    >
      {isEditing ? (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full">
          <div className="initial-avatar flex-shrink-0" style={{ background: guest.avatarColor }}>
            {guest.initials}
          </div>

          <div className="flex-1 min-w-0 space-y-3 w-full sm:w-auto">
            <div className="grid sm:grid-cols-2 gap-3 w-full">
              <div>
                <label htmlFor={`edit-name-${guest.id}`} className="sr-only">Guest name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                  <input
                    ref={editInputRef}
                    id={`edit-name-${guest.id}`}
                    type="text"
                    value={editName}
                    onChange={(e) => {
                      onEditNameChange(e.target.value);
                    }}
                    className={`input-field pl-10 ${editError ? 'border-[var(--color-crimson-light)]' : ''}`}
                    maxLength={50}
                    autoComplete="name"
                    aria-invalid={!!editError}
                  />
                </div>
                {editError && (
                  <p className="mt-1.5 text-sm text-[var(--color-crimson-light)] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    {editError}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`edit-email-${guest.id}`} className="sr-only">Email or handle</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                  <input
                    id={`edit-email-${guest.id}`}
                    type="text"
                    value={editEmail}
                    onChange={(e) => {
                      onEditEmailChange(e.target.value);
                      if (emailError) setTimeout(() => {}, 0);
                    }}
                    onBlur={() => {
                      if (editEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
                        // Validation handled on save
                      }
                    }}
                    placeholder="Email or @handle"
                    className={`input-field pl-10 ${emailError ? 'border-[var(--color-crimson-light)]' : ''}`}
                    maxLength={100}
                    autoComplete="email"
                    aria-invalid={!!emailError}
                  />
                </div>
                {emailError && (
                  <p className="mt-1.5 text-sm text-[var(--color-crimson-light)] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    {emailError}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor={`edit-wishlist-${guest.id}`} className="sr-only">Wishlist hint</label>
              <div className="relative">
                <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                <input
                  id={`edit-wishlist-${guest.id}`}
                  type="text"
                  value={editWishlist}
                  onChange={(e) => onEditWishlistChange(e.target.value)}
                  placeholder="Wishlist hint..."
                  className="input-field pl-10"
                  maxLength={200}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:ml-auto">
            <button
              onClick={onSaveEdit}
              className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5"
              disabled={!editName.trim()}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              onClick={onCancelEdit}
              className="btn-secondary px-4 py-2 text-sm flex items-center gap-1.5"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          {/* Number Badge */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[var(--color-champagne)]/10 to-[var(--color-evergreen)]/10 flex items-center justify-center flex-shrink-0">
            <span className="font-mono font-medium text-[var(--color-champagne)] text-sm sm:text-base">
              {index + 1}
            </span>
          </div>

          {/* Avatar */}
          <div className="initial-avatar flex-shrink-0" style={{ background: guest.avatarColor }}>
            {guest.initials}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 sm:min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="font-medium text-white truncate">{guest.name}</h3>
              {hasEmail && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs text-white/50 bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)]">
                  <Mail className="w-3 h-3" aria-hidden="true" />
                  <span className="truncate max-w-[150px]">{hasEmail}</span>
                </span>
              )}
            </div>
            {guest.wishlist && (
              <p className="text-sm text-white/50 truncate flex items-center gap-1.5 mt-2">
                <Heart className="w-3.5 h-3.5 text-[var(--color-crimson)]/60 flex-shrink-0" aria-hidden="true" />
                <span>{guest.wishlist}</span>
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:ml-auto">
            <button
              onClick={() => onStartEdit(guest)}
              className="p-2.5 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] text-white/60 hover:text-white hover:border-[var(--color-champagne)]/50 hover:bg-white/5 transition-all duration-200"
              aria-label={`Edit ${guest.name}`}
            >
              <Edit2 className="w-4.5 h-4.5" aria-hidden="true" />
            </button>
            <button
              onClick={() => onRemove(guest.id)}
              className="p-2.5 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] text-white/60 hover:text-[var(--color-crimson-light)] hover:border-[var(--color-crimson)]/50 hover:bg-[var(--color-crimson)]/10 transition-all duration-200"
              aria-label={`Remove ${guest.name}`}
            >
              <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}