/**
 * @file src/components/notes/VocoderDiagram.tsx
 * @author Asifur Rahman
 * @description The vocoder figure for the "Robot vocals" note: your voice (the modulator) and a
 * synth (the carrier) going into Vocoder, as three coloured blocks. Exports `VocoderDiagram`.
 */

const STAGES = [
  {
    n: 1,
    kicker: 'Your voice',
    title: 'The words',
    text: 'The modulator. Speak or sing on an audio track.',
    color: '#F598B4',
  },
  {
    n: 2,
    kicker: 'A synth',
    title: 'The notes',
    text: 'The carrier. A bright saw playing your chords.',
    color: '#7CC4F5',
  },
  {
    n: 3,
    kicker: 'Vocoder',
    title: 'Robot voice',
    text: 'The synth plays the notes, shaped by your mouth.',
    color: '#FFB32C',
  },
];

/** Voice + synth → vocoder, as three coloured blocks. */
export function VocoderDiagram() {
  return (
    <section aria-label="How a vocoder works" className="panel flex flex-col gap-3.5 p-5">
      <span className="label">How a vocoder works</span>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-1">
        {STAGES.map((s) => (
          <li
            key={s.n}
            className="flex flex-col gap-1 rounded-[3px] p-3.5 text-bg"
            style={{ background: s.color }}
          >
            <span className="font-mono text-[12px] font-bold uppercase">
              {s.n} · {s.kicker}
            </span>
            <span className="font-display text-[20px] font-semibold">{s.title}</span>
            <span className="text-[14px]">{s.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
