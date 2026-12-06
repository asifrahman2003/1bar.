/**
 * @file tests/e2e/fixtures/wav.ts
 * @author Asifur Rahman
 * @description Builds small test WAV files in memory for the Reference page tests.
 */

/** Encodes channels of -1…1 floats as a 16-bit PCM WAV. */
export function encodeWav(channels: Float32Array[], sampleRate: number): Buffer {
  const n = channels[0]?.length ?? 0;
  const c = channels.length;
  const data = n * c * 2;
  const buf = Buffer.alloc(44 + data);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + data, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(c, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * c * 2, 28);
  buf.writeUInt16LE(c * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(data, 40);
  let o = 44;
  for (let i = 0; i < n; i++) {
    for (let ch = 0; ch < c; ch++) {
      const v = Math.max(-1, Math.min(1, channels[ch]![i]!));
      buf.writeInt16LE(Math.round(v * 32767), o);
      o += 2;
    }
  }
  return buf;
}

/**
 * A 124 BPM click (a noise tick with a low thump on every beat) over an A-minor drone
 * (A, C and E), in stereo. Deterministic.
 */
export function clickAndDrone({ seconds = 10, bpm = 124, sampleRate = 44100, gain = 1 } = {}) {
  const n = Math.round(seconds * sampleRate);
  const left = new Float32Array(n);
  let seed = 7;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 31 - 1;
  };
  const period = (60 / bpm) * sampleRate;
  const len = Math.round(0.06 * sampleRate);
  for (let b = 0; b * period < n; b++) {
    const start = Math.round(b * period);
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / sampleRate;
      const env = Math.exp(-t / 0.012);
      left[start + i]! += 0.5 * env * (0.5 * rnd() + 0.6 * Math.sin(2 * Math.PI * 60 * t));
    }
  }
  for (const f of [110, 130.81, 164.81, 220]) {
    for (let i = 0; i < n; i++) left[i]! += 0.08 * Math.sin((2 * Math.PI * f * i) / sampleRate);
  }
  for (let i = 0; i < n; i++) left[i]! *= gain;
  return encodeWav([left, Float32Array.from(left)], sampleRate);
}

/**
 * A mono track in parts, 124 BPM: kick and sub bass on (a drop) or off (a breakdown), with
 * a pad on top throughout. Used to check the section finder end to end.
 */
export function partsTrack(parts: { bars: number; full: boolean }[], sampleRate = 22050) {
  const bpm = 124;
  const beat = (60 / bpm) * sampleRate;
  const total = parts.reduce((a, p) => a + p.bars, 0);
  const n = Math.round(total * 4 * beat);
  const x = new Float32Array(n);
  let bar = 0;
  for (const p of parts) {
    const from = Math.round(bar * 4 * beat);
    const to = Math.round((bar + p.bars) * 4 * beat);
    for (let i = from; i < to; i++) {
      const t = i / sampleRate;
      let v = 0.05 * (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 523.25 * t));
      if (p.full) {
        const sinceBeat = ((i - from) % beat) / sampleRate;
        v += 0.5 * Math.exp(-sinceBeat / 0.08) * Math.sin(2 * Math.PI * 55 * sinceBeat);
        v += 0.25 * Math.sin(2 * Math.PI * 55 * t);
      }
      x[i] = v;
    }
    bar += p.bars;
  }
  return encodeWav([x], sampleRate);
}
