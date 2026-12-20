import type { GameState, Guest } from '../types';

const STORAGE_KEY = 'secret-santa-game-state';
const STORAGE_VERSION = 1;

interface StoredState {
  version: number;
  state: GameState;
  savedAt: number;
}

const DEFAULT_STATE: GameState = {
  guests: [],
  exclusions: [],
  matches: [],
  budget: 1500,
  deadline: '2026-12-24',
  currency: 'INR',
  step: 1,
  isRevealed: false,
  revealTokens: {},
  exchangeName: 'Winter Circle 2026',
  specialRules: '',
  matchMode: 'balanced',
};

/**
 * Save game state to localStorage
 */
export function saveGameState(state: GameState): void {
  try {
    const stored: StoredState = {
      version: STORAGE_VERSION,
      state,
      savedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

/**
 * Load game state from localStorage
 */
export function loadGameState(): GameState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_STATE;

    const parsed: StoredState = JSON.parse(stored);

    // Version migration if needed
    if (parsed.version !== STORAGE_VERSION) {
      return migrateState(parsed.state);
    }

    return migrateState(parsed.state ?? {});
  } catch (error) {
    console.error('Failed to load game state:', error);
    return DEFAULT_STATE;
  }
}

/**
 * Return a fresh default game state
 */
export function createDefaultState(): GameState {
  return {
    ...DEFAULT_STATE,
    guests: [],
    exclusions: [],
    matches: [],
    revealTokens: {},
  };
}

/**
 * Clear game state from localStorage
 */
export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear game state:', error);
  }
}

/**
 * Migrate state from older versions
 */
function migrateState(oldState: Partial<GameState>): GameState {
  const migrated: GameState = { ...DEFAULT_STATE, ...oldState };

  // Ensure all required fields exist
  if (!migrated.currency || (migrated.currency !== 'INR' && migrated.currency !== 'USD')) {
    migrated.currency = 'INR';
  }
  if (!Number.isFinite(migrated.budget) || migrated.budget < 0) {
    migrated.budget = DEFAULT_STATE.budget;
  }
  if (!migrated.deadline) migrated.deadline = DEFAULT_STATE.deadline;
  if (!migrated.step) migrated.step = 1;
  if (!migrated.revealTokens || typeof migrated.revealTokens !== 'object') {
    migrated.revealTokens = {};
  }
  if (!Array.isArray(migrated.exclusions)) migrated.exclusions = [];
  if (!Array.isArray(migrated.matches)) migrated.matches = [];
  if (typeof migrated.isRevealed !== 'boolean') migrated.isRevealed = false;
  if (!migrated.matchMode) migrated.matchMode = 'balanced';

  // Ensure guests have required fields
  migrated.guests = (Array.isArray(migrated.guests) ? migrated.guests : []).map(guest => ({
    ...guest,
    id: guest.id || crypto.randomUUID(),
    name: guest.name || '',
    wishlist: guest.wishlist || '',
    avatarColor: guest.avatarColor || generateAvatarColor(guest.name),
    initials: guest.initials || getInitials(guest.name || '?'),
    status: guest.status || 'joined',
    wishlistItems: Array.isArray(guest.wishlistItems) ? guest.wishlistItems : [],
  }));

  return migrated;
}

/**
 * Generate a consistent avatar color from name
 */
export function generateAvatarColor(name?: string): string {
  const colors = [
    'linear-gradient(135deg, #F5C97A, #E8B860)',
    'linear-gradient(135deg, #0F3D2E, #1A5C3E)',
    'linear-gradient(135deg, #DC2626, #B91C1C)',
    'linear-gradient(135deg, #7C3AED, #6D28D9)',
    'linear-gradient(135deg, #0891B2, #0E7490)',
    'linear-gradient(135deg, #DB2777, #BE185D)',
    'linear-gradient(135deg, #EA580C, #DC2626)',
    'linear-gradient(135deg, #65A30D, #4D7C0F)',
  ];

  if (!name) return colors[0];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }

  return colors[Math.abs(hash) % colors.length];
}

/**
 * Get initials from name (max 2 characters)
 */
export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map(part => part[0].toUpperCase())
    .slice(0, 2)
    .join('');
}

/**
 * Create a new guest object
 */
export function createGuest(name: string, wishlist: string = ''): Guest {
  const trimmedName = name.trim();
  return {
    id: crypto.randomUUID(),
    name: trimmedName,
    wishlist: wishlist.trim(),
    avatarColor: generateAvatarColor(trimmedName),
    initials: getInitials(trimmedName),
  };
}

/**
 * Validate guest name (not empty, not duplicate)
 */
export function validateGuestName(name: string, existingGuests: Guest[], excludeId?: string): string | null {
  const trimmed = name.trim();

  if (!trimmed) {
    return 'Name cannot be empty';
  }

  if (trimmed.length > 50) {
    return 'Name must be 50 characters or less';
  }

  const duplicate = existingGuests.find(
    g => g.name.toLowerCase() === trimmed.toLowerCase() && g.id !== excludeId
  );

  if (duplicate) {
    return 'A guest with this name already exists';
  }

  return null;
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency: 'INR' | 'USD'): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return formatter.format(safeAmount);
}

/**
 * Parse a YYYY-MM-DD date string in local time safely
 */
function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? `${dateStr}T00:00:00` : dateStr;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Format deadline safely for editorial display
 */
export function formatDeadline(deadline: string): string {
  const parsed = parseLocalDate(deadline);
  if (!parsed) return 'Date not set';
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Get days remaining until deadline
 */
export function getDaysRemaining(deadline: string): number {
  const deadlineDate = parseLocalDate(deadline);
  if (!deadlineDate) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  deadlineDate.setHours(0, 0, 0, 0);

  const diffTime = deadlineDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if a URL is a safe http/https URL
 */
export function isSafeHttpUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Check if deadline has passed
 */
export function isDeadlinePassed(deadline: string): boolean {
  return getDaysRemaining(deadline) < 0;
}