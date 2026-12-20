export interface Restriction {
  giverId: string;
  recipientId: string;
  type?: 'one-way' | 'mutual';
}

export interface Assignment {
  giverId: string;
  recipientId: string;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildRestrictionMap(restrictions: Restriction[]): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const r of restrictions) {
    if (!map.has(r.giverId)) map.set(r.giverId, new Set());
    map.get(r.giverId)!.add(r.recipientId);
    if (r.type === 'mutual') {
      if (!map.has(r.recipientId)) map.set(r.recipientId, new Set());
      map.get(r.recipientId)!.add(r.giverId);
    }
  }
  return map;
}

/**
 * Constraint-aware derangement solver using most-constrained-first backtracking.
 */
export function findValidMatching(
  participants: string[],
  restrictionMap: Map<string, Set<string>>
): Map<string, string> | null {
  const n = participants.length;
  if (n < 2) return null;

  const participantSet = new Set(participants);
  const validTargets = new Map<string, string[]>();
  for (const g of participants) {
    const blocked = restrictionMap.get(g) ?? new Set<string>();
    const targets = participants.filter((r) => r !== g && !blocked.has(r));
    if (targets.length === 0) return null;
    validTargets.set(g, targets);
  }

  const ordered = shuffle(participants).sort(
    (a, b) => (validTargets.get(a)?.length ?? 0) - (validTargets.get(b)?.length ?? 0)
  );

  const assignment = new Map<string, string>();
  const used = new Set<string>();

  function backtrack(idx: number): boolean {
    if (idx === n) return true;
    const giver = ordered[idx];
    const candidates = shuffle(validTargets.get(giver) ?? []);
    for (const recipient of candidates) {
      if (!participantSet.has(recipient) || used.has(recipient)) continue;
      used.add(recipient);
      assignment.set(giver, recipient);
      if (backtrack(idx + 1)) return true;
      used.delete(recipient);
      assignment.delete(giver);
    }
    return false;
  }

  return backtrack(0) ? assignment : null;
}

/**
 * Repair an existing Secret Santa draw after a late participant dropout
 * while preserving as many existing assignments as possible and NEVER
 * exposing individual pairings to the organizer.
 *
 * Strategy:
 * 1. Direct splice: if A -> dropout -> C and A -> C is allowed (and A !== C),
 *    simply reassign A -> C. Only 1 assignment changes.
 * 2. Fallback repair: run a full valid derangement over active participants
 *    while counting how many assignments changed.
 */
export function repairMatchingOnDropout(
  activeParticipants: string[],
  droppedParticipantId: string,
  currentAssignments: Assignment[],
  restrictions: Restriction[]
): { assignments: Map<string, string>; changedCount: number; strategy: 'splice' | 'repaired' } | null {
  if (activeParticipants.length < 2) return null;

  const restrictionMap = buildRestrictionMap(restrictions);
  const currentMap = new Map<string, string>();
  for (const a of currentAssignments) {
    currentMap.set(a.giverId, a.recipientId);
  }

  const activeSet = new Set(activeParticipants);

  // Locate the giver who drew the dropped participant, and the recipient the dropout drew
  const giverToDropout = currentAssignments.find((a) => a.recipientId === droppedParticipantId)?.giverId;
  const dropoutRecipient = currentMap.get(droppedParticipantId);

  // Strategy 1: Direct splice (minimal disruption: only 1 reassignment)
  if (
    giverToDropout &&
    dropoutRecipient &&
    activeSet.has(giverToDropout) &&
    activeSet.has(dropoutRecipient) &&
    giverToDropout !== dropoutRecipient &&
    !(restrictionMap.get(giverToDropout)?.has(dropoutRecipient) ?? false)
  ) {
    const spliced = new Map<string, string>();
    for (const id of activeParticipants) {
      if (id === giverToDropout) {
        spliced.set(id, dropoutRecipient);
      } else {
        const prevTarget = currentMap.get(id);
        if (!prevTarget || !activeSet.has(prevTarget) || prevTarget === id) {
          spliced.clear();
          break;
        }
        spliced.set(id, prevTarget);
      }
    }

    if (spliced.size === activeParticipants.length) {
      const uniqueReceivers = new Set(spliced.values());
      if (uniqueReceivers.size === activeParticipants.length) {
        return { assignments: spliced, changedCount: 1, strategy: 'splice' };
      }
    }
  }

  // Strategy 2: Constrained full repair (preserving as many pairs as feasible)
  const repaired = findValidMatching(activeParticipants, restrictionMap);
  if (!repaired) return null;

  let changedCount = 0;
  for (const [giverId, recipientId] of repaired.entries()) {
    if (currentMap.get(giverId) !== recipientId) {
      changedCount += 1;
    }
  }

  return { assignments: repaired, changedCount, strategy: 'repaired' };
}
