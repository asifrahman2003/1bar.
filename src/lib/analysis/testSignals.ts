/**
 * @file src/lib/analysis/testSignals.ts
 * @author Asifur Rahman
 * @description Synthetic test signals for the analysis tests: sines, a click track, a chord
 * progression and a track in parts. Deterministic: no Math.random.
 */

/** A sine of `freq` Hz lasting `seconds`, at amplitude `amp` (1 = full scale). */
export function sine(freq: number, seconds: number, sampleRate: number, amp = 1, phase = 0) {
  const n = Math.round(seconds * sampleRate);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = amp * Math.sin((2 * Math.PI * freq * i) / sampleRate + phase);
  return x;
}

/** A tiny linear congruential generator, so "noise" is the same on every run. */
export function lcg(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    // Scale the 32-bit state to -1 … 1.
    return s / 2 ** 31 - 1;
  };
}

/** Clicks on every beat: a short noise burst plus a low thump, decaying over about 30 ms. */
export function clickTrack(bpm: number, seconds: number, sampleRate: number, amp = 0.8) {
  const x = new Float32Array(Math.round(seconds * sampleRate));
  const rnd = lcg(7);
  const period = (60 / bpm) * sampleRate;
  const len = Math.round(0.06 * sampleRate);
  for (let b = 0; b * period < x.length; b++) {
    const start = Math.round(b * period);
    for (let i = 0; i < len && start + i < x.length; i++) {
      const t = i / sampleRate;
      const env = Math.exp(-t / 0.012);
      const v = 0.5 * rnd() + 0.6 * Math.sin(2 * Math.PI * 60 * t);
      x[start + i] = x[start + i]! + amp * env * v;
    }
  }
  return x;
}

/** Adds `b` into `a` in place, scaled by `gain`. */
export function mixInto(a: Float32Array, b: Float32Array, gain = 1, offset = 0) {
  for (let i = 0; i < b.length && i + offset < a.length; i++) {
    a[i + offset] = a[i + offset]! + b[i]! * gain;
  }
  return a;
}

/** MIDI note to Hz: 69 is A at 440 Hz. */
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/**
 * An A-minor progression: Am, F, C, G, Am, Dm, E, Am (two seconds each), each chord a
 * stack of sines with a bass note an octave down. MIDI numbers in scientific pitch.
 */
export function aMinorProgression(sampleRate: number, chordSeconds = 2) {
  const chords = [
    [57, 60, 64, 45], // A C E, bass A
    [53, 57, 60, 41], // F A C, bass F
    [60, 64, 67, 48], // C E G, bass C
    [55, 59, 62, 43], // G B D, bass G
    [57, 60, 64, 45],
    [50, 53, 57, 38], // D F A, bass D
    [52, 56, 59, 40], // E G♯ B, bass E
    [57, 60, 64, 45],
  ];
  const n = Math.round(chordSeconds * sampleRate);
  const x = new Float32Array(n * chords.length);
  chords.forEach((notes, c) => {
    for (const m of notes) {
      const f = hz(m);
      for (let i = 0; i < n; i++) {
        // A 400-sample fade at each end, so chord changes do not click.
        const fade = Math.min(1, i / 400, (n - i) / 400);
        x[c * n + i] = x[c * n + i]! + 0.15 * fade * Math.sin((2 * Math.PI * f * i) / sampleRate);
      }
    }
  });
  return x;
}

/**
 * A 124 BPM track in parts: kick and sub bass on (full) or off, with a pad (A and C)
 * on top throughout. Starts exactly on a bar line.
 */
export function partsSignal(parts: { bars: number; full: boolean }[], sampleRate: number) {
  const beat = (60 / 124) * sampleRate;
  const total = parts.reduce((a, p) => a + p.bars, 0);
  const x = new Float32Array(Math.round(total * 4 * beat));
  let bar = 0;
  for (const p of parts) {
    const from = Math.round(bar * 4 * beat);
    const to = Math.round((bar + p.bars) * 4 * beat);
    for (let i = from; i < to; i++) {
      const t = i / sampleRate;
      let v = 0.05 * (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 523.25 * t));
      if (p.full) {
        // Kick: a 55 Hz thump restarting on every beat and decaying over about 80 ms.
        const sinceBeat = ((i - from) % beat) / sampleRate;
        v += 0.5 * Math.exp(-sinceBeat / 0.08) * Math.sin(2 * Math.PI * 55 * sinceBeat);
        v += 0.25 * Math.sin(2 * Math.PI * 55 * t);
      }
      x[i] = v;
    }
    bar += p.bars;
  }
  return x;
}
