import { useState, useEffect, useCallback } from 'react';
import type { GameState, Guest, ExclusionRule, WorkspaceSection } from './types';
import { createRevealToken, encryptRevealData, parseRevealLink } from './utils/crypto';
import { repairMatchesOnDropout } from './utils/matcher';
import { loadGameState, saveGameState, clearGameState, createDefaultState } from './utils/storage';
import { useRevealOnScroll } from './hooks/useRevealOnScroll';
import { useToast } from './hooks/useToast';
import { Snowfall } from './components/Snowfall';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { HolidayHighlightsSection } from './components/HolidayHighlightsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { GiftExperienceSection } from './components/GiftExperienceSection';
import { GiftInspirationSection } from './components/GiftInspirationSection';
import { SecretSection } from './components/SecretSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { RevealView } from './components/RevealView';
import { JoinExchangeModal } from './components/JoinExchangeModal';
import { PrivacyModal } from './components/PrivacyModal';
import { ToastContainer } from './components/Toast';
import { WorkspaceShell } from './components/workspace/WorkspaceShell';
import { OverviewView } from './components/workspace/OverviewView';
import { SquadView } from './components/workspace/SquadView';
import { WishlistView } from './components/workspace/WishlistView';
import { RulesView } from './components/workspace/RulesView';
import { MatchingView } from './components/workspace/MatchingView';
import { AtelierRevealView } from './components/workspace/AtelierRevealView';

function App() {
  const [gameState, setGameState] = useState<GameState>(() => loadGameState());
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('overview');
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [revealData, setRevealData] = useState<{ giverId: string; token: string } | null>(null);
  const { toasts, addToast, removeToast, success, error, warning, info } = useToast();

  useRevealOnScroll(`${isWorkspaceOpen}-${Boolean(revealData)}`);

  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#reveal/')) {
        const parsed = parseRevealLink(hash);
        if (parsed) {
          setRevealData(parsed);
        }
      } else {
        setRevealData(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleOpenWorkspace = useCallback((section: WorkspaceSection = 'overview') => {
    setActiveSection(section);
    setIsWorkspaceOpen(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleAddGuest = useCallback(
    (guest: Guest) => {
      setGameState((prev) => ({
        ...prev,
        guests: [...prev.guests, guest],
        activeParticipantId: prev.activeParticipantId || guest.id,
      }));
      success('Participant added', `${guest.name} joined your exchange`);
    },
    [success]
  );

  const rebuildRevealTokens = useCallback(
    async (
      matches: GameState['matches'],
      guests: Guest[],
      budget: number,
      currency: GameState['currency']
    ) => {
      const tokens: Record<string, string> = {};
      for (const match of matches) {
        const giver = guests.find((g) => g.id === match.giverId);
        const receiver = guests.find((g) => g.id === match.receiverId);
        if (!giver || !receiver) continue;
        const payload = createRevealToken(
          giver.name,
          receiver.name,
          receiver.wishlist,
          budget,
          currency,
          receiver.wishlistItems,
          receiver.preferences,
          giver.pinHash,
          giver.pinSalt
        );
        tokens[giver.id] = await encryptRevealData(payload);
      }
      return tokens;
    },
    []
  );

  const handleUpdateGuest = useCallback(
    (id: string, updates: Partial<Guest>) => {
      const existing = gameState.guests.find((g) => g.id === id);
      const statusChanged =
        existing && updates.status !== undefined && updates.status !== existing.status;

      // Late dropout repair without exposing assignments when withdrawing after a draw
      if (statusChanged && updates.status === 'withdrawn' && gameState.matches.length > 0) {
        const nextGuests = gameState.guests.map((g) => (g.id === id ? { ...g, ...updates } : g));
        const activeGuests = nextGuests.filter((g) => g.status !== 'withdrawn');
        try {
          const repaired = repairMatchesOnDropout(
            activeGuests,
            id,
            gameState.matches,
            gameState.exclusions
          );
          void rebuildRevealTokens(
            repaired.matches,
            nextGuests,
            gameState.budget,
            gameState.currency
          ).then((nextTokens) => {
            setGameState((prev) => ({
              ...prev,
              guests: nextGuests,
              matches: repaired.matches,
              revealTokens: nextTokens,
              activeParticipantId:
                prev.activeParticipantId === id ? activeGuests[0]?.id : prev.activeParticipantId,
            }));
          });
          success(
            'Late dropout repaired privately',
            repaired.strategy === 'splice'
              ? 'Only 1 assignment was updated. Everyone else kept their secret match.'
              : `${repaired.changedCount} assignments quietly updated with all rules honored.`
          );
          return;
        } catch {
          // Fall through to clearing matches if fewer than 2 guests or unsolvable
        }
      }

      const shouldClearMatches = Boolean(statusChanged && gameState.matches.length > 0);

      setGameState((prev) => {
        const nextGuests = prev.guests.map((g) => (g.id === id ? { ...g, ...updates } : g));
        const nextActive =
          updates.status === 'withdrawn' && prev.activeParticipantId === id
            ? nextGuests.find((g) => g.id !== id && g.status !== 'withdrawn')?.id
            : prev.activeParticipantId;

        return {
          ...prev,
          guests: nextGuests,
          activeParticipantId: nextActive,
          ...(shouldClearMatches
            ? { matches: [], revealTokens: {}, isRevealed: false }
            : {}),
        };
      });

      if (shouldClearMatches) {
        warning(
          'Matches cleared',
          'Participant status changed. Re-run matching to seal updated pairings.'
        );
      }
    },
    [
      gameState.guests,
      gameState.matches,
      gameState.exclusions,
      gameState.budget,
      gameState.currency,
      rebuildRevealTokens,
      success,
      warning,
    ]
  );

  const handleRemoveGuest = useCallback(
    (id: string) => {
      const guest = gameState.guests.find((g) => g.id === id);
      const hadMatches = gameState.matches.length > 0;
      const remaining = gameState.guests.filter((g) => g.id !== id);
      const activeRemaining = remaining.filter((g) => g.status !== 'withdrawn');
      const remainingExclusions = gameState.exclusions.filter(
        (e) => e.fromId !== id && e.toId !== id
      );

      // Attempt minimal-disruption late-dropout repair first!
      if (hadMatches && activeRemaining.length >= 2) {
        try {
          const repaired = repairMatchesOnDropout(
            activeRemaining,
            id,
            gameState.matches,
            remainingExclusions
          );
          void rebuildRevealTokens(
            repaired.matches,
            remaining,
            gameState.budget,
            gameState.currency
          ).then((nextTokens) => {
            setGameState((prev) => ({
              ...prev,
              guests: remaining,
              exclusions: remainingExclusions,
              matches: repaired.matches,
              revealTokens: nextTokens,
              activeParticipantId:
                prev.activeParticipantId === id
                  ? activeRemaining[0]?.id
                  : prev.activeParticipantId,
            }));
          });
          if (guest) {
            success(
              `${guest.name} removed — draw repaired`,
              repaired.strategy === 'splice'
                ? 'Only 1 assignment changed. All other pairings stayed sealed.'
                : `${repaired.changedCount} assignments quietly updated with all rules honored.`
            );
          }
          return;
        } catch {
          // Fall through to clearing matches if constraints prevent repair
        }
      }

      setGameState((prev) => {
        const nextActive =
          prev.activeParticipantId === id
            ? activeRemaining[0]?.id ?? remaining[0]?.id
            : prev.activeParticipantId;

        return {
          ...prev,
          guests: remaining,
          exclusions: remainingExclusions,
          activeParticipantId: nextActive,
          ...(hadMatches ? { matches: [], revealTokens: {}, isRevealed: false } : {}),
        };
      });
      if (guest) {
        if (hadMatches) {
          warning(
            'Participant removed & matches cleared',
            `${guest.name} left the circle. Re-run matching to generate fresh links.`
          );
        } else {
          info('Participant removed', `${guest.name} left the circle`);
        }
      }
    },
    [
      gameState.guests,
      gameState.matches,
      gameState.exclusions,
      gameState.budget,
      gameState.currency,
      rebuildRevealTokens,
      info,
      success,
      warning,
    ]
  );

  const handleAddExclusion = useCallback(
    (rule: Omit<ExclusionRule, 'id'>) => {
      setGameState((prev) => ({
        ...prev,
        exclusions: [...prev.exclusions, { ...rule, id: crypto.randomUUID() }],
      }));
      success('Rule added', 'Exclusion saved');
    },
    [success]
  );

  const handleRemoveExclusion = useCallback(
    (id: string) => {
      setGameState((prev) => ({
        ...prev,
        exclusions: prev.exclusions.filter((e) => e.id !== id),
      }));
      info('Rule removed', 'Exclusion deleted');
    },
    [info]
  );

  const handleClearExclusions = useCallback(() => {
    setGameState((prev) => ({ ...prev, exclusions: [] }));
    info('Rules cleared', 'All exclusion rules removed');
  }, [info]);

  const handleResetExchange = useCallback(() => {
    clearGameState();
    setGameState(createDefaultState());
    setActiveSection('overview');
    info('Exchange reset', 'All session data has been cleared');
  }, [info]);

  const handleUpdateState = useCallback((updates: Partial<GameState>) => {
    setGameState((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleNotify = useCallback(
    (type: 'success' | 'error' | 'warning', title: string, message?: string) => {
      if (type === 'success') success(title, message);
      else if (type === 'error') error(title, message);
      else warning(title, message);
    },
    [success, error, warning]
  );

  const handleRevealClose = useCallback(() => {
    setRevealData(null);
    window.history.replaceState({}, document.title, window.location.pathname);
  }, []);

  // Standalone encrypted reveal link view
  if (revealData) {
    return (
      <>
        <RevealView
          giverId={revealData.giverId}
          token={revealData.token}
          onClose={handleRevealClose}
          onToast={addToast}
        />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </>
    );
  }

  // Authenticated Christmas Atelier Workspace
  if (isWorkspaceOpen) {
    return (
      <>
        <WorkspaceShell
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          gameState={gameState}
          onSelectProfile={(id) => handleUpdateState({ activeParticipantId: id })}
          onExitWorkspace={() => setIsWorkspaceOpen(false)}
        >
          {activeSection === 'overview' && (
            <OverviewView
              gameState={gameState}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'squad' && (
            <SquadView
              guests={gameState.guests}
              exchangeName={gameState.exchangeName}
              revealTokens={gameState.revealTokens}
              onAddGuest={handleAddGuest}
              onUpdateGuest={handleUpdateGuest}
              onRemoveGuest={handleRemoveGuest}
              onNotify={handleNotify}
            />
          )}

          {activeSection === 'wishlist' && (
            <WishlistView
              guests={gameState.guests}
              budget={gameState.budget}
              currency={gameState.currency}
              activeParticipantId={gameState.activeParticipantId}
              onSelectParticipant={(id) => handleUpdateState({ activeParticipantId: id })}
              onUpdateGuest={handleUpdateGuest}
              onBudgetChange={(budget) => handleUpdateState({ budget })}
              onNotify={handleNotify}
            />
          )}

          {activeSection === 'rules' && (
            <RulesView
              gameState={gameState}
              onUpdateState={handleUpdateState}
              onAddExclusion={handleAddExclusion}
              onRemoveExclusion={handleRemoveExclusion}
              onClearExclusions={handleClearExclusions}
              onResetExchange={handleResetExchange}
              onNavigate={setActiveSection}
              onNotify={handleNotify}
            />
          )}

          {activeSection === 'matching' && (
            <MatchingView
              gameState={gameState}
              onUpdateState={handleUpdateState}
              onNavigate={setActiveSection}
              onNotify={handleNotify}
            />
          )}

          {activeSection === 'reveal' && (
            <AtelierRevealView
              gameState={gameState}
              onUpdateState={handleUpdateState}
              onUpdateGuest={handleUpdateGuest}
              onNavigate={setActiveSection}
              onNotify={handleNotify}
            />
          )}
        </WorkspaceShell>
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </>
    );
  }

  // Editorial Campaign Landing Page
  return (
    <div className="min-h-screen bg-[#070A0F] text-[#F5F0E6] relative">
      <div className="film-grain" aria-hidden="true" />
      <Snowfall count={34} />

      <Navbar
        onCreateExchange={() => handleOpenWorkspace('overview')}
        onJoinExchange={() => setIsJoinOpen(true)}
        guestCount={gameState.guests.length}
      />

      <main>
        <Hero
          onCreateExchange={() => handleOpenWorkspace('overview')}
          onJoinExchange={() => setIsJoinOpen(true)}
        />
        <MarqueeRibbon />
        <HolidayHighlightsSection onStartExchange={() => handleOpenWorkspace('overview')} />
        <ExperienceSection />
        <GiftExperienceSection />
        <GiftInspirationSection />
        <SecretSection />
        <TestimonialsSection />
        <FaqSection />
        <FinalCtaSection onStartExchange={() => handleOpenWorkspace('overview')} />
      </main>

      <Footer onOpenPrivacy={() => setIsPrivacyOpen(true)} />

      <JoinExchangeModal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        onReveal={(data) => setRevealData(data)}
      />

      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;
