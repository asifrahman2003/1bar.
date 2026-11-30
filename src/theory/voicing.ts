/**
 * Smooth voicing (voice leading) for the chord loop.
 *
 * In root position every chord is stacked up from its root, so the whole chord
 * jumps when the root moves. Smooth voicing keeps the same notes (pitch classes)
 * but picks an inversion and octave for each chord so the notes move as little
 * as possible from the chord before: Am–F–C–G becomes
 * A2 C3 E3 → A2 C3 F3 → G2 C3 E3 → G2 B2 D3 instead of jumping by a third or more.
 *
 * Pitches are MIDI numbers (Live labels 60 as C3).
 */
import { pc } from './notes';

/** Where voiced chords may sit. */
export interface VoicingWindow {
  /** Lowest allowed bottom note. 52 is E2: lower than that, chords turn to mud. */
  lowMin: number;
  /** Highest allowed bottom note. 64 is E3. */
  lowMax: number;
  /** Highest allowed top note. 79 is G4. */
  topMax: number;
  /** The bottom note the voicing is gently pulled toward, so a long loop doesn't drift. 58 is B♭2. */
  centre: number;
}

export const VOICING_WINDOW: VoicingWindow = { lowMin: 52, lowMax: 64, topMax: 79, centre: 58 };

/** Cost per semitone the bottom note sits away from the window centre. Small: movement comes first. */
const PULL = 0.25;
/** Bonus per note held over from the previous chord. Only breaks ties in movement. */
const HOLD_BONUS = 0.01;

export interface VoiceLeadOptions {
  window?: Partial<VoicingWindow>;
}

interface Shape {
  /** Distinct pitch classes, root first, in stacking order. */
  pcs: number[];
  /** True when the root is doubled (House stack): one more note than pitch classes. */
  doubled: boolean;
}

/** The pitch classes of a chord (lowest note = root) and whether its root is doubled. */
function shapeOf(chord: readonly number[]): Shape {
  const pcs: number[] = [];
  for (const m of chord) if (!pcs.includes(pc(m))) pcs.push(pc(m));
  return { pcs, doubled: chord.length > pcs.length };
}

/** Close position from `bass` upward through `pcs` (each next pitch class the nearest above). */
function stack(bass: number, pcs: readonly number[]): number[] {
  const out = [bass];
  for (let i = 1; i < pcs.length; i++) {
    const prev = out[i - 1]!;
    out.push(prev + pc(pcs[i]! - prev));
  }
  return out;
}

/**
 * With a doubled root (House stack) the chord has one note more than it has
 * pitch classes. The extra note goes on top: either the root an octave above
 * the root (the House stack itself), or the bottom note an octave up, which
 * frames the chord in one octave. In root position the two are the same.
 */
function withExtraTop(notes: readonly number[], root: number): number[][] {
  const r = notes.find((m) => pc(m) === root)!;
  return [[...notes, r + 12].sort((a, b) => a - b), [...notes, notes[0]! + 12]];
}

const fits = (v: readonly number[], w: VoicingWindow) =>
  v[0]! >= w.lowMin && v[0]! <= w.lowMax && v[v.length - 1]! <= w.topMax;

/**
 * Every voicing of the chord inside the window: each inversion of its pitch
 * classes in close position, at every octave that fits. A chord with a doubled
 * root keeps its note count: the extra note is the root or the bottom note an
 * octave up. Lowest bottom note first, so the order is stable.
 */
export function voicingCandidates(
  chord: readonly number[],
  window: VoicingWindow = VOICING_WINDOW,
): number[][] {
  const { pcs, doubled } = shapeOf(chord);
  const root = pcs[0];
  if (root === undefined) return [];
  const out: number[][] = [];
  const seen = new Set<string>();
  for (let bass = window.lowMin; bass <= window.lowMax; bass++) {
    const inv = pcs.indexOf(pc(bass));
    if (inv < 0) continue;
    const rotated = [...pcs.slice(inv), ...pcs.slice(0, inv)];
    const close = stack(bass, rotated);
    for (const v of doubled ? withExtraTop(close, root) : [close]) {
      const id = v.join(',');
      if (fits(v, window) && !seen.has(id)) {
        seen.add(id);
        out.push(v);
      }
    }
  }
  return out;
}

/** Root position (as the chord is built) moved by octaves to the bottom note nearest the window centre. */
export function rootPositionInWindow(
  chord: readonly number[],
  window: VoicingWindow = VOICING_WINDOW,
): number[] {
  const low = chord[0];
  if (low === undefined) return [];
  let best = [...chord];
  let bestDist = Infinity;
  for (let shift = -36; shift <= 36; shift += 12) {
    const v = chord.map((m) => m + shift);
    const dist = Math.abs(low + shift - window.centre);
    // Strictly closer wins, so on a tie the lower octave (tried first) stays.
    if (fits(v, window) && dist < bestDist) {
      best = v;
      bestDist = dist;
    }
  }
  return best;
}

/** How far the notes move from one chord to the next: both sorted, summed |Δ| note by note. */
export function movement(from: readonly number[], to: readonly number[]): number {
  const a = [...from].sort((x, y) => x - y);
  const b = [...to].sort((x, y) => x - y);
  const n = Math.max(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    // Different sizes (7ths switched mid-way): the extra notes are compared with the nearest end.
    const x = a[Math.min(i, a.length - 1)] ?? 0;
    const y = b[Math.min(i, b.length - 1)] ?? 0;
    sum += Math.abs(x - y);
  }
  return sum;
}

/** The notes of `to` that `from` already plays (the same key, not just the same note name). */
export function heldNotes(from: readonly number[], to: readonly number[]): number[] {
  return to.filter((m) => from.includes(m));
}

/**
 * Voice-leads a progression. The first chord stays in root position, moved to
 * the octave nearest the middle of the window. Each chord after it takes the
 * voicing in the window that moves least from the chord before, preferring held
 * notes on a tie and pulled gently toward the middle so a long loop stays put.
 * The same input always gives the same output.
 */
export function voiceLead(
  chords: readonly (readonly number[])[],
  opts: VoiceLeadOptions = {},
): number[][] {
  const w: VoicingWindow = { ...VOICING_WINDOW, ...opts.window };
  const out: number[][] = [];
  for (const chord of chords) {
    const prev = out[out.length - 1];
    if (!prev) {
      out.push(rootPositionInWindow(chord, w));
      continue;
    }
    let best: number[] | null = null;
    let bestCost = Infinity;
    for (const v of voicingCandidates(chord, w)) {
      const cost =
        movement(prev, v) +
        PULL * Math.abs(v[0]! - w.centre) -
        HOLD_BONUS * heldNotes(prev, v).length;
      // Strictly lower wins: on an exact tie the lower voicing (listed first) stays.
      if (cost < bestCost - 1e-9) {
        best = v;
        bestCost = cost;
      }
    }
    out.push(best ?? rootPositionInWindow(chord, w));
  }
  return out;
}
