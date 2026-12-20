import { useState } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import type { ExclusionRule, GameState, WorkspaceSection } from '../../types';
import { validateExclusions } from '../../utils/matcher';
import { formatCurrency, formatDeadline } from '../../utils/storage';

interface RulesViewProps {
  gameState: GameState;
  onUpdateState: (updates: Partial<GameState>) => void;
  onAddExclusion: (rule: Omit<ExclusionRule, 'id'>) => void;
  onRemoveExclusion: (id: string) => void;
  onClearExclusions: () => void;
  onResetExchange: () => void;
  onNavigate: (section: WorkspaceSection) => void;
  onNotify: (type: 'success' | 'warning' | 'error', title: string, message?: string) => void;
}

export function RulesView({
  gameState,
  onUpdateState,
  onAddExclusion,
  onRemoveExclusion,
  onClearExclusions,
  onResetExchange,
  onNavigate,
  onNotify,
}: RulesViewProps) {
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [ruleType, setRuleType] = useState<'mutual' | 'one-way'>('mutual');
  const [confirmReset, setConfirmReset] = useState(false);

  const activeGuests = gameState.guests.filter((g) => g.status !== 'withdrawn');
  const validationWarning =
    activeGuests.length >= 2 ? validateExclusions(activeGuests, gameState.exclusions) : null;

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromId || !toId) {
      onNotify('warning', 'Select both participants', 'Choose two people to create an exclusion');
      return;
    }
    if (fromId === toId) {
      onNotify('warning', 'Invalid pairing', 'Participants already cannot draw themselves');
      return;
    }
    const exists = gameState.exclusions.some(
      (r) =>
        (r.fromId === fromId && r.toId === toId) ||
        (r.type === 'mutual' && r.fromId === toId && r.toId === fromId)
    );
    if (exists) {
      onNotify('warning', 'Rule already exists', 'That exclusion is already listed');
      return;
    }

    onAddExclusion({ fromId, toId, type: ruleType });
    setFromId('');
    setToId('');
  };

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Header */}
      <div className="border-b border-[#F5F0E6]/[0.09] pb-8">
        <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#DFC07A] mb-3">
          Gift rules & budget
        </p>
        <h1 className="font-display font-light text-[clamp(2.2rem,4vw,3.25rem)] leading-[1.06] text-[#F5F0E6]">
          Shape the exchange quietly.
        </h1>
        <p className="text-[14px] text-[#F5F0E6]/58 font-light mt-2 max-w-[540px]">
          Set your gift budget, exchange deadline, and private pairing exclusions before generating matches.
        </p>
      </div>

      {/* Exchange Details Grid */}
      <section className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label htmlFor="exchange-name" className="block text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/52 mb-2.5">
              Exchange name
            </label>
            <input
              id="exchange-name"
              type="text"
              value={gameState.exchangeName || ''}
              onChange={(e) => onUpdateState({ exchangeName: e.target.value })}
              placeholder="Winter Circle 2026"
              className="input-field py-3"
            />
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="currency-select" className="block text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/52 mb-2.5">
                  Currency
                </label>
                <select
                  id="currency-select"
                  value={gameState.currency}
                  onChange={(e) =>
                    onUpdateState({ currency: e.target.value as 'INR' | 'USD' })
                  }
                  className="input-field py-3"
                >
                  <option value="INR">₹ INR</option>
                  <option value="USD">$ USD</option>
                </select>
              </div>
              <div className="col-span-2">
                <label htmlFor="budget-input" className="block text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/52 mb-2.5">
                  Budget per gift
                </label>
                <input
                  id="budget-input"
                  type="number"
                  value={gameState.budget}
                  onChange={(e) =>
                    onUpdateState({ budget: Math.max(0, parseInt(e.target.value, 10) || 0) })
                  }
                  min={gameState.currency === 'INR' ? 100 : 5}
                  step={gameState.currency === 'INR' ? 100 : 5}
                  className="input-field py-3 font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Interactive Budget Slider */}
            <div className="pt-1 space-y-2.5">
              <input
                type="range"
                aria-label="Adjust gift budget"
                min={gameState.currency === 'INR' ? 300 : 10}
                max={gameState.currency === 'INR' ? 10000 : 250}
                step={gameState.currency === 'INR' ? 100 : 5}
                value={Math.min(
                  gameState.budget,
                  gameState.currency === 'INR' ? 10000 : 250
                )}
                onChange={(e) =>
                  onUpdateState({ budget: parseInt(e.target.value, 10) || 0 })
                }
                className="w-full accent-[#DFC07A] cursor-pointer"
              />
              <div className="flex flex-wrap gap-2">
                {(gameState.currency === 'INR'
                  ? [500, 1000, 1500, 2000, 3000, 5000]
                  : [15, 25, 50, 75, 100, 150]
                ).map((preset) => {
                  const active = gameState.budget === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onUpdateState({ budget: preset })}
                      className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors border cursor-pointer ${
                        active
                          ? 'bg-[#DFC07A] text-[#070A0F] border-[#DFC07A] font-medium'
                          : 'border-[#F5F0E6]/[0.12] text-[#F5F0E6]/62 hover:border-[#DFC07A]/45 hover:text-[#EFE0B6]'
                      }`}
                    >
                      {formatCurrency(preset, gameState.currency)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="deadline-input" className="block text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/52 mb-2.5">
              Exchange deadline
            </label>
            <input
              id="deadline-input"
              type="date"
              value={gameState.deadline}
              onChange={(e) => onUpdateState({ deadline: e.target.value })}
              className="input-field py-3"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label htmlFor="special-rules" className="block text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/52 mb-2.5">
              Special rules & house notes
            </label>
            <textarea
              id="special-rules"
              rows={4}
              value={gameState.specialRules || ''}
              onChange={(e) => onUpdateState({ specialRules: e.target.value })}
              placeholder="e.g. Handmade gifts welcome. Wrap gifts anonymously with a short handwritten hint."
              className="input-field py-3 resize-none"
            />
          </div>

          <div>
            <span className="block text-[11px] tracking-[0.2em] uppercase text-[#F5F0E6]/52 mb-2.5">
              Matching configuration
            </span>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: 'balanced' as const,
                  title: 'Balanced circle',
                  desc: 'Honours all exclusions cleanly',
                },
                {
                  id: 'random' as const,
                  title: 'Pure surprise',
                  desc: 'Fresh randomised pairing order',
                },
              ].map((opt) => {
                const selected = (gameState.matchMode ?? 'balanced') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateState({ matchMode: opt.id })}
                    className={`p-4 rounded-[6px] text-left border transition-all cursor-pointer ${
                      selected
                        ? 'border-[#DFC07A]/45 bg-[#DFC07A]/[0.08]'
                        : 'border-[#F5F0E6]/[0.09] bg-[#0C1018]/60 hover:border-[#F5F0E6]/22'
                    }`}
                  >
                    <p className={`text-[13px] ${selected ? 'text-[#EFE0B6]' : 'text-[#F5F0E6]/85'}`}>
                      {opt.title}
                    </p>
                    <p className="text-[11px] text-[#F5F0E6]/48 mt-1">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Participant Exclusions */}
      <section className="border-t border-[#F5F0E6]/[0.09] pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-light text-[#F5F0E6]">
              Participant exclusions
            </h2>
            <p className="text-[13px] text-[#F5F0E6]/55 font-light mt-1">
              Prevent couples, siblings, or last year&apos;s pairing from drawing one another.
            </p>
          </div>
          {gameState.exclusions.length > 0 && (
            <button
              onClick={onClearExclusions}
              className="text-[11px] tracking-[0.16em] uppercase text-[#F5F0E6]/45 hover:text-[#E5A0A7] transition-colors cursor-pointer"
            >
              Clear all rules
            </button>
          )}
        </div>

        {/* Add Exclusion Form */}
        <form
          onSubmit={handleAddRule}
          className="rounded-[6px] bg-[#0C1018] border border-[#F5F0E6]/[0.09] p-5 sm:p-6 grid sm:grid-cols-12 gap-4 items-end"
        >
          <div className="sm:col-span-4">
            <label htmlFor="excl-from" className="block text-[10px] tracking-[0.2em] uppercase text-[#F5F0E6]/48 mb-2">
              Participant A
            </label>
            <select
              id="excl-from"
              value={fromId}
              onChange={(e) => {
                const nextFrom = e.target.value;
                setFromId(nextFrom);
                if (nextFrom && nextFrom === toId) setToId('');
              }}
              className="input-field py-2.5"
              disabled={activeGuests.length < 2}
            >
              <option value="">Select person</option>
              {activeGuests.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="excl-type" className="block text-[10px] tracking-[0.2em] uppercase text-[#F5F0E6]/48 mb-2">
              Rule type
            </label>
            <select
              id="excl-type"
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value as 'mutual' | 'one-way')}
              className="input-field py-2.5"
            >
              <option value="mutual">Cannot match each other</option>
              <option value="one-way">Cannot draw</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="excl-to" className="block text-[10px] tracking-[0.2em] uppercase text-[#F5F0E6]/48 mb-2">
              Participant B
            </label>
            <select
              id="excl-to"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="input-field py-2.5"
              disabled={activeGuests.length < 2}
            >
              <option value="">Select person</option>
              {activeGuests
                .filter((g) => g.id !== fromId)
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={activeGuests.length < 2}
              className="btn-secondary w-full py-2.5 px-4 text-[12px] tracking-[0.08em] uppercase disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </form>

        {/* Live Validation Feedback */}
        {activeGuests.length >= 2 && (
          <div
            className={`flex items-start gap-3 px-4 py-3 rounded-[6px] border text-[13px] ${
              validationWarning
                ? 'border-[#9E2633]/40 bg-[#6E1B24]/20 text-[#E5A0A7]'
                : 'border-[#2A624E]/45 bg-[#143228]/30 text-[#9AD0B8]'
            }`}
          >
            {validationWarning ? (
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            ) : (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            )}
            <span>
              {validationWarning ||
                'All pairing constraints are valid. Ready to generate a complete circle.'}
            </span>
          </div>
        )}

        {/* Active Rules List */}
        {gameState.exclusions.length > 0 && (
          <ul className="divide-y divide-[#F5F0E6]/[0.08] border-y border-[#F5F0E6]/[0.08]">
            {gameState.exclusions.map((rule) => {
              const from = gameState.guests.find((g) => g.id === rule.fromId);
              const to = gameState.guests.find((g) => g.id === rule.toId);
              return (
                <li
                  key={rule.id}
                  className="py-4 flex items-center justify-between gap-4 text-[14px]"
                >
                  <div className="flex flex-wrap items-center gap-2 text-[#F5F0E6]/85">
                    <span>{from?.name ?? 'Unknown'}</span>
                    <span className="text-[11px] tracking-[0.16em] uppercase text-[#DFC07A]/80 px-2 py-0.5 rounded-full border border-[#DFC07A]/20 bg-[#DFC07A]/[0.06]">
                      {rule.type === 'mutual' ? 'cannot pair with' : 'cannot draw'}
                    </span>
                    <span>{to?.name ?? 'Unknown'}</span>
                  </div>
                  <button
                    onClick={() => onRemoveExclusion(rule.id)}
                    aria-label="Remove exclusion rule"
                    className="p-2 text-[#F5F0E6]/45 hover:text-[#E5A0A7] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Pre-matching Summary */}
      <section className="rounded-[6px] border border-[#DFC07A]/25 bg-[#0C1018] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-[10px] tracking-[0.24em] uppercase text-[#DFC07A]">
            Summary before matching
          </p>
          <p className="font-display text-2xl sm:text-3xl font-light text-[#F5F0E6]">
            {activeGuests.length} guests · {formatCurrency(gameState.budget, gameState.currency)} ·{' '}
            {gameState.exclusions.length} {gameState.exclusions.length === 1 ? 'rule' : 'rules'}
          </p>
          <p className="text-[13px] text-[#F5F0E6]/50 font-light">
            Exchange date: {formatDeadline(gameState.deadline)}
          </p>
        </div>

        <button
          onClick={() => onNavigate('matching')}
          className="btn-primary py-3.5 px-7 text-[12px] tracking-[0.1em] uppercase flex-shrink-0"
        >
          <span>Continue to matching</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </section>

      {/* Reset Exchange Session */}
      <section className="border-t border-[#F5F0E6]/[0.08] pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[12px] tracking-[0.18em] uppercase text-[#F5F0E6]/52">
            Session data
          </p>
          <p className="text-[13px] text-[#F5F0E6]/45 font-light mt-1">
            Clear all participants, wishlists, rules, and sealed pairings stored in this browser.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="btn-secondary py-2 px-5 text-[11px] tracking-[0.1em] uppercase self-start sm:self-center flex-shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            Reset exchange
          </button>
        ) : (
          <div className="flex items-center gap-2.5 self-start sm:self-center flex-shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="btn-secondary py-2 px-4 text-[11px] tracking-[0.08em] uppercase"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetExchange();
              }}
              className="btn-danger py-2 px-5 text-[11px] tracking-[0.08em] uppercase"
            >
              Confirm reset
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
