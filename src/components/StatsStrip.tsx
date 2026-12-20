import { Gift, Calendar, Users, Target } from 'lucide-react';
import type { GameState } from '../types';
import { formatCurrency, getDaysRemaining, isDeadlinePassed } from '../utils/storage';

interface StatsStripProps {
  gameState: GameState;
}

export function StatsStrip({ gameState }: StatsStripProps) {
  const daysLeft = getDaysRemaining(gameState.deadline);
  const deadlinePassed = isDeadlinePassed(gameState.deadline);

  const stats = [
    {
      icon: Users,
      label: 'Squad Size',
      value: gameState.guests.length.toString(),
      suffix: gameState.guests.length === 1 ? ' guest' : ' guests',
      gradient: 'from-[var(--color-champagne)] to-[var(--color-champagne-dark)]',
    },
    {
      icon: Gift,
      label: 'Budget',
      value: formatCurrency(gameState.budget, gameState.currency),
      suffix: '',
      gradient: 'from-[var(--color-evergreen)] to-[var(--color-evergreen-light)]',
    },
    {
      icon: Calendar,
      label: 'Deadline',
      value: deadlinePassed ? 'Passed' : `${daysLeft}`,
      suffix: deadlinePassed ? '' : ' days',
      gradient: deadlinePassed
        ? 'from-[var(--color-crimson)] to-[var(--color-crimson-dark)]'
        : 'from-[var(--color-champagne)] to-[var(--color-champagne-dark)]',
    },
    {
      icon: Target,
      label: 'Rules',
      value: gameState.exclusions.length.toString(),
      suffix: gameState.exclusions.length === 1 ? ' rule' : ' rules',
      gradient: 'from-[var(--color-champagne)] to-[var(--color-evergreen-light)]',
    },
  ];

  return (
    <section className="py-8 px-4" aria-label="Game statistics">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="glass-card-hover p-5 rounded-2xl animate-slide-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.gradient}`}>
                    <Icon className="w-6 h-6 text-[var(--color-obsidian-bg)]" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white/50 uppercase tracking-wider">{stat.label}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono text-2xl font-medium tabular-nums text-white">{stat.value}</span>
                      {stat.suffix && <span className="text-sm text-white/50">{stat.suffix}</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        {(gameState.guests.length >= 2 || gameState.exclusions.length > 0 || gameState.matches.length > 0) && (
          <div className="mt-6 glass-card p-5 rounded-2xl animate-slide-up" style={{ animationDelay: '300ms' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-white/80">Workshop Progress</span>
              <span className="text-sm font-mono tabular-nums text-[var(--color-champagne)]">
                {gameState.matches.length > 0 ? '100%' : gameState.exclusions.length > 0 ? '66%' : gameState.guests.length >= 2 ? '33%' : '0%'}
              </span>
            </div>
            <div className="h-2 bg-[var(--color-obsidian-border)] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[var(--color-champagne)] to-[var(--color-champagne-dark)] rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${gameState.matches.length > 0 ? 100 : gameState.exclusions.length > 0 ? 66 : gameState.guests.length >= 2 ? 33 : 0}%`
                }}
              />
            </div>
            <div className="flex items-center justify-between mt-3 text-xs text-white/50">
              <span className={gameState.guests.length >= 2 ? 'text-[var(--color-evergreen-light)]' : ''}>✓ Squad Ready</span>
              <span className={gameState.exclusions.length >= 0 ? 'text-[var(--color-evergreen-light)]' : ''}>✓ Rules Set</span>
              <span className={gameState.matches.length > 0 ? 'text-[var(--color-evergreen-light)]' : ''}>✓ Matched</span>
              <span className={gameState.matches.length > 0 ? 'text-[var(--color-evergreen-light)]' : ''}>✓ Revealed</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}