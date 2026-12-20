export interface WishlistItem {
  id: string;
  name: string;
  description?: string;
  price?: number;
  url?: string;
  image?: string;
  size?: string;
  colour?: string;
  preferences?: string;
}

export type ParticipantStatus = 'joined' | 'invited' | 'withdrawn';

export interface Guest {
  id: string;
  name: string;
  wishlist: string;
  avatarColor: string;
  initials: string;
  status?: ParticipantStatus;
  wishlistItems?: WishlistItem[];
  preferences?: string;
  email?: string;
  pinHash?: string;
  pinSalt?: string;
}

export interface ExclusionRule {
  id: string;
  fromId: string;
  toId: string;
  type: 'one-way' | 'mutual';
}

export interface Match {
  giverId: string;
  receiverId: string;
}

export interface GameState {
  guests: Guest[];
  exclusions: ExclusionRule[];
  matches: Match[];
  budget: number;
  deadline: string;
  currency: 'INR' | 'USD';
  step: number;
  isRevealed: boolean;
  revealTokens: Record<string, string>;
  exchangeName?: string;
  specialRules?: string;
  matchMode?: 'balanced' | 'random';
  activeParticipantId?: string;
}

export type WorkspaceSection =
  | 'overview'
  | 'squad'
  | 'wishlist'
  | 'rules'
  | 'matching'
  | 'reveal';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export const CURRENCY_SYMBOLS: Record<'INR' | 'USD', string> = {
  INR: '₹',
  USD: '$',
};

export const CURRENCY_FORMATS: Record<'INR' | 'USD', Intl.NumberFormatOptions> = {
  INR: { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 },
  USD: { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 },
};
