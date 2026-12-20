import { UserMinus, Users, AlertTriangle, CheckCircle, XCircle, Info, Trash2, RefreshCw, Link2, User } from 'lucide-react';
import { useState, useMemo } from 'react';
import type { Guest, ExclusionRule } from '../types';
import { validateExclusions } from '../utils/matcher';

interface LogicRulesProps {
  guests: Guest[];
  exclusions: ExclusionRule[];
  onAddExclusion: (rule: Omit<ExclusionRule, 'id'>) => void;
  onRemoveExclusion: (id: string) => void;
  onClearExclusions: () => void;
  onValidationError?: (message: string) => void;
}

export function LogicRules({
  guests,
  exclusions,
  onAddExclusion,
  onRemoveExclusion,
  onClearExclusions,
  onValidationError
}: LogicRulesProps) {
  const [ruleType, setRuleType] = useState<'one-way' | 'mutual'>('one-way');
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [error, setError] = useState('');

  const validationWarning = useMemo(() => validateExclusions(guests, exclusions), [guests, exclusions]);

  const availableFrom = guests;
  const availableTo = guests.filter(g => g.id !== fromId);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fromId || !toId) {
      setError('Please select both guests');
      onValidationError?.('Please select both guests');
      return;
    }

    if (fromId === toId) {
      setError('A guest cannot be excluded from themselves');
      onValidationError?.('A guest cannot be excluded from themselves');
      return;
    }

    // Check for duplicate
    const isDuplicate = exclusions.some(
      r => r.fromId === fromId && r.toId === toId && r.type === ruleType
    );
    if (isDuplicate) {
      setError('This rule already exists');
      onValidationError?.('This rule already exists');
      return;
    }

    // For mutual, also check reverse
    if (ruleType === 'mutual') {
      const reverseExists = exclusions.some(
        r => r.fromId === toId && r.toId === fromId && r.type === 'mutual'
      );
      if (reverseExists) {
        setError('A mutual rule between these guests already exists');
        onValidationError?.('A mutual rule between these guests already exists');
        return;
      }
    }

    onAddExclusion({ fromId, toId, type: ruleType });
    setFromId('');
    setToId('');
  };

  const ruleCount = exclusions.length;
  const oneWayCount = exclusions.filter(r => r.type === 'one-way').length;
  const mutualCount = exclusions.filter(r => r.type === 'mutual').length;

  const canAddRules = guests.length >= 2;

  return (
    <section id="rules" className="py-16 px-4" aria-labelledby="rules-heading">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
          <div>
            <h2 id="rules-heading" className="font-display text-3xl sm:text-4xl font-medium mb-1">
              Logic Rules
            </h2>
            <p className="text-white/60">
              Define who can&apos;t draw whom. One-way: A can&apos;t draw B. Mutual: A &amp; B can&apos;t draw each other.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {ruleCount > 0 && (
              <button
                onClick={onClearExclusions}
                className="btn-secondary text-sm flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            )}
            {ruleCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium tabular-nums bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] text-white/70">
                <span className="flex items-center gap-1 text-[var(--color-champagne)]">
                  <span className="w-1.5 h-1.5 rounded-full" aria-hidden="true" />
                  {oneWayCount} one-way
                </span>
                <span className="w-px h-4 bg-[var(--color-obsidian-border)] mx-1" aria-hidden="true" />
                <span className="flex items-center gap-1 text-[var(--color-evergreen-light)]">
                  <span className="w-1.5 h-1.5 rounded-full" aria-hidden="true" />
                  {mutualCount} mutual
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Validation Warning - Impossible Match */}
        {validationWarning && (
          <div className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-[var(--color-crimson)]/10 to-[var(--color-crimson)]/5 border border-[var(--color-crimson)]/30 flex items-start gap-4 animate-slide-down" role="alert" style={{ animationDuration: '300ms' }}>
            <div className="w-10 h-10 rounded-xl bg-[var(--color-crimson)]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-[var(--color-crimson-light)]" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <p className="font-medium text-[var(--color-crimson-light)]">Impossible Match Detected</p>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--color-crimson)]/20 text-[var(--color-crimson-light)] border border-[var(--color-crimson)]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-crimson-light)] animate-pulse" aria-hidden="true" />
                  No valid combinations
                </span>
              </div>
              <p className="text-white/80 text-sm">{validationWarning}</p>
              <p className="text-white/50 text-sm mt-2">Adjust your rules below to allow a valid matching</p>
            </div>
            <button
              onClick={onClearExclusions}
              className="px-4 py-2 rounded-xl bg-[var(--color-crimson)]/20 border border-[var(--color-crimson)]/30 text-[var(--color-crimson-light)] font-medium text-sm hover:bg-[var(--color-crimson)]/30 transition-colors flex-shrink-0"
            >
              Clear All Rules
            </button>
          </div>
        )}

        {/* Add Rule Form - Glass Panel */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl mb-8 animate-fade-in border border-[var(--color-obsidian-border)]" style={{ animationDuration: '400ms' }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-medium text-white flex items-center gap-2">
              <UserMinus className="w-5 h-5 text-[var(--color-champagne)]" aria-hidden="true" />
              Add Exclusion Rule
            </h3>
            {canAddRules ? null : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--color-crimson)]/10 text-[var(--color-crimson-light)] border border-[var(--color-crimson)]/30">
                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                Need 2+ guests
              </span>
            )}
          </div>

          <form onSubmit={handleAddRule} className="space-y-5">
            {/* Rule Type */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-3">Rule Type</label>
              <div className="flex gap-3" role="radiogroup" aria-label="Exclusion rule type">
                <label className={`flex-1 flex items-center justify-center gap-2 px-5 py-4 rounded-xl border transition-all duration-200 cursor-pointer relative overflow-hidden ${
                  ruleType === 'one-way'
                    ? 'border-[var(--color-champagne)] bg-gradient-to-br from-[var(--color-champagne)]/10 to-transparent text-[var(--color-champagne)] shadow-[0_0_20px_rgba(245,201,122,0.15)]'
                    : 'border-[var(--color-obsidian-border)] text-white/60 hover:border-[var(--color-champagne)]/50 hover:text-white hover:bg-white/5'
                }`}>
                  <input
                    type="radio"
                    name="rule-type"
                    value="one-way"
                    checked={ruleType === 'one-way'}
                    onChange={() => setRuleType('one-way')}
                    className="sr-only"
                    aria-label="One-way exclusion"
                  />
                  <div className="flex items-center gap-2 relative z-10">
                    <span className="font-medium">One-Way</span>
                    <Link2 className="w-4 h-4 opacity-70" aria-hidden="true" />
                  </div>
                  {ruleType === 'one-way' && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-champagne)]/5 to-transparent pointer-events-none" aria-hidden="true" />
                  )}
                </label>
                <label className={`flex-1 flex items-center justify-center gap-2 px-5 py-4 rounded-xl border transition-all duration-200 cursor-pointer relative overflow-hidden ${
                  ruleType === 'mutual'
                    ? 'border-[var(--color-evergreen-light)] bg-gradient-to-br from-[var(--color-evergreen)]/20 to-transparent text-[var(--color-evergreen-light)] shadow-[0_0_20px_rgba(15,61,46,0.2)]'
                    : 'border-[var(--color-obsidian-border)] text-white/60 hover:border-[var(--color-evergreen)]/50 hover:text-white hover:bg-white/5'
                }`}>
                  <input
                    type="radio"
                    name="rule-type"
                    value="mutual"
                    checked={ruleType === 'mutual'}
                    onChange={() => setRuleType('mutual')}
                    className="sr-only"
                    aria-label="Mutual exclusion"
                  />
                  <div className="flex items-center gap-2 relative z-10">
                    <span className="font-medium">Mutual</span>
                    <Users className="w-4 h-4 opacity-70" aria-hidden="true" />
                  </div>
                  {ruleType === 'mutual' && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-evergreen)]/10 to-transparent pointer-events-none" aria-hidden="true" />
                  )}
                </label>
              </div>
              <p className="text-sm text-white/50 mt-3 text-center">
                {ruleType === 'one-way'
                  ? 'A cannot draw B (but B can draw A)'
                  : 'A and B cannot draw each other'}
              </p>
            </div>

            {/* Guest Selection */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="from-guest" className="block text-sm font-medium text-white/70 mb-2">
                  Cannot Draw <span className="text-[var(--color-crimson-light)]" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                  <select
                    id="from-guest"
                    value={fromId}
                    onChange={(e) => setFromId(e.target.value)}
                    className="input-field appearance-none bg-[var(--color-obsidian-card)] pl-10 pr-10"
                    aria-required="true"
                    disabled={!canAddRules}
                  >
                    <option value="">Select guest...</option>
                    {availableFrom.map(guest => (
                      <option key={guest.id} value={guest.id}>{guest.name}</option>
                    ))}
                  </select>
                  <UserMinus className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 pointer-events-none" aria-hidden="true" />
                </div>
                {!canAddRules && (
                  <p className="text-sm text-white/40 mt-1">Add at least 2 guests first</p>
                )}
              </div>

              <div>
                <label htmlFor="to-guest" className="block text-sm font-medium text-white/70 mb-2">
                  {ruleType === 'mutual' ? 'With (Mutual)' : 'From Drawing'} <span className="text-[var(--color-crimson-light)]" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 pointer-events-none" aria-hidden="true" />
                  <select
                    id="to-guest"
                    value={toId}
                    onChange={(e) => setToId(e.target.value)}
                    className="input-field appearance-none bg-[var(--color-obsidian-card)] pl-10 pr-10"
                    aria-required="true"
                    disabled={!fromId || availableTo.length === 0 || !canAddRules}
                  >
                    <option value="">Select guest...</option>
                    {availableTo.map(guest => (
                      <option key={guest.id} value={guest.id}>{guest.name}</option>
                    ))}
                  </select>
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 pointer-events-none" aria-hidden="true" />
                </div>
                {!fromId && canAddRules && (
                  <p className="text-sm text-white/40 mt-1">Select first guest above</p>
                )}
                {availableTo.length === 0 && fromId && (
                  <p className="text-sm text-white/40 mt-1">No other guests available</p>
                )}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[var(--color-crimson)]/10 border border-[var(--color-crimson)]/30 flex items-center gap-2 animate-slide-down" role="alert">
                <XCircle className="w-4 h-4 text-[var(--color-crimson-light)] flex-shrink-0" aria-hidden="true" />
                <p className="text-sm text-[var(--color-crimson-light)]">{error}</p>
              </div>
            )}

            <div className="flex items-center justify-end pt-2 border-t border-[var(--color-obsidian-border)]">
              <button
                type="submit"
                className="btn-primary"
                disabled={!fromId || !toId || !canAddRules}
              >
                Add Rule
              </button>
            </div>
          </form>
        </div>

        {/* Active Rules List - Glass Panel */}
        <div className="glass-card rounded-2xl border border-[var(--color-obsidian-border)] overflow-hidden animate-fade-in" style={{ animationDuration: '400ms', animationDelay: '100ms' }}>
          <div className="px-6 py-4 border-b border-[var(--color-obsidian-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="font-medium text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[var(--color-champagne)]" aria-hidden="true" />
              Active Rules ({ruleCount})
            </h3>
            {ruleCount > 0 && (
              <div className="flex items-center gap-3 text-sm text-white/50 flex-wrap">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-champagne)]" aria-hidden="true"></span>
                  {oneWayCount} one-way
                </span>
                <span className="w-px h-4 bg-[var(--color-obsidian-border)] sm:hidden" aria-hidden="true" />
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-evergreen-light)]" aria-hidden="true"></span>
                  {mutualCount} mutual
                </span>
              </div>
            )}
          </div>

          {ruleCount === 0 ? (
            <div className="p-12 text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-champagne)]/10 to-[var(--color-evergreen)]/10 flex items-center justify-center mx-auto mb-5">
                <UserMinus className="w-10 h-10 text-white/40" aria-hidden="true" />
              </div>
              <h4 className="font-medium text-white/80 mb-2">No rules yet</h4>
              <p className="text-white/50">Add exclusion rules above if needed</p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-obsidian-border)]" role="list" aria-label="Exclusion rules">
              {exclusions.map((rule, index) => {
                const fromGuest = guests.find(g => g.id === rule.fromId);
                const toGuest = guests.find(g => g.id === rule.toId);

                return (
                  <li key={rule.id} className="p-5 animate-slide-up relative" style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] flex items-center justify-center font-mono text-sm text-[var(--color-champagne)] flex-shrink-0">
                        {index + 1}
                      </span>

                      <div className="flex items-center gap-3 flex-1 min-w-0 flex-wrap">
                        {/* From Guest */}
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="initial-avatar w-9 h-9 sm:w-10 sm:h-10 text-xs flex-shrink-0" style={{ background: fromGuest?.avatarColor }}>
                            {fromGuest?.initials}
                          </div>
                          <span className="font-medium text-white truncate">{fromGuest?.name}</span>
                        </div>

                        {/* Arrow / Type Badge */}
                        <div className="flex items-center gap-2">
                          {rule.type === 'mutual' ? (
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-evergreen)]/20 border border-[var(--color-evergreen)]/30">
                              <span className="w-5 h-5 rounded-full border border-[var(--color-evergreen)]/50 flex items-center justify-center">
                                <Users className="w-2.5 h-2.5 text-[var(--color-evergreen-light)]" aria-hidden="true" />
                              </span>
                              <span className="text-xs font-medium text-[var(--color-evergreen-light)] uppercase tracking-wider">Mutual</span>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-champagne)]/10 border border-[var(--color-champagne)]/30">
                              <span className="w-5 h-5 rounded-full border border-[var(--color-champagne)]/50 flex items-center justify-center">
                                <UserMinus className="w-2.5 h-2.5 text-[var(--color-champagne)]" aria-hidden="true" />
                              </span>
                              <span className="text-xs font-medium text-[var(--color-champagne)] uppercase tracking-wider">Can&apos;t draw</span>
                            </div>
                          )}
                        </div>

                        {/* To Guest */}
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-medium text-white truncate">{toGuest?.name}</span>
                          <div className="initial-avatar w-9 h-9 sm:w-10 sm:h-10 text-xs flex-shrink-0" style={{ background: toGuest?.avatarColor }}>
                            {toGuest?.initials}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onRemoveExclusion(rule.id)}
                        className="p-2.5 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] text-white/50 hover:text-[var(--color-crimson-light)] hover:border-[var(--color-crimson)]/50 hover:bg-[var(--color-crimson)]/10 transition-all duration-200 flex-shrink-0"
                        aria-label={`Remove rule: ${fromGuest?.name} ${rule.type === 'mutual' ? '↔' : '→'} ${toGuest?.name}`}
                      >
                        <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Plain English label for screen readers */}
                    <div className="sr-only">
                      {rule.type === 'mutual'
                        ? `${fromGuest?.name} and ${toGuest?.name} cannot draw each other`
                        : `${fromGuest?.name} cannot draw ${toGuest?.name}`}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Help Text - Glass Panel */}
        <div className="mt-8 p-5 sm:p-6 rounded-2xl glass-card border border-[var(--color-obsidian-border)] animate-fade-in" style={{ animationDuration: '400ms', animationDelay: '200ms' }}>
          <h4 className="font-medium text-white mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-[var(--color-champagne)]" aria-hidden="true" />
            How Rules Work
          </h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--color-obsidian-card)]/50 border border-[var(--color-obsidian-border)]">
              <div className="w-6 h-6 rounded-full bg-[var(--color-evergreen)]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle className="w-3.5 h-3.5 text-[var(--color-evergreen-light)]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-white"><strong>One-way:</strong> &quot;Alice cannot draw Bob&quot;</p>
                <p className="text-white/60 text-xs mt-0.5">Alice won&apos;t get Bob, but Bob might get Alice</p>
              </div>
            </li>
            <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--color-obsidian-card)]/50 border border-[var(--color-obsidian-border)]">
              <div className="w-6 h-6 rounded-full bg-[var(--color-evergreen)]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle className="w-3.5 h-3.5 text-[var(--color-evergreen-light)]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-white"><strong>Mutual:</strong> &quot;Alice &amp; Bob cannot draw each other&quot;</p>
                <p className="text-white/60 text-xs mt-0.5">Neither gets the other — perfect for couples or family</p>
              </div>
            </li>
            <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--color-obsidian-card)]/50 border border-[var(--color-obsidian-border)]">
              <div className="w-6 h-6 rounded-full bg-[var(--color-champagne)]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[var(--color-champagne)]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-white"><strong>Real-time validation:</strong> Impossible combinations warned immediately</p>
                <p className="text-white/60 text-xs mt-0.5">The algorithm checks all constraints before you generate matches</p>
              </div>
            </li>
            <li className="flex items-start gap-3 p-3 rounded-xl bg-[var(--color-obsidian-card)]/50 border border-[var(--color-obsidian-border)]">
              <div className="w-6 h-6 rounded-full bg-[var(--color-champagne)]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Link2 className="w-3.5 h-3.5 text-[var(--color-champagne)]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-white"><strong>Group lockouts:</strong> Chain multiple rules for complex groups</p>
                <p className="text-white/60 text-xs mt-0.5">e.g., A↔B, B↔C, C↔A creates a 3-person exclusion circle</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}