let ctx: AudioContext | null = null;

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
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

const masters = new WeakMap<BaseAudioContext, GainNode>();

/** The main output bus for everything except the Mix page's mixer, which has its own. */
export function masterBus(ac: BaseAudioContext): GainNode {
  let g = masters.get(ac);
  if (!g) {
    g = ac.createGain();
    g.gain.value = 0.9;
    g.connect(ac.destination);
    masters.set(ac, g);
  }
  return g;
}
