import type { HandReplayAction, OpponentLine, StreetPhase } from '../src/shared/types';
import { normalizeToGtoPosition } from '../src/shared/gtoPreflopRanges';

const postflop = ['flop', 'turn', 'river'] as const;
const streetOrder: Record<StreetPhase, number> = { waiting: -1, preflop: 0, flop: 1, turn: 2, river: 3, showdown: 4 };

// A partial history is fine. More lines than live opponents would route a
// multiway decision through the wrong solver or silently drop opponents.
export function resolveOpponentCount(active: unknown, lines: unknown, legacy?: unknown): number | undefined {
  const known = Array.isArray(lines) ? lines.length : 0;
  if (active != null && legacy != null && Number(active) !== Number(legacy)) return undefined;
  const count = Number(active ?? legacy ?? (known || 1));
  if (!Number.isInteger(count) || count < Math.max(known, 1) || count > 21) return undefined;
  return count;
}

// Use only public actions before the decision. In particular the final list
// of folded players in a replay is not the list of live opponents now.
export function opponentLines(
  positions: Map<string, string>, hero: string, actions: HandReplayAction[], street: StreetPhase,
  bigBlind: number, depthBB: number, startingChips?: ReadonlyMap<string, number>,
) {
  const lines = new Map<string, OpponentLine>();
  for (const [id, position] of positions) {
    const line: OpponentLine = {
      depthBB: Math.round(depthBB * 10) / 10, facingBB: [],
      position: normalizeToGtoPosition(position), headsUp: positions.size === 2, preflop: [],
    };
    const chips = startingChips?.get(id);
    if (id !== hero && chips != null) {
      line.vsHeroDepthBB = Math.round(Math.min(depthBB, chips / bigBlind) * 10) / 10;
    }
    lines.set(id, line);
  }
  let raises = 0;
  let opener: OpponentLine['position'] | undefined;
  let current: StreetPhase = 'preflop';
  const paid = new Map<string, number>();
  const checked = new Set<string>();
  // Multiway action opens at the full blind even when the BB is all-in for less.
  let bet = positions.size > 2 ? bigBlind : 0;
  for (const { playerId, actionType, street: round, amountAdded, potAfter } of actions) {
    if (streetOrder[round] > streetOrder[street]) break;
    if (current !== round) {
      current = round;
      paid.clear();
      checked.clear();
      bet = 0;
    }
    const total = (paid.get(playerId) ?? 0) + amountAdded;
    const action = actionType === 'allin' && total <= bet ? 'call' : actionType;
    const previous = bet;
    paid.set(playerId, total);
    bet = Math.max(bet, total);
    if (action === 'fold') lines.delete(playerId);
    const line = lines.get(playerId);
    if (round === 'preflop') {
      if (action === 'raise' || action === 'bet' || action === 'allin') {
        if (!raises) opener = line?.position;
        line?.facingBB?.push(Math.max(1, previous / bigBlind));
        line?.preflop.push(raises === 0 ? 'open' : raises === 1 ? 'threeBet' : 'fourBet');
        raises++;
      } else if (action === 'call' && raises > 0) {
        line?.facingBB?.push(Math.max(1, previous / bigBlind));
        line?.preflop.push(raises === 1 ? 'flat' : raises === 2 ? 'call3' : 'call4');
      }
    } else if (line && (round === 'flop' || round === 'turn' || round === 'river')) {
      if (action === 'check') checked.add(playerId);
      else if (checked.delete(playerId) && previous > 0 && amountAdded > 0 && action !== 'refund') {
        (line.afterCheck ??= {})[round] = total > previous ? 'raise' : 'call';
      }
      // Keep the current street out of the historical range weights.
      if (round === street || round === 'river') continue;
      if (amountAdded > 0 && action !== 'refund') {
        const size = Math.min(5, amountAdded / Math.max(1, potAfter - amountAdded));
        if (round === 'flop') {
          line.flopSize = size;
          if (total > previous && previous > 0) line.flopRaised = true;
        } else {
          line.turnSize = size;
          if (total > previous && previous > 0) line.turnRaised = true;
        }
      }
      if (action === 'bet' || action === 'raise' || action === 'allin') line[round] = 'bet';
      else if (action === 'call' || action === 'check') line[round] = action;
    }
  }
  for (const line of lines.values()) line.opener = opener;
  const heroLine = lines.get(hero);
  lines.delete(hero);
  return { heroLine, opponentLines: Array.from(lines.values()) };
}

function parseAfterCheck(raw: unknown, street: StreetPhase): OpponentLine['afterCheck'] {
  if (!raw || typeof raw !== 'object') return undefined;
  let result: OpponentLine['afterCheck'];
  for (const round of postflop) {
    if (streetOrder[round] > streetOrder[street]) break;
    const action = (raw as Record<string, unknown>)[round];
    if (action === 'call' || action === 'raise') (result ??= {})[round] = action;
  }
  return result;
}

export function parseOpponentLines(raw: unknown, street: StreetPhase): OpponentLine[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const action = (v: unknown) => v === 'bet' || v === 'call' || v === 'check' ? v : undefined;
  const finite = (n: unknown, max: number) =>
    typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : undefined;
  return raw.slice(0, 5).map((line): OpponentLine => ({
    position: normalizeToGtoPosition(typeof line?.position === 'string' ? line.position : 'BTN'),
    headsUp: line?.headsUp === true,
    depthBB: finite(line?.depthBB, 5000),
    vsHeroDepthBB: finite(line?.vsHeroDepthBB, 5000),
    facingBB: Array.isArray(line?.facingBB) ? line.facingBB.slice(0, 6).map((n: unknown) => finite(n, 5000) ?? 1) : undefined,
    opener: typeof line?.opener === 'string' ? normalizeToGtoPosition(line.opener) : undefined,
    afterCheck: parseAfterCheck(line?.afterCheck, street),
    flopSize: finite(line?.flopSize, 5), turnSize: finite(line?.turnSize, 5),
    flopRaised: line?.flopRaised === true, turnRaised: line?.turnRaised === true,
    preflop: Array.isArray(line?.preflop) ? line.preflop.slice(0, 6).filter((a: unknown) =>
      a === 'open' || a === 'threeBet' || a === 'fourBet' || a === 'flat' || a === 'call3' || a === 'call4') : [],
    flop: street === 'turn' || street === 'river' ? action(line?.flop) : undefined,
    turn: street === 'river' ? action(line?.turn) : undefined,
  }));
}
