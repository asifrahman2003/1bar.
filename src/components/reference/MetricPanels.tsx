/**
 * @file src/components/reference/MetricPanels.tsx
 * @author Asifur Rahman
 * @description The measurement panels on the Reference page: loudness, tempo and key, one column or
 * block per analysed track. Also exports TrackName and the useLoaded hook that the other result
 * panels share.
 */
'use client';

import {
  LOUDNESS_COPY,
  KEY_COPY,
  NOTICES,
  SLOTS,
  TEMPO_COPY,
  type SlotId,
} from '@/content/reference';
import { keyConfidence, keyName, scaleIndexFor } from '@/lib/analysis/key';
import { doubleTempo, halveTempo, tempoConfidenceLabel } from '@/lib/analysis/tempo';
import { clampBpm, useTransport } from '@/store/transport';
import { OptionButton } from '@/components/ui/OptionButton';
import { Panel } from '@/components/ui/Panel';
import { signed } from './format';
import { useReference, type Slot } from './store';

/** Name of the track with its colour dot, used as a column heading. */
export function TrackName({ id, short }: { id: SlotId; short?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-[13px] font-semibold">
      <span
        aria-hidden="true"
        className="h-[3px] w-4 flex-none rounded-full"
        style={{ background: SLOTS[id].color }}
      />
      {short ? SLOTS[id].short : SLOTS[id].name}
    </span>
  );
}

type Loaded = { id: SlotId; slot: Slot & { result: NonNullable<Slot['result']> } };

/** The slots that have a result, reference first. */
export function useLoaded(): Loaded[] {
  // Select each slot object, not a filtered array: a new array on every call would re-render
  // forever. The list is built after the selectors.
  const reference = useReference((s) => s.slots.reference);
  const bounce = useReference((s) => s.slots.bounce);
  const out: Loaded[] = [];
  if (reference.result) out.push({ id: 'reference', slot: reference as Loaded['slot'] });
  if (bounce.result) out.push({ id: 'bounce', slot: bounce as Loaded['slot'] });
  return out;
}

// ---------------------------------------------------------------------------

const METER_MIN = -30;
const METER_MAX = 0;
const STREAMING = -14;
const meterPct = (l: number) =>
  `${(Math.max(0, Math.min(1, (l - METER_MIN) / (METER_MAX - METER_MIN))) * 100).toFixed(1)}%`;

/** Integrated loudness, range and peaks, one column per track. */
export function LoudnessPanel({ loaded }: { loaded: Loaded[] }) {
  const value = (s: Loaded['slot'], row: (typeof LOUDNESS_COPY.rows)[number]['id']) => {
    const l = s.result.loudness;
    if (row === 'integrated' && !Number.isFinite(l.integrated)) return null;
    const v = l[row];
    return v === null || !Number.isFinite(v) ? null : v;
  };
  const meterLabel = `Integrated loudness on a scale from −30 to 0 LUFS, with the −14 LUFS streaming level marked. ${loaded
    .map(({ id, slot }) => {
      const v = slot.result.loudness.integrated;
      return `${SLOTS[id].name}: ${Number.isFinite(v) ? `${signed(v)} LUFS` : NOTICES.silent}`;
    })
    .join('. ')}.`;

  return (
    <Panel
      title={LOUDNESS_COPY.title}
      color="var(--color-green)"
      meta="BS.1770"
      bodyClassName="flex flex-col gap-4 p-4 sm:p-5"
    >
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            <th scope="col" className="sr-only">
              Measurement
            </th>
            {loaded.map(({ id }) => (
              <th key={id} scope="col" className="pb-2 pl-3 text-right font-normal">
                <span className="inline-flex justify-end">
                  {loaded.length > 1 ? (
                    <TrackName id={id} short />
                  ) : (
                    <span className="sr-only">{SLOTS[id].name}</span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {LOUDNESS_COPY.rows.map((row) => (
            <tr key={row.id} className="border-t border-line">
              <th scope="row" className="py-2 pr-2 text-left font-normal">
                <span className="block text-[14px]">{row.label}</span>
                <span className="block text-[12px] text-dim">{row.hint}</span>
              </th>
              {loaded.map(({ id, slot }) => {
                const v = value(slot, row.id);
                return (
                  <td key={id} className="py-2 pl-2 text-right align-top whitespace-nowrap">
                    <span
                      className={`font-mono font-bold ${row.id === 'integrated' ? 'text-[22px]' : 'text-[16px]'}`}
                    >
                      {v === null ? '—' : signed(v)}
                    </span>{' '}
                    <span className="font-mono text-[11px] text-dim">{row.unit}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div role="img" aria-label={meterLabel} className="flex flex-col gap-1.5">
        {loaded.map(({ id, slot }) => {
          const v = slot.result.loudness.integrated;
          return (
            <div key={id} className="relative h-2.5 rounded-[2px] bg-well">
              <div
                className="absolute inset-y-0 left-0 rounded-[2px]"
                style={{
                  width: Number.isFinite(v) ? meterPct(v) : '0%',
                  background: SLOTS[id].color,
                }}
              />
            </div>
          );
        })}
        <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-dim">
          <span className="absolute left-0">−30</span>
          <span
            className="absolute -translate-x-1/2 text-green"
            style={{ left: meterPct(STREAMING) }}
          >
            −14
          </span>
          <span className="absolute right-0">0 LUFS</span>
        </div>
      </div>
      <p className="text-[13px] text-dim">{LOUDNESS_COPY.note}</p>
    </Panel>
  );
}

// ---------------------------------------------------------------------------

function TempoBlock({ id, slot, showName }: Loaded & { showName: boolean }) {
  const setBpm = useReference((s) => s.setBpm);
  const siteBpm = useTransport((s) => s.bpm);
  const bpm = slot.bpm;
  const conf = tempoConfidenceLabel(slot.result.tempo.confidence);
  const name = SLOTS[id].name.toLowerCase();
  if (bpm <= 0) {
    return (
      <div className="flex flex-col gap-2">
        {showName ? <TrackName id={id} /> : null}
        <p className="text-dim">{TEMPO_COPY.none}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2.5">
      {showName ? <TrackName id={id} /> : null}
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-mono text-[34px] font-bold leading-none" aria-live="polite">
          {bpm.toFixed(1)}
        </span>
        <span className="font-mono text-[12px] text-dim">BPM</span>
        <span className="ml-auto font-mono text-[11px] uppercase tracking-wide text-dim">
          {TEMPO_COPY.confidence}:{' '}
          <span
            className={
              conf === 'High' ? 'text-green' : conf === 'Medium' ? 'text-yellow' : 'text-orange'
            }
          >
            {conf}
          </span>
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          className="opt opt-key disabled:opacity-40"
          aria-label={`${TEMPO_COPY.halve} of the ${name}`}
          disabled={bpm / 2 < 40}
          onClick={() => setBpm(id, halveTempo(bpm))}
        >
          ÷2
        </button>
        <button
          type="button"
          className="opt opt-key disabled:opacity-40"
          aria-label={`${TEMPO_COPY.double} of the ${name}`}
          disabled={bpm * 2 > 300}
          onClick={() => setBpm(id, doubleTempo(bpm))}
        >
          ×2
        </button>
        <OptionButton
          on={siteBpm === clampBpm(bpm)}
          onClick={() => useTransport.getState().setBpm(bpm)}
          label={`${TEMPO_COPY.use}: ${Math.round(bpm)} BPM`}
        >
          {siteBpm === clampBpm(bpm) ? TEMPO_COPY.used : TEMPO_COPY.use}
        </OptionButton>
      </div>
    </div>
  );
}

/** Detected tempo per track, with ×2 and ÷2 to fix half or double readings. */
export function TempoPanel({ loaded }: { loaded: Loaded[] }) {
  return (
    <Panel
      title={TEMPO_COPY.title}
      color="var(--color-orange)"
      bodyClassName="flex flex-col gap-5 p-4 sm:p-5"
    >
      {loaded.map((l) => (
        <TempoBlock key={l.id} {...l} showName={loaded.length > 1} />
      ))}
      <p className="text-[13px] text-dim">{TEMPO_COPY.note}</p>
    </Panel>
  );
}

// ---------------------------------------------------------------------------

function KeyBlock({ id, slot, showName }: Loaded & { showName: boolean }) {
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const keys = slot.result.keys.slice(0, 2);
  const conf = keyConfidence(slot.result.keys);
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        {showName ? <TrackName id={id} /> : null}
        <span className="ml-auto font-mono text-[11px] uppercase tracking-wide text-dim">
          Confidence:{' '}
          <span
            className={
              conf === 'High' ? 'text-green' : conf === 'Medium' ? 'text-yellow' : 'text-orange'
            }
          >
            {conf}
          </span>
        </span>
      </div>
      <ol className="flex flex-col gap-2">
        {keys.map((k, i) => {
          const name = keyName(k);
          const on = root === k.root && scaleIndex === scaleIndexFor(k.mode);
          return (
            <li
              key={`${k.root}-${k.mode}`}
              className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[4px] border border-line bg-inset px-3 py-2"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-mono text-[11px] uppercase tracking-wide text-dim">
                  {KEY_COPY.guesses[i]}
                </span>
                <span
                  className={`font-display leading-tight ${i === 0 ? 'text-[26px]' : 'text-[20px] text-dim'}`}
                >
                  {name}
                </span>
              </span>
              <span className="ml-auto">
                <OptionButton
                  on={on}
                  onClick={() => {
                    const t = useTransport.getState();
                    t.setRoot(k.root);
                    t.setScale(scaleIndexFor(k.mode));
                  }}
                  label={`${KEY_COPY.use}: ${name}`}
                >
                  {on ? KEY_COPY.used : KEY_COPY.use}
                </OptionButton>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The two most likely keys per track, each with a button to set the site key. */
export function KeyPanel({ loaded }: { loaded: Loaded[] }) {
  return (
    <Panel
      title={KEY_COPY.title}
      color="var(--color-blue)"
      bodyClassName="flex flex-col gap-5 p-4 sm:p-5"
    >
      {loaded.map((l) => (
        <KeyBlock key={l.id} {...l} showName={loaded.length > 1} />
      ))}
      <p className="text-[13px] text-dim">{KEY_COPY.note}</p>
    </Panel>
  );
}
