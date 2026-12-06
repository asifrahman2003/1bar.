/**
 * @file src/audio/context.ts
 * @author Asifur Rahman
 * @description The shared Web Audio context and the master output bus. Every player in
 * `src/audio/` gets its AudioContext from `getAudioContext()` and routes into `masterBus()`.
 */

// One context for the whole site: browsers limit how many can exist at once.
let ctx: AudioContext | null = null;

// Older Safari only ships the prefixed constructor.
type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Returns the shared AudioContext, creating it on first use.
 * Browsers only allow audio after a user gesture, so call this from a click handler.
 */
export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  // A context made before a gesture, or paused by the browser, starts suspended.
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

// One bus per context. A WeakMap lets the tests' fake contexts be garbage collected.
const masters = new WeakMap<BaseAudioContext, GainNode>();

/** The main output bus for everything except the Mix page's mixer, which has its own. */
export function masterBus(ac: BaseAudioContext): GainNode {
  let g = masters.get(ac);
  if (!g) {
    g = ac.createGain();
    // A little headroom so several voices summing together do not clip.
    g.gain.value = 0.9;
    g.connect(ac.destination);
    masters.set(ac, g);
  }
  return g;
}
