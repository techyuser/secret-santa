import type { Guest, ExclusionRule, Match } from '../types';

function shuffleIndices(items: number[]): number[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    let j: number;
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const rand = new Uint32Array(1);
      crypto.getRandomValues(rand);
      j = rand[0] % (i + 1);
    } else {
      j = Math.floor(Math.random() * (i + 1));
    }
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Derangement algorithm with exclusion constraints using backtracking
 * Returns a valid Secret Santa matching or throws if impossible
 */
export function generateMatches(
  guests: Guest[],
  exclusions: ExclusionRule[],
  mode: 'balanced' | 'random' = 'balanced'
): Match[] {
  const n = guests.length;
  if (n < 2) {
    throw new Error('Need at least 2 guests for Secret Santa');
  }

  // Build exclusion map for quick lookup
  const exclusionMap = new Map<string, Set<string>>();
  for (const rule of exclusions) {
    if (!exclusionMap.has(rule.fromId)) {
      exclusionMap.set(rule.fromId, new Set());
    }
    exclusionMap.get(rule.fromId)!.add(rule.toId);

    if (rule.type === 'mutual') {
      if (!exclusionMap.has(rule.toId)) {
        exclusionMap.set(rule.toId, new Set());
      }
      exclusionMap.get(rule.toId)!.add(rule.fromId);
    }
  }

  // Check for impossible constraints before attempting
  for (const guest of guests) {
    const excluded = exclusionMap.get(guest.id) || new Set();
    const availableReceivers = guests.filter(g => g.id !== guest.id && !excluded.has(g.id));
    if (availableReceivers.length === 0) {
      throw new Error(`No valid matches for ${guest.name} - all others are excluded`);
    }
  }

  // Build adjacency matrix of valid assignments
  const validTargets: number[][] = [];
  for (let i = 0; i < n; i++) {
    const excluded = exclusionMap.get(guests[i].id) || new Set();
    const targets = guests
      .map((_, j) => j)
      .filter(j => j !== i && !excluded.has(guests[j].id));
    validTargets.push(targets);
  }

  // Quick check: if any guest has no valid targets, impossible
  if (validTargets.some(t => t.length === 0)) {
    throw new Error('Impossible match constraints detected');
  }

  // Backtracking search for derangement
  const assignment = new Array<number>(n).fill(-1);
  const used = new Array<boolean>(n).fill(false);

  // Order guests by fewest valid targets first in balanced mode (most constrained first),
  // or randomize the traversal order in pure surprise mode.
  const baseOrder = [...Array(n).keys()];
  const order =
    mode === 'random'
      ? shuffleIndices(baseOrder)
      : shuffleIndices(baseOrder).sort((a, b) => validTargets[a].length - validTargets[b].length);

  function backtrack(idx: number): boolean {
    if (idx === n) return true;

    const guestIdx = order[idx];
    const shuffled = shuffleIndices(validTargets[guestIdx]);

    for (const targetIdx of shuffled) {
      if (!used[targetIdx]) {
        assignment[guestIdx] = targetIdx;
        used[targetIdx] = true;

        if (backtrack(idx + 1)) return true;

        used[targetIdx] = false;
        assignment[guestIdx] = -1;
      }
    }
    return false;
  }

  if (!backtrack(0)) {
    throw new Error('No valid derangement found with current constraints');
  }

  // Verify it's a valid derangement (no self-assignment)
  for (let i = 0; i < n; i++) {
    if (assignment[i] === i) {
      throw new Error('Algorithm produced self-assignment (bug)');
    }
  }

  // Verify all exclusions respected
  for (let i = 0; i < n; i++) {
    const excluded = exclusionMap.get(guests[i].id) || new Set();
    if (excluded.has(guests[assignment[i]].id)) {
      throw new Error('Algorithm violated exclusion constraint (bug)');
    }
  }

  return assignment.map((receiverIdx, giverIdx) => ({
    giverId: guests[giverIdx].id,
    receiverId: guests[receiverIdx].id,
  }));
}

/**
 * Check if current exclusions make matching impossible
 * Returns warning message if problematic, null if OK
 */
export function validateExclusions(
  guests: Guest[],
  exclusions: ExclusionRule[]
): string | null {
  if (guests.length < 2) {
    return 'Need at least 2 guests';
  }

  const exclusionMap = new Map<string, Set<string>>();
  for (const rule of exclusions) {
    if (!exclusionMap.has(rule.fromId)) {
      exclusionMap.set(rule.fromId, new Set());
    }
    exclusionMap.get(rule.fromId)!.add(rule.toId);
    if (rule.type === 'mutual') {
      if (!exclusionMap.has(rule.toId)) {
        exclusionMap.set(rule.toId, new Set());
      }
      exclusionMap.get(rule.toId)!.add(rule.fromId);
    }
  }

  // Check each guest has at least one valid target
  for (const guest of guests) {
    const excluded = exclusionMap.get(guest.id) || new Set();
    const availableCount = guests.filter(g => g.id !== guest.id && !excluded.has(g.id)).length;
    if (availableCount === 0) {
      return `${guest.name} cannot draw anyone - all other guests are excluded`;
    }
    if (availableCount === 1 && guests.length > 2) {
      return `${guest.name} has only 1 possible match - matching may be impossible`;
    }
  }

  // Check for mutual exclusion cycles that block matching
  // If A excludes B and B excludes A (mutual), and there are only 2 guests, impossible
  if (guests.length === 2) {
    const g0 = guests[0].id;
    const g1 = guests[1].id;
    const e0 = exclusionMap.get(g0) || new Set();
    const e1 = exclusionMap.get(g1) || new Set();
    if (e0.has(g1) && e1.has(g0)) {
      return 'Mutual exclusion between the only two guests makes matching impossible';
    }
  }

  return null;
}

/**
 * Repair an existing Secret Santa matching after a late dropout while keeping
 * as many existing assignments unchanged as possible.
 *
 * Strategy:
 * 1. Direct splice: if A -> dropout -> C and A -> C is valid, reassign only A -> C.
 * 2. Fallback: generate a fresh valid derangement for the remaining active guests.
 */
export function repairMatchesOnDropout(
  activeGuests: Guest[],
  droppedGuestId: string,
  currentMatches: Match[],
  exclusions: ExclusionRule[]
): { matches: Match[]; changedCount: number; strategy: 'splice' | 'repaired' } {
  if (activeGuests.length < 2) {
    throw new Error('At least 2 active participants are required to repair the draw.');
  }

  const exclusionMap = new Map<string, Set<string>>();
  for (const rule of exclusions) {
    if (!exclusionMap.has(rule.fromId)) exclusionMap.set(rule.fromId, new Set());
    exclusionMap.get(rule.fromId)!.add(rule.toId);
    if (rule.type === 'mutual') {
      if (!exclusionMap.has(rule.toId)) exclusionMap.set(rule.toId, new Set());
      exclusionMap.get(rule.toId)!.add(rule.fromId);
    }
  }

  const currentMap = new Map<string, string>();
  for (const m of currentMatches) {
    currentMap.set(m.giverId, m.receiverId);
  }

  const activeIds = new Set(activeGuests.map((g) => g.id));
  const giverToDropout = currentMatches.find((m) => m.receiverId === droppedGuestId)?.giverId;
  const dropoutRecipient = currentMap.get(droppedGuestId);

  // Strategy 1: Direct splice (only 1 person reassigned!)
  if (
    giverToDropout &&
    dropoutRecipient &&
    activeIds.has(giverToDropout) &&
    activeIds.has(dropoutRecipient) &&
    giverToDropout !== dropoutRecipient &&
    !(exclusionMap.get(giverToDropout)?.has(dropoutRecipient) ?? false)
  ) {
    const splicedMatches: Match[] = [];
    let valid = true;
    for (const g of activeGuests) {
      const target = g.id === giverToDropout ? dropoutRecipient : currentMap.get(g.id);
      if (!target || !activeIds.has(target) || target === g.id) {
        valid = false;
        break;
      }
      if (exclusionMap.get(g.id)?.has(target)) {
        valid = false;
        break;
      }
      splicedMatches.push({ giverId: g.id, receiverId: target });
    }

    if (valid && new Set(splicedMatches.map((m) => m.receiverId)).size === activeGuests.length) {
      return { matches: splicedMatches, changedCount: 1, strategy: 'splice' };
    }
  }

  // Strategy 2: Constrained full repair
  const repaired = generateMatches(activeGuests, exclusions, 'balanced');
  let changedCount = 0;
  for (const m of repaired) {
    if (currentMap.get(m.giverId) !== m.receiverId) changedCount += 1;
  }

  return { matches: repaired, changedCount, strategy: 'repaired' };
}

/**
 * Generate a deterministic seed for consistent matching per session
 */
export function generateSessionSeed(guests: Guest[]): string {
  const names = guests.map(g => g.name).sort().join('|');
  let hash = 0;
  for (let i = 0; i < names.length; i++) {
    hash = ((hash << 5) - hash) + names.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}