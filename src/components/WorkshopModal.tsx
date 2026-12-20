import {
  Users,
  Shield,
  Gift,
  Eye,
  EyeOff,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Lock,
  Unlock,
  Copy,
  CheckCircle,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState, Match } from '../types';
import { generateMatches, validateExclusions } from '../utils/matcher';
import {
  encryptRevealData,
  createRevealToken,
  generateRevealLink,
} from '../utils/crypto';
import { formatCurrency } from '../utils/storage';

interface WorkshopModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  onUpdateState: (updates: Partial<GameState>) => void;
  onToast: (toast: { type: 'success' | 'error' | 'warning' | 'info'; title: string; message?: string }) => void;
}

const STEPS = [
  { num: 1, title: 'Review Squad', desc: 'Confirm guests & budget', icon: Users },
  { num: 2, title: 'Check Rules', desc: 'Validate exclusions', icon: Shield },
  { num: 3, title: 'Generate', desc: 'Create secret matches', icon: Gift },
  { num: 4, title: 'Reveal', desc: 'Private reveal links', icon: Eye },
];

export function WorkshopModal({
  isOpen,
  onClose,
  gameState,
  onUpdateState,
  onToast
}: WorkshopModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [matches, setMatches] = useState<Match[]>([]);
  const [revealTokens, setRevealTokens] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [showAllReveals, setShowAllReveals] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [validationWarning, setValidationWarning] = useState('');
  const [showCelebration, setShowCelebration] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const celebrationRef = useRef<HTMLDivElement>(null);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(1);
      setMatches([]);
      setRevealTokens({});
      setCopiedId(null);
      setRevealedId(null);
      setShowAllReveals(false);
      setGenerationError('');
      setValidationWarning('');
      setShowCelebration(false);
      setResetConfirmOpen(false);
    }
  }, [isOpen]);

  // Trigger celebration animation when matches are generated
  useEffect(() => {
    if (matches.length > 0 && currentStep === 3) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
    }
  }, [matches.length, currentStep]);

  // Validate exclusions on step 2
  useEffect(() => {
    if (currentStep === 2) {
      const warning = validateExclusions(gameState.guests, gameState.exclusions);
      setValidationWarning(warning || '');
    }
  }, [currentStep, gameState.guests, gameState.exclusions]);

  const handleNext = useCallback(async () => {
    if (currentStep === 1) {
      if (gameState.guests.length < 2) {
        onToast({ type: 'error', title: 'Need more guests', message: 'At least 2 guests required' });
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (validationWarning) {
        onToast({ type: 'warning', title: 'Check rules', message: validationWarning });
        return;
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      await generateMatchesHandler();
    } else if (currentStep === 4) {
      // Final step - could close or stay
    }
  }, [currentStep, gameState.guests.length, validationWarning, onToast]);

  const handleBack = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const generateMatchesHandler = async () => {
    setIsGenerating(true);
    setGenerationError('');

    try {
      const newMatches = generateMatches(gameState.guests, gameState.exclusions);
      setMatches(newMatches);

      // Generate reveal tokens for each match
      const tokens: Record<string, string> = {};
      const guestMap = new Map(gameState.guests.map(g => [g.id, g]));

      for (const match of newMatches) {
        const giver = guestMap.get(match.giverId)!;
        const receiver = guestMap.get(match.receiverId)!;
        const tokenData = createRevealToken(
          giver.name,
          receiver.name,
          receiver.wishlist,
          gameState.budget,
          gameState.currency
        );
        const encrypted = await encryptRevealData(tokenData);
        tokens[match.giverId] = encrypted;
      }

      setRevealTokens(tokens);
      setCurrentStep(4);

      onToast({
        type: 'success',
        title: 'Matches generated!',
        message: `${newMatches.length} secret pairings created`
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate matches';
      setGenerationError(message);
      onToast({ type: 'error', title: 'Generation failed', message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAndClose = () => {
    onUpdateState({
      matches,
      revealTokens,
      step: 4,
      isRevealed: true,
    });
    onToast({ type: 'success', title: 'Workshop complete', message: 'Secret Santa is ready!' });
    onClose();
  };

  const handleReset = () => {
    setResetConfirmOpen(true);
  };

  const handleConfirmReset = () => {
    onUpdateState({
      matches: [],
      revealTokens: {},
      step: 1,
      isRevealed: false,
    });
    setMatches([]);
    setRevealTokens({});
    setCurrentStep(1);
    setCopiedId(null);
    setRevealedId(null);
    setShowAllReveals(false);
    setShowCelebration(false);
    setResetConfirmOpen(false);
    onToast({ type: 'info', title: 'Workshop reset', message: 'Ready to start fresh' });
  };

  const copyRevealLink = async (giverId: string) => {
    const token = revealTokens[giverId];
    if (!token) return;

    const baseUrl = window.location.origin + window.location.pathname;
    const link = generateRevealLink(baseUrl, giverId, token);

    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(giverId);
      setTimeout(() => setCopiedId(null), 2000);
      onToast({ type: 'success', title: 'Link copied!', message: 'Share this privately with the giver' });
    } catch {
      onToast({ type: 'error', title: 'Copy failed', message: 'Please copy manually' });
    }
  };

  const copyAllLinks = async () => {
    let copied = 0;
    for (const match of matches) {
      await copyRevealLink(match.giverId);
      copied++;
      await new Promise(r => setTimeout(r, 100));
    }
    onToast({ type: 'success', title: 'All links copied!', message: `${copied} reveal links ready to share` });
  };

  if (!isOpen) return null;

  const guestMap = new Map(gameState.guests.map(g => [g.id, g]));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workshop-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={() => !resetConfirmOpen && onClose()}
        aria-hidden="true"
      />

      {/* Celebration Overlay */}
      {showCelebration && (
        <div
          ref={celebrationRef}
          className="absolute inset-0 pointer-events-none overflow-hidden"
          aria-hidden="true"
          style={{ zIndex: 40 }}
        >
          {/* Radial burst */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full bg-gradient-to-r from-[var(--color-champagne)]/30 to-[var(--color-evergreen)]/30 animate-celebration-burst" />
          {/* Floating particles */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full animate-celebration-particle"
              style={{
                background: i % 3 === 0
                  ? 'var(--color-champagne)'
                  : i % 3 === 1
                    ? 'var(--color-evergreen-light)'
                    : 'var(--color-crimson-light)',
                animationDelay: `${i * 50}ms`,
                ['--angle' as string]: `${(i * 30)}deg`,
                ['--distance' as string]: `${120 + (i % 4) * 40}px`,
              } as React.CSSProperties}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden glass-card rounded-3xl animate-scale-in flex flex-col" style={{ zIndex: 50 }}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--color-obsidian-border)] flex-shrink-0">
          <h2 id="workshop-title" className="font-display text-2xl font-medium">
            Secret Santa Workshop
          </h2>

          {/* Step Indicators */}
          <div className="flex items-center gap-1 hidden sm:flex">
            {STEPS.map((step, index) => (
              <div key={step.num} className="flex items-center gap-1">
                <button
                  onClick={() => index + 1 <= currentStep && setCurrentStep(index + 1)}
                  disabled={index + 1 > currentStep}
                  className={`step-indicator ${index + 1 === currentStep ? 'active' : index + 1 < currentStep ? 'completed' : 'pending'}`}
                  aria-current={index + 1 === currentStep ? 'step' : undefined}
                  aria-label={`Step ${step.num}: ${step.title}`}
                >
                  {index + 1 < currentStep ? <Check className="w-4 h-4" /> : step.num}
                </button>
                {index < STEPS.length - 1 && (
                  <div className={`w-12 h-0.5 rounded ${index + 1 < currentStep ? 'bg-[var(--color-champagne)]' : 'bg-[var(--color-obsidian-border)]'}`} />
                )}
              </div>
            ))}
          </div>

          <button
            onClick={() => !resetConfirmOpen && onClose()}
            className="p-2 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] text-white/60 hover:text-white hover:border-[var(--color-champagne)] transition-all"
            aria-label="Close workshop"
            disabled={resetConfirmOpen}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar (Mobile) */}
        <div className="sm:hidden px-6 pb-4 border-b border-[var(--color-obsidian-border)] flex-shrink-0">
          <div className="h-2 bg-[var(--color-obsidian-border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[var(--color-champagne)] to-[var(--color-champagne-dark)] transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-white/50 mt-1">
            {STEPS.map((step, index) => (
              <span key={step.num} className={index + 1 === currentStep ? 'text-[var(--color-champagne)] font-medium' : ''}>
                {step.num}
              </span>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pb-0">
          {/* Step 1: Review Squad */}
          {currentStep === 1 && (
            <StepPanel
              icon={<Users className="w-12 h-12 text-[var(--color-champagne)]" />}
              title="Review Your Squad"
              desc="Confirm guests, budget, and deadline before generating matches"
            >
              {/* Budget & Deadline */}
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <StatCard
                  icon={<Gift className="w-5 h-5 text-[var(--color-champagne)]" />}
                  iconBg="from-[var(--color-champagne)]/20 to-[var(--color-champagne-dark)]/20"
                  label="Budget"
                  value={formatCurrency(gameState.budget, gameState.currency)}
                  valueColor="text-[var(--color-champagne)]"
                />
                <StatCard
                  icon={<Sparkles className="w-5 h-5 text-[var(--color-evergreen-light)]" />}
                  iconBg="from-[var(--color-evergreen)]/20 to-[var(--color-evergreen-light)]/20"
                  label="Deadline"
                  value="Dec 24, 2026"
                  valueColor="text-white"
                />
              </div>

              {/* Guest List */}
              <div className="glass-card rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--color-obsidian-border)] flex items-center justify-between">
                  <h4 className="font-medium text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-[var(--color-champagne)]" />
                    Guests ({gameState.guests.length})
                  </h4>
                  {gameState.exclusions.length > 0 && (
                    <span className="badge badge-gold">{gameState.exclusions.length} rules</span>
                  )}
                </div>
                <ul className="divide-y divide-[var(--color-obsidian-border)]">
                  {gameState.guests.map((guest, index) => (
                    <li key={guest.id} className="px-5 py-4 flex items-center gap-4 animate-slide-up" style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}>
                      <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--color-champagne)]/10 to-[var(--color-evergreen)]/10 flex items-center justify-center font-mono text-sm text-[var(--color-champagne)]">
                        {index + 1}
                      </span>
                      <div className="initial-avatar" style={{ background: guest.avatarColor }}>
                        {guest.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate">{guest.name}</p>
                        {guest.wishlist && (
                          <p className="text-sm text-white/50 truncate flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[var(--color-champagne)]/60" aria-hidden="true" />
                            <span>{guest.wishlist}</span>
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {gameState.guests.length < 2 && (
                <EmptyState
                  icon={<AlertTriangle className="w-10 h-10 text-[var(--color-crimson-light)]" />}
                  title="Need at least 2 guests"
                  desc="Add more guests in the main view"
                  color="crimson"
                />
              )}
            </StepPanel>
          )}

          {/* Step 2: Check Rules */}
          {currentStep === 2 && (
            <StepPanel
              icon={<Shield className="w-12 h-12 text-[var(--color-evergreen-light)]" />}
              title="Check Exclusion Rules"
              desc="Validate that your rules allow a valid matching"
            >
              {/* Validation Status */}
              <ValidationStatus
                title={validationWarning ? 'Rules Conflict Detected' : 'All Rules Valid'}
                message={validationWarning || 'Your exclusions allow at least one valid derangement. Ready to generate matches.'}
                icon={validationWarning ? <AlertTriangle className="w-5 h-5 text-[var(--color-crimson-light)]" /> : <CheckCircle className="w-5 h-5 text-[var(--color-evergreen-light)]" />}
                iconBg={validationWarning ? 'bg-[var(--color-crimson)]/20' : 'bg-[var(--color-evergreen)]/20'}
                borderColor={validationWarning ? 'border-[var(--color-crimson)]/30 bg-[var(--color-crimson)]/10' : 'border-[var(--color-evergreen)]/30 bg-[var(--color-evergreen)]/10'}
              >
                {validationWarning && (
                  <p className="text-sm text-white/60 mt-2">Adjust your rules in the Logic Rules section to resolve this conflict.</p>
                )}
              </ValidationStatus>

              {/* Rules Summary */}
              {gameState.exclusions.length > 0 && (
                <div className="glass-card rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[var(--color-obsidian-border)]">
                    <h4 className="font-medium text-white flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[var(--color-champagne)]" />
                      Active Rules ({gameState.exclusions.length})
                    </h4>
                  </div>
                  <ul className="divide-y divide-[var(--color-obsidian-border)]">
                    {gameState.exclusions.map((rule, index) => {
                      const fromGuest = guestMap.get(rule.fromId);
                      const toGuest = guestMap.get(rule.toId);
                      return (
                        <li key={rule.id} className="px-5 py-4 flex items-center justify-between animate-slide-up" style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}>
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] flex items-center justify-center font-mono text-sm text-[var(--color-champagne)]">
                              {index + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <div className="initial-avatar w-8 h-8 text-xs" style={{ background: fromGuest?.avatarColor }}>
                                {fromGuest?.initials}
                              </div>
                              <span className="font-medium text-white">{fromGuest?.name}</span>
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${rule.type === 'mutual' ? 'bg-[var(--color-evergreen)]/30 text-[var(--color-evergreen-light)]' : 'bg-[var(--color-champagne)]/15 text-[var(--color-champagne)]'}`}>
                                {rule.type === 'mutual' ? '↔' : '→'}
                              </span>
                              <span className="font-medium text-white">{toGuest?.name}</span>
                              <div className="initial-avatar w-8 h-8 text-xs" style={{ background: toGuest?.avatarColor }}>
                                {toGuest?.initials}
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {gameState.exclusions.length === 0 && (
                <EmptyState
                  icon={<Shield className="w-12 h-12 text-white/30" />}
                  title="No exclusion rules"
                  desc="Everyone can draw anyone. This is perfectly fine!"
                  color="muted"
                />
              )}
            </StepPanel>
          )}

          {/* Step 3: Generate Matches */}
          {currentStep === 3 && (
            <StepPanel
              icon={<Gift className="w-12 h-12 text-[var(--color-champagne)] animate-pulse-slow" />}
              title="Generate Secret Matches"
              desc="Creating a valid derangement with your constraints..."
            >
              {generationError && (
                <ErrorState
                  title="Generation Failed"
                  message={generationError}
                  onRetry={generateMatchesHandler}
                />
              )}

              {!generationError && !matches.length && !isGenerating && (
                <ActionCard
                  icon={<Sparkles className="w-10 h-10 text-[var(--color-champagne)]" />}
                  iconBg="from-[var(--color-champagne)]/10 to-[var(--color-evergreen)]/10"
                  title="Ready to Generate"
                  desc="Click the button below to create secret pairings"
                  action={{
                    label: 'Generate Matches',
                    icon: <Sparkles className="w-5 h-5" />,
                    onClick: generateMatchesHandler,
                    primary: true,
                  }}
                />
              )}

              {isGenerating && (
                <LoadingState
                  title="Creating magic..."
                  desc="Finding the perfect derangement for your squad"
                />
              )}

              {matches.length > 0 && !isGenerating && (
                <MatchesPreview
                  matches={matches}
                  guestMap={guestMap}
                  onProceed={() => setCurrentStep(4)}
                />
              )}
            </StepPanel>
          )}

          {/* Step 4: Reveal Links */}
          {currentStep === 4 && (
            <StepPanel
              icon={<Eye className="w-12 h-12 text-[var(--color-evergreen-light)]" />}
              title="Private Reveal Links"
              desc="Each giver gets a unique encrypted link — the host never sees anyone's match"
            >
              {/* Security Notice */}
              <div className="p-4 rounded-xl bg-[var(--color-obsidian-card)]/50 border border-[var(--color-obsidian-border)] flex items-start gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-evergreen)]/20 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-5 h-5 text-[var(--color-evergreen-light)]" />
                </div>
                <div>
                  <p className="font-medium text-white mb-1">Host Privacy Guaranteed</p>
                  <p className="text-white/70 text-sm">
                    Reveal links are encrypted. You (the host) cannot decrypt them —
                    only the recipient with their private link can see their match.
                  </p>
                </div>
              </div>

              {/* Reveal Cards Grid */}
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                {matches.map((match, index) => {
                  const giver = guestMap.get(match.giverId)!;
                  const token = revealTokens[match.giverId];
                  const isRevealed = revealedId === match.giverId;
                  const isCopied = copiedId === match.giverId;

                  return (
                    <RevealCard
                      key={match.giverId}
                      index={index + 1}
                      giver={giver}
                      token={token}
                      isRevealed={isRevealed}
                      isCopied={isCopied}
                      onToggleReveal={() => setRevealedId(prev => prev === match.giverId ? null : match.giverId)}
                      onCopyLink={() => copyRevealLink(match.giverId)}
                    />
                  );
                })}
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-[var(--color-obsidian-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    onClick={() => setShowAllReveals(!showAllReveals)}
                    className="btn-secondary text-sm"
                  >
                    {showAllReveals ? (
                      <>
                        <EyeOff className="w-4 h-4 mr-2" />
                        Hide All
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 mr-2" />
                        Reveal All
                      </>
                    )}
                  </button>
                  {showAllReveals && matches.length > 0 && (
                    <button
                      onClick={copyAllLinks}
                      className="btn-primary text-sm"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy All Links
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={handleReset}
                    className="btn-danger flex-1 sm:flex-none"
                    disabled={resetConfirmOpen}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset Workshop
                  </button>
                  <button
                    onClick={handleSaveAndClose}
                    className="btn-primary flex-1 sm:flex-none"
                  >
                    Complete Setup
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </button>
                </div>
              </div>
            </StepPanel>
          )}
        </div>

        {/* Step Navigation (Bottom) */}
        <div className="pt-4 pb-6 border-t border-[var(--color-obsidian-border)] flex items-center justify-between flex-shrink-0">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </button>

          <div className="flex items-center gap-2 text-sm text-white/50">
            Step {currentStep} of {STEPS.length}
          </div>

          <button
            onClick={handleNext}
            disabled={currentStep === 3 && isGenerating}
            className="btn-primary"
          >
            {currentStep === STEPS.length ? 'Finish' : 'Next'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 animate-fade-in"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setResetConfirmOpen(false)} />
          <div className="relative w-full max-w-md glass-card rounded-2xl p-6 animate-scale-in">
            <div className="w-14 h-14 rounded-2xl bg-[var(--color-crimson)]/20 flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="w-7 h-7 text-[var(--color-crimson-light)]" />
            </div>
            <h3 id="reset-dialog-title" className="font-display text-xl font-medium text-center mb-2">Reset Workshop?</h3>
            <p className="text-white/60 text-center mb-6">This will clear all generated matches and reveal links. You'll need to generate new matches from scratch.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setResetConfirmOpen(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="btn-danger flex-1"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes celebration-burst {
          0% { width: 0; height: 0; opacity: 0.6; }
          100% { width: 600px; height: 600px; opacity: 0; }
        }
        @keyframes celebration-particle {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          100% { transform: translate(var(--distance), calc(var(--distance) * -0.5)) rotate(var(--angle)) scale(0); opacity: 0; }
        }
        .animate-celebration-burst { animation: celebration-burst 800ms ease-out forwards; }
        .animate-celebration-particle { animation: celebration-particle 800ms ease-out forwards; }
      `}</style>

    </div>
  );
}

/* --- Sub-components --- */

interface StepPanelProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  children: React.ReactNode;
}

function StepPanel({ icon, title, desc, children }: StepPanelProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--color-obsidian-card)]/50 border border-[var(--color-obsidian-border)] mb-4">
          {icon}
        </div>
        <h3 className="font-display text-2xl font-medium mb-2">{title}</h3>
        <p className="text-white/60">{desc}</p>
      </div>
      {children}
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string;
  valueColor: string;
}

function StatCard({ icon, iconBg, label, value, valueColor }: StatCardProps) {
  return (
    <div className="glass-card p-5 rounded-2xl">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${iconBg} flex items-center justify-center`}>
          {icon}
        </div>
        <div>
          <p className="text-xs text-white/50 uppercase tracking-wider">{label}</p>
          <p className={`font-mono text-2xl font-medium tabular-nums ${valueColor}`}>{value}</p>
        </div>
      </div>
    </div>
  );
}

interface ValidationStatusProps {
  title: string;
  message: string;
  icon: React.ReactNode;
  iconBg: string;
  borderColor: string;
  children?: React.ReactNode;
}

function ValidationStatus({ title, message, icon, iconBg, borderColor, children }: ValidationStatusProps) {
  return (
    <div className={`p-5 rounded-2xl border ${borderColor}`}>
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
          {icon}
        </div>
        <div>
          <p className="font-medium text-white">{title}</p>
          <p className="text-white/70 text-sm mt-1">{message}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  color: 'crimson' | 'muted';
}

function EmptyState({ icon, title, desc, color }: EmptyStateProps) {
  const styles = color === 'crimson'
    ? 'p-4 rounded-xl bg-[var(--color-crimson)]/10 border border-[var(--color-crimson)]/30 flex items-center gap-3 text-center'
    : 'glass-card p-8 rounded-2xl text-center';
  const iconStyles = color === 'crimson' ? 'flex-shrink-0' : 'mx-auto mb-4';

  return (
    <div className={styles}>
      <div className={iconStyles}>{icon}</div>
      <div>
        <h4 className="font-medium text-white mb-1">{title}</h4>
        <p className="text-white/60 text-sm">{desc}</p>
      </div>
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  onRetry: () => void;
}

function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <div className="p-4 rounded-xl bg-[var(--color-crimson)]/10 border border-[var(--color-crimson)]/30 flex items-start gap-3 animate-slide-down" role="alert">
      <div className="w-9 h-9 rounded-xl bg-[var(--color-crimson)]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <AlertTriangle className="w-5 h-5 text-[var(--color-crimson-light)]" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-[var(--color-crimson-light)]">{title}</p>
        <p className="text-white/70 text-sm mt-1">{message}</p>
        <button onClick={onRetry} className="btn-primary text-sm mt-3">
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </button>
      </div>
    </div>
  );
}

interface LoadingStateProps {
  title: string;
  desc: string;
}

function LoadingState({ title, desc }: LoadingStateProps) {
  return (
    <div className="glass-card p-8 rounded-2xl text-center">
      <div className="w-16 h-16 rounded-full border-4 border-[var(--color-obsidian-border)] border-t-[var(--color-champagne)] animate-spin mx-auto mb-4" />
      <h4 className="font-medium text-white mb-2">{title}</h4>
      <p className="text-white/60">{desc}</p>
    </div>
  );
}

interface ActionCardProps {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  desc: string;
  action: {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    primary: boolean;
  };
}

function ActionCard({ icon, iconBg, title, desc, action }: ActionCardProps) {
  return (
    <div className="glass-card p-8 rounded-2xl text-center">
      <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${iconBg} flex items-center justify-center mx-auto mb-4`}>
        {icon}
      </div>
      <h4 className="font-medium text-white mb-2">{title}</h4>
      <p className="text-white/60 mb-6">{desc}</p>
      <button
        onClick={action.onClick}
        className={action.primary ? 'btn-primary inline-flex items-center gap-2' : 'btn-secondary inline-flex items-center gap-2'}
      >
        {action.icon}
        {action.label}
      </button>
    </div>
  );
}

interface MatchesPreviewProps {
  matches: Match[];
  guestMap: Map<string, { id: string; name: string; avatarColor: string; initials: string; wishlist: string }>;
  onProceed: () => void;
}

function MatchesPreview({ matches, guestMap, onProceed }: MatchesPreviewProps) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-slide-up">
      <div className="px-5 py-4 border-b border-[var(--color-obsidian-border)] flex items-center justify-between bg-[var(--color-champagne)]/5">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-[var(--color-evergreen-light)]" />
          <h4 className="font-medium text-white">Matches Generated!</h4>
        </div>
        <span className="badge badge-gold">{matches.length} pairs</span>
      </div>
      <ul className="divide-y divide-[var(--color-obsidian-border)] max-h-96 overflow-y-auto">
        {matches.map((match, index) => {
          const giver = guestMap.get(match.giverId)!;
          const receiver = guestMap.get(match.receiverId)!;
          return (
            <li key={match.giverId} className="px-5 py-4 flex items-center justify-between animate-slide-up" style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}>
              <div className="flex items-center gap-4">
                <span className="w-8 h-8 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] flex items-center justify-center font-mono text-sm text-[var(--color-champagne)]">
                  {index + 1}
                </span>
                <div className="flex items-center gap-3">
                  <div className="initial-avatar" style={{ background: giver.avatarColor }}>
                    {giver.initials}
                  </div>
                  <div>
                    <p className="font-medium text-white">{giver.name}</p>
                    <p className="text-sm text-white/50">is Secret Santa for</p>
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-[var(--color-champagne)]/30 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-[var(--color-champagne)]" />
                  </div>
                  <div className="initial-avatar" style={{ background: receiver.avatarColor }}>
                    {receiver.initials}
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-white">{receiver.name}</p>
                    <p className="text-sm text-white/50">(hidden)</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="p-4 bg-[var(--color-obsidian-card)]/50">
        <button onClick={onProceed} className="btn-primary w-full">
          <ArrowRight className="w-4 h-4 mr-2" />
          Proceed to Reveal Links
        </button>
        <p className="text-sm text-white/60 text-center mt-3">
          Matches are locked. Proceed to generate private encrypted links.
        </p>
      </div>
    </div>
  );
}

interface RevealCardProps {
  index: number;
  giver: { id: string; name: string; avatarColor: string; initials: string; wishlist: string };
  token: string | undefined;
  isRevealed: boolean;
  isCopied: boolean;
  onToggleReveal: () => void;
  onCopyLink: () => void;
}

function RevealCard({ index, giver, token, isRevealed, isCopied, onToggleReveal, onCopyLink }: RevealCardProps) {
  return (
    <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-[var(--color-obsidian-card)] border border-[var(--color-obsidian-border)] flex items-center justify-center font-mono text-sm text-[var(--color-champagne)]">
            {index}
          </span>
          <div>
            <p className="font-medium text-white">{giver.name}</p>
            <p className="text-sm text-white/50">Secret Santa</p>
          </div>
        </div>
        <span className="badge badge-green">
          <Unlock className="w-3 h-3" />
          Encrypted
        </span>
      </div>

      {/* 3D Flip Card */}
      <div className="reveal-card h-40" style={{ perspective: '1000px' }}>
        <div className={`reveal-card-inner ${isRevealed ? 'flipped' : ''}`} style={{ height: '100%' }}>
          {/* Front - Locked */}
          <div className="reveal-card-front glass-card flex items-center justify-center p-6">
            <div className="text-center">
              <Lock className="w-12 h-12 text-white/30 mx-auto mb-3" />
              <p className="font-medium text-white">Tap to reveal</p>
              <p className="text-sm text-white/50 mt-1">Private for {giver.name} only</p>
            </div>
          </div>

          {/* Back - Revealed */}
          <div className="reveal-card-back glass-card flex flex-col items-center justify-center p-6">
            {token ? (
              <>
                <Unlock className="w-10 h-10 text-[var(--color-evergreen-light)] mb-3" />
                <p className="font-medium text-white text-center mb-1">Match revealed</p>
                <button
                  onClick={onCopyLink}
                  className="btn-secondary text-sm w-full max-w-xs"
                  disabled={isCopied}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Link
                    </>
                  )}
                </button>
              </>
            ) : (
              <p className="text-white/50 text-sm text-center">Generating link...</p>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={onToggleReveal}
        className="w-full mt-4 btn-secondary text-sm"
        aria-label={isRevealed ? `Hide ${giver.name}'s match` : `Reveal ${giver.name}'s match`}
      >
        {isRevealed ? (
          <>
            <EyeOff className="w-4 h-4 mr-2" />
            Hide Match
          </>
        ) : (
          <>
            <Eye className="w-4 h-4 mr-2" />
            Reveal Match
          </>
        )}
      </button>
    </div>
  );
}