'use client';

import { Panel } from '@/components/ui/Panel';
import { OptionButton } from '@/components/ui/OptionButton';
import { useKey } from '@/components/chords/useKey';
import { BASS_PATTERNS, BASS_ROLES, bassCells } from '@/theory/bass';
import { CHANGE_OPTIONS } from '@/theory/rhythms';
import { chordIndexAt } from '@/theory/progressions';
import { BASS_SOUNDS } from '@/audio/bassVoice';
import { previewBass, togglePlayback } from '@/audio/engine';
import { useBass } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';

const GRID = 'grid grid-cols-[64px_repeat(16,minmax(0,1fr))] items-center gap-[3px]';

/** Plays a bassline with the drums and the chord loop, following the root of each chord. */
export function BassBuilder() {
  const k = useKey();
  const patternIndex = useBass((s) => s.patternIndex);
  const soundIndex = useBass((s) => s.soundIndex);
  const chordsOn = useBass((s) => s.chordsOn);
  const duckOn = useBass((s) => s.duck);
  const setBass = useBass((s) => s.set);
  const progIndex = useChords((s) => s.progIndex);
  const changeEvery = useChords((s) => s.changeEvery);
  const drumsOn = useChords((s) => s.drumsInLoop);
  const setChords = useChords((s) => s.set);
  const kicks = useDrums((s) => s.hits.k);
  const mode = useTransport((s) => s.mode);
  const step = useTransport((s) => s.step);
  const bar = useTransport((s) => s.bar);

  const playing = mode === 'bass';
  const pattern = BASS_PATTERNS[patternIndex]!;
  const cells = bassCells(pattern);
  const hasChords = k.progressions.length > 0;
  const pi = Math.min(progIndex, Math.max(0, k.progressions.length - 1));
  const prog = k.progressions[pi];
  const loop = prog ? prog.degrees.map((d) => k.chords[d]!) : [];
  const nowChord =
    playing && step >= 0 && loop.length ? chordIndexAt(bar, step, changeEvery, loop.length) : -1;

  return (
    <Panel
      title="Bassline builder"
      color="var(--color-orange)"
      meta={`${prog ? `${prog.title} · ` : ''}${k.title}`}
      bodyClassName="flex flex-col gap-5 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1" aria-live="polite">
          {(hasChords ? loop : [null]).map((c, i) => (
            <div
              key={i}
              className="flex min-w-[84px] flex-col gap-0.5 rounded-[3px] px-3 py-2 text-bg transition-colors"
              style={{
                background:
                  i === nowChord || (!hasChords && playing) ? '#FFFFFF' : 'var(--color-orange)',
              }}
            >
              <span className="font-mono text-[12px]">
                {c ? `${c.roman} · ${c.name}` : k.title}
              </span>
              <span className="font-display text-[18px] font-semibold">
                Bass {c ? c.root : k.names[0]}
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <OptionButton on={drumsOn} onClick={() => setChords({ drumsInLoop: !drumsOn })}>
            Drums
          </OptionButton>
          <OptionButton on={chordsOn} onClick={() => setBass({ chordsOn: !chordsOn })}>
            Chords
          </OptionButton>
          <OptionButton on={duckOn} onClick={() => setBass({ duck: !duckOn })}>
            Duck under kick
          </OptionButton>
          <button
            type="button"
            className="btn-primary"
            aria-pressed={playing}
            onClick={() => togglePlayback('bass')}
          >
            {playing ? 'Stop' : 'Play bassline'}
          </button>
        </div>
      </div>

      {hasChords ? (
        <div className="flex flex-col gap-2">
          <span className="label">Chord loop · the bass follows the root of each chord</span>
          <div className="flex flex-wrap gap-1">
            {k.progressions.map((p, i) => (
              <OptionButton key={p.title} on={i === pi} onClick={() => setChords({ progIndex: i })}>
                {p.title}
              </OptionButton>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-[14px] text-dim">
          This scale has no chord row, so the bass stays on the root of the key.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <span className="label">Pattern · where the bass plays inside one bar</span>
        <div className="flex flex-wrap gap-1">
          {BASS_PATTERNS.map((p, i) => (
            <OptionButton
              key={p.name}
              on={i === patternIndex}
              onClick={() => setBass({ patternIndex: i })}
            >
              {p.name}
            </OptionButton>
          ))}
        </div>
        <div className="overflow-x-auto">
          <div className="flex min-w-[560px] flex-col gap-[3px]">
            <div
              aria-hidden="true"
              className="grid grid-cols-[64px_repeat(4,minmax(0,1fr))] gap-[3px] font-mono text-[12px] text-dim"
            >
              <span />
              <span>Beat 1</span>
              <span>Beat 2</span>
              <span>Beat 3</span>
              <span>Beat 4</span>
            </div>
            <div
              role="img"
              aria-label={`Kick on steps ${kicks.flatMap((on, i) => (on ? [i + 1] : [])).join(', ')}`}
              className={GRID}
            >
              <span className="font-mono text-[12px] font-bold text-amber">KICK</span>
              {kicks.map((on, i) => (
                <span
                  key={i}
                  className="h-[26px] rounded-[3px]"
                  style={{
                    background: on
                      ? drumsOn
                        ? '#FFB32C'
                        : '#6B5420'
                      : i % 4 === 0
                        ? '#424242'
                        : '#323232',
                    boxShadow: playing && step === i ? 'inset 0 0 0 2px #fff' : undefined,
                  }}
                />
              ))}
            </div>
            <div
              role="img"
              aria-label={`Bass pattern ${pattern.name}: ${pattern.hits.map((x) => `step ${x.step + 1} ${BASS_ROLES[x.role].label}`).join(', ')}`}
              className={GRID}
            >
              <span className="font-mono text-[12px] font-bold text-orange">BASS</span>
              {cells.map((c, i) => (
                <span
                  key={i}
                  className="grid h-10 place-items-center rounded-[3px] font-mono text-[13px] font-bold text-bg"
                  style={{
                    background:
                      c.kind === 'hit'
                        ? BASS_ROLES[c.role].color
                        : c.kind === 'held'
                          ? '#5A3A2A'
                          : i % 4 === 0
                            ? '#424242'
                            : '#323232',
                    boxShadow: playing && step === i ? 'inset 0 0 0 2px #fff' : undefined,
                  }}
                >
                  {c.kind === 'hit' ? BASS_ROLES[c.role].mark : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-dim">
          {(['R', '5', '8', 'A'] as const)
            .map((id) => BASS_ROLES[id])
            .map((r) => (
              <span key={r.mark} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-[3px]"
                  style={{ background: r.color }}
                />
                {r.mark} · {r.label}
              </span>
            ))}
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3.5 rounded-[3px] bg-[#5A3A2A]" />
            Still ringing
          </span>
        </div>
        <p className="text-[14px] text-dim">{pattern.note}</p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="label">Sound</span>
        <div className="flex flex-wrap gap-1">
          {BASS_SOUNDS.map((s, i) => (
            <OptionButton
              key={s.name}
              on={i === soundIndex}
              onClick={() => {
                setBass({ soundIndex: i });
                if (!playing) previewBass(i);
              }}
            >
              {s.name}
            </OptionButton>
          ))}
        </div>
        <p className="text-[14px] text-dim">{BASS_SOUNDS[soundIndex]!.note}</p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="label">Change chord every</span>
        <div className="flex flex-wrap gap-1">
          {CHANGE_OPTIONS.map((c) => (
            <OptionButton
              key={c.steps}
              on={c.steps === changeEvery}
              onClick={() => setChords({ changeEvery: c.steps })}
            >
              {c.label}
            </OptionButton>
          ))}
        </div>
      </div>
    </Panel>
  );
}
