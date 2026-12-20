import { useEffect, useState } from 'react';
import {
  Plus,
  ExternalLink,
  Trash2,
  X,
  Image as ImageIcon,
  AlertCircle,
  SlidersHorizontal,
} from 'lucide-react';
import type { Guest, WishlistItem } from '../../types';
import { CURRENCY_SYMBOLS } from '../../types';
import { formatCurrency, isSafeHttpUrl } from '../../utils/storage';

interface WishlistViewProps {
  guests: Guest[];
  budget: number;
  currency: 'INR' | 'USD';
  activeParticipantId?: string;
  onSelectParticipant: (id: string) => void;
  onUpdateGuest: (id: string, updates: Partial<Guest>) => void;
  onBudgetChange: (budget: number) => void;
  onNotify: (type: 'success' | 'error' | 'warning', title: string, message?: string) => void;
}

export function WishlistView({
  guests,
  budget,
  currency,
  activeParticipantId,
  onSelectParticipant,
  onUpdateGuest,
  onBudgetChange,
  onNotify,
}: WishlistViewProps) {
  const activeGuests = guests.filter((g) => g.status !== 'withdrawn');
  const currentGuest =
    activeGuests.find((g) => g.id === activeParticipantId) ?? activeGuests[0] ?? null;

  const [isAdding, setIsAdding] = useState(false);
  const [showBudgetAdjuster, setShowBudgetAdjuster] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [itemName, setItemName] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState('');
  const [size, setSize] = useState('');
  const [colour, setColour] = useState('');
  const [preferences, setPreferences] = useState('');

  useEffect(() => {
    if (!isAdding) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsAdding(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAdding]);

  const parsedPrice = priceInput.trim() === '' ? undefined : Number(priceInput);
  const hasInvalidPrice =
    parsedPrice !== undefined && (Number.isNaN(parsedPrice) || parsedPrice < 0);
  const isOverBudget =
    parsedPrice !== undefined && !hasInvalidPrice && budget > 0 && parsedPrice > budget;
  const overAmount = isOverBudget && parsedPrice !== undefined ? parsedPrice - budget : 0;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentGuest) return;
    if (!itemName.trim()) {
      onNotify('error', 'Gift name required', 'Add a short title for your gift wish');
      return;
    }
    if (hasInvalidPrice) {
      onNotify('error', 'Invalid price', 'Enter a valid positive amount.');
      return;
    }
    if (isOverBudget && parsedPrice !== undefined) {
      onNotify(
        'error',
        'Budget range exceeded',
        `${formatCurrency(parsedPrice, currency)} exceeds your ${formatCurrency(budget, currency)} gift budget.`
      );
      return;
    }

    const newItem: WishlistItem = {
      id: crypto.randomUUID(),
      name: itemName.trim(),
      price: parsedPrice,
      description: description.trim() || undefined,
      url: url.trim() || undefined,
      image: image.trim() || undefined,
      size: size.trim() || undefined,
      colour: colour.trim() || undefined,
      preferences: preferences.trim() || undefined,
    };

    const nextItems = [...(currentGuest.wishlistItems ?? []), newItem];
    onUpdateGuest(currentGuest.id, {
      wishlistItems: nextItems,
      wishlist: nextItems.map((i) => i.name).join(' · '),
    });

    onNotify('success', 'Wish saved', `${newItem.name} added to ${currentGuest.name}'s wishlist`);
    setItemName('');
    setPriceInput('');
    setDescription('');
    setUrl('');
    setImage('');
    setSize('');
    setColour('');
    setPreferences('');
    setIsAdding(false);
  };

  const handleRemoveItem = (itemId: string) => {
    if (!currentGuest) return;
    const nextItems = (currentGuest.wishlistItems ?? []).filter((i) => i.id !== itemId);
    onUpdateGuest(currentGuest.id, {
      wishlistItems: nextItems,
      wishlist: nextItems.map((i) => i.name).join(' · '),
    });
  };

  const presets =
    currency === 'INR'
      ? [500, 1000, 1500, 2000, 3000, 5000]
      : [15, 25, 50, 75, 100, 150];

  if (!currentGuest) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="border-b border-[#F5F0E6]/[0.09] pb-8">
          <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-3">
            Wishlist
          </p>
          <h1 className="font-display font-light text-[clamp(2.2rem,4vw,3.25rem)] leading-[1.06] text-[#F5F0E6]">
            A little inspiration goes a long way.
          </h1>
        </div>
        <div className="py-20 text-center border border-dashed border-[#F5F0E6]/[0.14] rounded-[6px] bg-[#0B0F17]/45">
          <p className="font-display italic text-3xl text-[#EFE0B6]/85 mb-3">
            Add a participant first.
          </p>
          <p className="text-[14px] text-[#F5F0E6]/52 font-light">
            Once someone joins your squad, they can curate their private gift wishes here.
          </p>
        </div>
      </div>
    );
  }

  const items = currentGuest.wishlistItems ?? [];
  const symbol = CURRENCY_SYMBOLS[currency];

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#F5F0E6]/[0.09] pb-8">
        <div>
          <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-3">
            Wishlist
          </p>
          <h1 className="font-display font-light text-[clamp(2.2rem,4vw,3.25rem)] leading-[1.06] text-[#F5F0E6]">
            A little inspiration goes a long way.
          </h1>
          <p className="text-[14px] text-[#F5F0E6]/58 font-light mt-2">
            Only your Secret Santa will see these notes when their reveal opens.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setShowBudgetAdjuster((v) => !v)}
            className="btn-secondary py-2.5 px-5 text-[12px] tracking-[0.08em] uppercase"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            Budget: {formatCurrency(budget, currency)}
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="btn-primary py-2.5 px-6 text-[12px] tracking-[0.1em] uppercase"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            Add gift wish
          </button>
        </div>
      </div>

      {/* Inline Quick Budget Adjuster */}
      {showBudgetAdjuster && (
        <div className="rounded-[6px] bg-[#0C1018] border border-[#DFC07A]/25 p-5 sm:p-6 space-y-4 animate-slide-down">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#DFC07A]">
                Adjust gift budget
              </p>
              <p className="text-[13px] text-[#F5F0E6]/58 font-light mt-0.5">
                Wishlist items priced above this limit will show a budget range exceeded warning.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#EFE0B6] font-mono text-sm">{symbol}</span>
              <input
                type="number"
                min={currency === 'INR' ? 100 : 5}
                step={currency === 'INR' ? 100 : 5}
                value={budget}
                onChange={(e) => onBudgetChange(Math.max(0, parseInt(e.target.value, 10) || 0))}
                aria-label="Gift budget amount"
                className="input-field w-32 py-2 text-right font-mono tabular-nums"
              />
            </div>
          </div>

          <input
            type="range"
            aria-label="Gift budget slider"
            min={currency === 'INR' ? 300 : 10}
            max={currency === 'INR' ? 10000 : 250}
            step={currency === 'INR' ? 100 : 5}
            value={Math.min(budget, currency === 'INR' ? 10000 : 250)}
            onChange={(e) => onBudgetChange(parseInt(e.target.value, 10) || 0)}
            className="w-full accent-[#DFC07A] cursor-pointer"
          />

          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onBudgetChange(preset)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors border cursor-pointer ${
                  budget === preset
                    ? 'bg-[#DFC07A] text-[#070A0F] border-[#DFC07A] font-medium'
                    : 'border-[#F5F0E6]/[0.12] text-[#F5F0E6]/62 hover:border-[#DFC07A]/45 hover:text-[#EFE0B6]'
                }`}
              >
                {formatCurrency(preset, currency)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Participant Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {activeGuests.map((guest) => {
            const selected = guest.id === currentGuest.id;
            return (
              <button
                key={guest.id}
                onClick={() => onSelectParticipant(guest.id)}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] transition-all cursor-pointer border ${
                  selected
                    ? 'bg-[#DFC07A] text-[#070A0F] border-[#DFC07A] font-medium'
                    : 'bg-transparent text-[#F5F0E6]/65 border-[#F5F0E6]/[0.12] hover:border-[#DFC07A]/40 hover:text-[#F5F0E6]'
                }`}
              >
                <span>{guest.name}</span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/42">
          {items.length} {items.length === 1 ? 'saved wish' : 'saved wishes'}
        </span>
      </div>

      {/* General Personal Preferences */}
      <div className="border-y border-[#F5F0E6]/[0.08] py-6 grid sm:grid-cols-12 gap-4 items-start">
        <label
          htmlFor="guest-general-prefs"
          className="sm:col-span-4 text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/52 sm:pt-3"
        >
          Personal preferences & allergies
        </label>
        <div className="sm:col-span-8">
          <textarea
            id="guest-general-prefs"
            rows={2}
            value={currentGuest.preferences || ''}
            onChange={(e) => onUpdateGuest(currentGuest.id, { preferences: e.target.value })}
            placeholder="Favourite scents, reading genres, sizing notes, or anything to avoid..."
            className="input-field py-2.5 resize-none"
          />
        </div>
      </div>

      {/* Add Item Editorial Modal */}
      {isAdding && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#04060A]/82 backdrop-blur-xl animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-wish-title"
          onClick={() => setIsAdding(false)}
        >
          <form
            onSubmit={handleAddItem}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[600px] max-h-[90vh] overflow-y-auto rounded-[8px] bg-[#0B0F17] border border-[#F5F0E6]/[0.12] p-7 sm:p-9 shadow-[0_32px_90px_rgba(0,0,0,0.75)] space-y-5 animate-scale-in"
          >
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              aria-label="Close modal"
              className="absolute top-5 right-5 p-2 text-[#F5F0E6]/45 hover:text-[#F5F0E6] cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <div>
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#DFC07A] mb-2">
                {currentGuest.name} · Budget {formatCurrency(budget, currency)}
              </p>
              <h2 id="add-wish-title" className="font-display text-3xl font-light text-[#F5F0E6]">
                Add to wishlist
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="wish-name" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                  Gift name *
                </label>
                <input
                  id="wish-name"
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Ceramic pour-over carafe"
                  className="input-field"
                  autoFocus
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="wish-price" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52">
                    Estimated price ({currency})
                  </label>
                  <span className="text-[11px] font-mono text-[#DFC07A]/80">
                    Max {formatCurrency(budget, currency)}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#F5F0E6]/50 font-mono text-sm">
                    {symbol}
                  </span>
                  <input
                    id="wish-price"
                    type="number"
                    min={0}
                    step="any"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder={currency === 'INR' ? '1200' : '35'}
                    className={`input-field pl-9 font-mono tabular-nums ${
                      isOverBudget || hasInvalidPrice
                        ? 'border-[#C84351] focus:border-[#C84351]'
                        : ''
                    }`}
                  />
                </div>

                {/* Live Budget Range Exceeded Error */}
                {isOverBudget && parsedPrice !== undefined && (
                  <div
                    role="alert"
                    className="mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-[6px] border border-[#9E2633]/55 bg-[#6E1B24]/25 px-3.5 py-2.5 text-[12px] text-[#E5A0A7]"
                  >
                    <span className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span>
                        <strong className="font-medium text-[#F5F0E6]">Budget range exceeded.</strong>{' '}
                        This item is {formatCurrency(overAmount, currency)} over your{' '}
                        {formatCurrency(budget, currency)} limit.
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onBudgetChange(Math.ceil(parsedPrice))}
                      className="self-start sm:self-center whitespace-nowrap text-[10px] tracking-[0.14em] uppercase text-[#EFE0B6] underline underline-offset-4 hover:text-[#DFC07A] cursor-pointer"
                    >
                      Raise budget to {formatCurrency(Math.ceil(parsedPrice), currency)}
                    </button>
                  </div>
                )}
                {hasInvalidPrice && (
                  <p role="alert" className="mt-2 text-[12px] text-[#E5A0A7]">
                    Please enter a valid positive amount.
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="wish-desc" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                  Description
                </label>
                <textarea
                  id="wish-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Why you'd love it or any helpful detail"
                  className="input-field resize-none"
                />
              </div>

              <div>
                <label htmlFor="wish-size" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                  Size
                </label>
                <input
                  id="wish-size"
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="e.g. M, 600ml, One size"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="wish-colour" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                  Colour
                </label>
                <input
                  id="wish-colour"
                  type="text"
                  value={colour}
                  onChange={(e) => setColour(e.target.value)}
                  placeholder="e.g. Forest green, Charcoal"
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="wish-url" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                  Product URL
                </label>
                <input
                  id="wish-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="wish-image" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                  Image URL (optional)
                </label>
                <input
                  id="wish-image"
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://.../product.jpg"
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="wish-pref" className="block text-[11px] tracking-[0.18em] uppercase text-[#F5F0E6]/52 mb-2">
                  Item preferences
                </label>
                <input
                  id="wish-pref"
                  type="text"
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  placeholder="e.g. Unscented, paperback edition, gift-wrapped"
                  className="input-field"
                />
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F5F0E6]/[0.08]">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="btn-secondary py-2.5 px-5 text-[12px] tracking-[0.08em] uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isOverBudget || hasInvalidPrice}
                className="btn-primary py-2.5 px-7 text-[12px] tracking-[0.1em] uppercase disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Save wish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Editorial Product Display Grid */}
      {items.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[#F5F0E6]/[0.14] rounded-[6px] bg-[#0B0F17]/40">
          <p className="font-display italic text-2xl sm:text-3xl text-[#EFE0B6]/85 mb-2">
            No wishes added for {currentGuest.name} yet.
          </p>
          <p className="text-[14px] text-[#F5F0E6]/50 font-light max-w-[380px] mx-auto mb-6">
            Add a few thoughtful hints within your {formatCurrency(budget, currency)} budget to inspire your Secret Santa.
          </p>
          <button
            onClick={() => setIsAdding(true)}
            className="btn-secondary py-2.5 px-6 text-[12px] tracking-[0.1em] uppercase"
          >
            Add first item
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          {items.map((item) => {
            const itemOver = item.price !== undefined && budget > 0 && item.price > budget;
            return (
              <article
                key={item.id}
                className="group border-t border-[#F5F0E6]/[0.12] pt-6 flex flex-col justify-between gap-5"
              >
                <div className="flex gap-5">
                  {item.image && isSafeHttpUrl(item.image) && !brokenImages[item.id] ? (
                    <div className="w-24 h-28 rounded-[4px] overflow-hidden bg-[#0C1018] border border-[#F5F0E6]/[0.08] flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="w-24 h-28 rounded-[4px] bg-[#0C1018] border border-[#F5F0E6]/[0.08] flex items-center justify-center text-[#DFC07A]/35 flex-shrink-0">
                      <ImageIcon className="w-6 h-6" strokeWidth={1.25} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-2xl font-light text-[#F5F0E6] leading-snug">
                        {item.name}
                      </h3>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1.5 text-[#F5F0E6]/35 hover:text-[#E5A0A7] transition-colors cursor-pointer flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>

                    {item.price !== undefined && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[12px] font-mono tabular-nums ${
                            itemOver ? 'text-[#E5A0A7]' : 'text-[#DFC07A]'
                          }`}
                        >
                          {formatCurrency(item.price, currency)}
                        </span>
                        {itemOver && (
                          <span className="text-[10px] tracking-[0.12em] uppercase text-[#E5A0A7] border border-[#9E2633]/40 bg-[#6E1B24]/25 px-2 py-0.5 rounded-full">
                            Budget range exceeded
                          </span>
                        )}
                      </div>
                    )}

                    {item.description && (
                      <p className="text-[13px] text-[#F5F0E6]/62 font-light leading-[1.6] mt-1.5">
                        {item.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-[11px] tracking-[0.12em] uppercase text-[#F5F0E6]/48">
                      {item.colour && <span>Colour: <span className="text-[#EFE0B6]/80">{item.colour}</span></span>}
                      {item.size && <span>Size: <span className="text-[#EFE0B6]/80">{item.size}</span></span>}
                    </div>

                    {item.preferences && (
                      <p className="text-[12px] text-[#DFC07A]/78 font-light mt-2">
                        Note: {item.preferences}
                      </p>
                    )}
                  </div>
                </div>

                {item.url && isSafeHttpUrl(item.url) && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#DFC07A] hover:text-[#EFE0B6] transition-colors w-fit"
                  >
                    <span>View product</span>
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
