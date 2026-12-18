/**
 * @file src/components/reference/MetricPanels.tsx
 * @author Asifur Rahman
 * @description The measurement panels on the Reference page (v3 Panels): loudness, tempo and key,
 * one column or block per analysed track. Also exports TrackName and the useLoaded hook that the other result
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
import { Button, Panel, Readout } from '@/components/v3';
import { signed } from './format';
import { useReference, type Slot } from './store';

/** Name of the track with its colour dot, used as a column heading. */
export function TrackName({ id, short }: { id: SlotId; short?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap text-ink">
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
export function LoudnessPanel({ loaded, grow }: { loaded: Loaded[]; grow?: boolean }) {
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
    <Panel title={LOUDNESS_COPY.title} color="var(--color-green)" meta="BS.1770" grow={grow}>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            <th scope="col" className="sr-only">
              Measurement
            </th>
            {loaded.map(({ id }) => (
              <th key={id} scope="col" className="pb-1.5 pl-3 text-right font-normal">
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
              <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                <span className="block text-[13.5px] font-medium text-ink">{row.label}</span>
                <span className="block text-[12px] text-faint">{row.hint}</span>
              </th>
              {loaded.map(({ id, slot }) => {
                const v = value(slot, row.id);
                return (
                  <td key={id} className="py-1.5 pl-2 text-right align-middle whitespace-nowrap">
                    <span className="inline-flex items-baseline gap-1 rounded border border-line bg-lcd px-2 py-1 shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]">
                      <span
                        className={`font-mono font-semibold text-ink tabular-nums ${row.id === 'integrated' ? 'text-[18px]' : 'text-[14px]'}`}
                      >
                        {v === null ? '—' : signed(v)}
                      </span>{' '}
                      <span className="font-mono text-[10.5px] text-faint">{row.unit}</span>
                    </span>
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
        <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-faint">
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
      <p className="text-[13px] text-pretty text-faint">{LOUDNESS_COPY.note}</p>
    </Panel>
  );
}

// ---------------------------------------------------------------------------

/** "Confidence: High", coloured by how sure the reading is. */
function Confidence({ label, conf }: { label: string; conf: string }) {
  return (
    <span className="font-mono text-[11px] tracking-wide whitespace-nowrap text-faint uppercase">
      {label}:{' '}
      <span
        className={
          conf === 'High' ? 'text-green' : conf === 'Medium' ? 'text-yellow' : 'text-orange'
        }
      >
        {conf}
      </span>
    </span>
  );
}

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
  const used = siteBpm === clampBpm(bpm);
  return (
    <div className="flex flex-col gap-2">
      {showName ? <TrackName id={id} /> : null}
      <Readout
        label={TEMPO_COPY.title}
        value={<span aria-live="polite">{bpm.toFixed(1)}</span>}
        unit="BPM"
        note={<Confidence label={TEMPO_COPY.confidence} conf={conf} />}
      />
      <div className="flex flex-wrap gap-1.5">
        <Button
          size="sm"
          className="font-mono"
          aria-label={`${TEMPO_COPY.halve} of the ${name}`}
          disabled={bpm / 2 < 40}
          onClick={() => setBpm(id, halveTempo(bpm))}
        >
          ÷2
        </Button>
        <Button
          size="sm"
          className="font-mono"
          aria-label={`${TEMPO_COPY.double} of the ${name}`}
          disabled={bpm * 2 > 300}
          onClick={() => setBpm(id, doubleTempo(bpm))}
        >
          ×2
        </Button>
        <Button
          size="sm"
          pressed={used}
          onClick={() => useTransport.getState().setBpm(bpm)}
          aria-label={`${TEMPO_COPY.use}: ${Math.round(bpm)} BPM`}
        >
          {used ? TEMPO_COPY.used : TEMPO_COPY.use}
        </Button>
      </div>
    </div>
  );
}

/** Detected tempo per track, with ×2 and ÷2 to fix half or double readings. */
export function TempoPanel({ loaded, grow }: { loaded: Loaded[]; grow?: boolean }) {
  return (
    <Panel title={TEMPO_COPY.title} color="var(--color-orange)" grow={grow}>
      {loaded.map((l) => (
        <TempoBlock key={l.id} {...l} showName={loaded.length > 1} />
      ))}
      <p className="mt-auto text-[13px] text-pretty text-faint">{TEMPO_COPY.note}</p>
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
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {showName ? <TrackName id={id} /> : null}
        <span className="ml-auto">
          <Confidence label="Confidence" conf={conf} />
        </span>
      </div>
      <ol className="flex flex-col gap-1.5">
        {keys.map((k, i) => {
          const name = keyName(k);
          const on = root === k.root && scaleIndex === scaleIndexFor(k.mode);
          return (
            <li
              key={`${k.root}-${k.mode}`}
              className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded border border-line bg-lcd px-3 py-2 shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]"
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="v3-lcd-label">{KEY_COPY.guesses[i]}</span>
                <span
                  className={`font-mono leading-tight font-semibold whitespace-nowrap ${i === 0 ? 'text-[18px] text-amber-text' : 'text-[15px] text-dim'}`}
                >
                  {name}
                </span>
              </span>
              <Button
                size="sm"
                className="ml-auto"
                pressed={on}
                onClick={() => {
                  const t = useTransport.getState();
                  t.setRoot(k.root);
                  t.setScale(scaleIndexFor(k.mode));
                }}
                aria-label={`${KEY_COPY.use}: ${name}`}
              >
                {on ? KEY_COPY.used : KEY_COPY.use}
              </Button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The two most likely keys per track, each with a button to set the site key. */
export function KeyPanel({ loaded, grow }: { loaded: Loaded[]; grow?: boolean }) {
  return (
    <Panel title={KEY_COPY.title} color="var(--color-blue)" grow={grow}>
      {loaded.map((l) => (
        <KeyBlock key={l.id} {...l} showName={loaded.length > 1} />
      ))}
      <p className="mt-auto text-[13px] text-pretty text-faint">{KEY_COPY.note}</p>
    </Panel>
  );
}
