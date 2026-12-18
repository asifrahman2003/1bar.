/**
 * @file src/components/reference/DropSlots.tsx
 * @author Asifur Rahman
 * @description The two drop slots on the Reference page (reference track and your bounce), as v3
 * Panels with progress, errors, the analysed track's readouts in display fields, and the privacy
 * note. Exports DropSlots.
 *
 * Files are decoded and analysed in the browser; nothing is uploaded.
 */
'use client';

import { useEffect, useRef, useState, type DragEvent } from 'react';
import { Button, Callout, Lcd, Panel, cx } from '@/components/v3';
import { ANALYSE_INTRO, DROP_COPY, SLOTS, SLOT_READOUTS, type SlotId } from '@/content/reference';
import { keyName } from '@/lib/analysis/key';
import { useReference, type Slot } from './store';
import { formatTime, signed } from './format';

/** File types the picker offers. Extensions too, for files the system gives no audio MIME type. */
const ACCEPT = 'audio/*,.wav,.wave,.aif,.aiff,.mp3,.m4a,.aac,.flac,.ogg';

/** The analysed track's headline numbers, in display fields two across. */
function SlotReadouts({ slot }: { slot: Slot }) {
  const r = slot.result;
  if (!r) return null;
  const k = r.keys[0];
  const { integrated, truePeak } = r.loudness;
  const fields = [
    {
      label: SLOT_READOUTS.integrated,
      value: Number.isFinite(integrated) ? `${signed(integrated)} LUFS` : '—',
    },
    {
      label: SLOT_READOUTS.truePeak,
      value: Number.isFinite(truePeak) ? `${signed(truePeak)} dBTP` : '—',
    },
    { label: SLOT_READOUTS.tempo, value: slot.bpm > 0 ? `${slot.bpm.toFixed(1)} BPM` : '—' },
    { label: SLOT_READOUTS.key, value: k ? keyName(k) : '—', accent: true },
  ];
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {fields.map((f) => (
        <Lcd
          key={f.label}
          label={f.label}
          value={<span className="whitespace-nowrap">{f.value}</span>}
          accent={f.accent}
          className="w-full min-w-0 overflow-hidden"
        />
      ))}
    </div>
  );
}

/**
 * One drop slot: drag a file onto it or pick one with the button (the file input itself is
 * hidden and out of the tab order). Shows progress while analysing, then the readouts.
 */
function DropSlot({ id }: { id: SlotId }) {
  const copy = SLOTS[id];
  const slot = useReference((s) => s.slots[id]);
  const load = useReference((s) => s.load);
  const clear = useReference((s) => s.clear);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (file) void load(id, file);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    pick(e.dataTransfer.files);
  };

  const working = slot.status === 'working';
  const empty = slot.status === 'empty';
  const pct = Math.round(slot.progress * 100);
  const name = copy.name.toLowerCase();

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!over) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cx(
        // Only the empty slot grows, so the dashed drop target is a big, easy target. A loaded
        // slot keeps its natural height, with its buttons right under the readouts. Grow from
        // the content height, not from 0: when the page scrolls (narrow screens) a zero basis
        // would squeeze the slot and clip its buttons.
        'flex min-h-0 flex-col rounded',
        empty ? 'flex-auto' : 'flex-none',
        over && 'outline-2 outline-offset-2 outline-amber outline-dashed',
      )}
    >
      <Panel
        title={copy.name}
        color={copy.color}
        meta={
          slot.result ? formatTime(slot.result.duration) : id === 'bounce' ? 'Optional' : undefined
        }
        className={empty ? 'flex-auto' : undefined}
      >
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          aria-label={`${copy.name} file`}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            pick(e.target.files);
            e.target.value = '';
          }}
        />

        {empty ? (
          <div
            className={cx(
              'flex min-h-[132px] flex-1 flex-col items-center justify-center gap-2 rounded border border-dashed p-4 text-center transition-colors',
              over ? 'border-amber bg-amber-tint' : 'border-line-strong bg-well',
            )}
          >
            <p className="text-[14px] font-medium text-balance text-ink">{DROP_COPY.drop}</p>
            <p className="text-[13px] text-pretty text-faint">{copy.hint}</p>
            <Button
              size="sm"
              className="mt-1"
              aria-label={`${DROP_COPY.choose} for the ${name}`}
              onClick={() => input.current?.click()}
            >
              {DROP_COPY.choose}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex min-w-0 items-baseline gap-2">
              <span
                className="min-w-0 truncate text-[13.5px] font-medium text-ink"
                title={slot.fileName}
              >
                {slot.fileName}
              </span>
              {slot.status === 'done' ? (
                <p
                  className="ml-auto flex-none font-mono text-[11px] text-green"
                  aria-live="polite"
                >
                  Analysed
                </p>
              ) : null}
            </div>

            {working ? (
              <div className="flex flex-col gap-1.5" aria-live="polite">
                <div className="flex justify-between gap-2 font-mono text-[11.5px] text-faint">
                  <span className="truncate">{slot.stage}…</span>
                  <span>{pct}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`Analysing ${name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  className="h-1.5 overflow-hidden rounded-[2px] bg-well"
                >
                  <div
                    className="h-full origin-left bg-amber motion-safe:transition-transform motion-safe:duration-200"
                    style={{ transform: `scaleX(${slot.progress})` }}
                  />
                </div>
              </div>
            ) : null}

            <SlotReadouts slot={slot} />

            {slot.error ? (
              <p role="alert" className="text-[13.5px] text-pretty text-orange">
                {slot.error}
              </p>
            ) : null}
            {slot.notices.map((n) => (
              <p key={n} className="text-[12.5px] text-pretty text-faint">
                {n}
              </p>
            ))}

            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                aria-label={`${DROP_COPY.replace} for the ${name}`}
                onClick={() => input.current?.click()}
              >
                {DROP_COPY.replace}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => clear(id)}
                aria-label={`${working ? DROP_COPY.cancel : DROP_COPY.remove} ${name}`}
              >
                {working ? DROP_COPY.cancel : DROP_COPY.remove}
              </Button>
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}

/** The two drop slots, plus the privacy and format notes. Goes in the browser column. */
export function DropSlots() {
  // A file dropped beside the slots would make the browser open it and leave the page.
  useEffect(() => {
    const block = (e: Event) => {
      const d = (e as globalThis.DragEvent).dataTransfer;
      if (d?.types.includes('Files')) e.preventDefault();
    };
    window.addEventListener('dragover', block);
    window.addEventListener('drop', block);
    return () => {
      window.removeEventListener('dragover', block);
      window.removeEventListener('drop', block);
    };
  }, []);

  return (
    <>
      <DropSlot id="reference" />
      <DropSlot id="bounce" />
      <div className="flex-none">
        <Callout label={ANALYSE_INTRO.privacyLabel}>
          <span className="font-semibold">{ANALYSE_INTRO.privacy}</span>{' '}
          <span className="text-[12.5px] text-dim">{ANALYSE_INTRO.formats}</span>
        </Callout>
      </div>
    </>
  );
}
