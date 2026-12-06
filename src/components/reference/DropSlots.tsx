/**
 * @file src/components/reference/DropSlots.tsx
 * @author Asifur Rahman
 * @description The two drop zones on the Reference page (reference track and your bounce), with
 * progress, errors and the privacy note. Exports DropSlots.
 *
 * Files are decoded and analysed in the browser; nothing is uploaded.
 */
'use client';

import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from 'react';
import { ANALYSE_INTRO, DROP_COPY, SLOTS, type SlotId } from '@/content/reference';
import { useReference } from './store';
import { formatTime } from './format';

/** File types the picker offers. Extensions too, for files the system gives no audio MIME type. */
const ACCEPT = 'audio/*,.wav,.wave,.aif,.aiff,.mp3,.m4a,.aac,.flac,.ogg';

/**
 * One drop zone: drag a file onto it or pick one with the button (the file input itself is
 * hidden and out of the tab order). Shows progress while analysing, then the result status.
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
  const pct = Math.round(slot.progress * 100);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!over) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={`panel flex flex-col ${over ? 'outline-2 outline-offset-2 outline-amber outline-dashed' : ''}`}
    >
      <div className="panel-head" style={{ '--head': copy.color } as CSSProperties}>
        <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-bg" />
        <span>{copy.name}</span>
        {id === 'bounce' ? (
          <span className="ml-auto font-mono text-[11px] font-medium uppercase tracking-wide">
            Optional
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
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

        {slot.status === 'empty' ? (
          <div
            className={`flex min-h-[132px] flex-1 flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed p-4 text-center transition-colors ${over ? 'border-amber bg-amber/10' : 'border-faint bg-inset'}`}
          >
            <p className="text-[15px] font-medium">{DROP_COPY.drop}</p>
            <p className="text-[14px] text-dim sm:text-[13px]">{copy.hint}</p>
            <button
              type="button"
              className="opt mt-1"
              aria-label={`${DROP_COPY.choose} for the ${copy.name.toLowerCase()}`}
              onClick={() => input.current?.click()}
            >
              {DROP_COPY.choose}
            </button>
          </div>
        ) : (
          <div className="flex min-h-[132px] flex-1 flex-col gap-3 rounded-[4px] border border-line bg-inset p-4">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="min-w-0 truncate font-medium" title={slot.fileName}>
                {slot.fileName}
              </span>
              {slot.result ? (
                <span className="ml-auto flex-none font-mono text-[12px] text-dim">
                  {formatTime(slot.result.duration)}
                </span>
              ) : null}
            </div>

            {working ? (
              <div className="flex flex-col gap-1.5" aria-live="polite">
                <div className="flex justify-between font-mono text-[12px] text-dim">
                  <span>{slot.stage}…</span>
                  <span>{pct}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`Analysing ${copy.name.toLowerCase()}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  className="h-2 overflow-hidden rounded-[2px] bg-well"
                >
                  <div
                    className="h-full origin-left bg-amber motion-safe:transition-transform motion-safe:duration-200"
                    style={{ transform: `scaleX(${slot.progress})` }}
                  />
                </div>
              </div>
            ) : null}

            {slot.status === 'done' ? (
              <p className="font-mono text-[12px] text-green" aria-live="polite">
                Analysed
              </p>
            ) : null}
            {slot.error ? (
              <p role="alert" className="text-[14px] text-orange">
                {slot.error}
              </p>
            ) : null}
            {slot.notices.map((n) => (
              <p key={n} className="text-[13px] text-dim">
                {n}
              </p>
            ))}

            <div className="mt-auto flex flex-wrap gap-2">
              <button
                type="button"
                className="opt"
                aria-label={`${DROP_COPY.replace} for the ${copy.name.toLowerCase()}`}
                onClick={() => input.current?.click()}
              >
                {DROP_COPY.replace}
              </button>
              <button
                type="button"
                className="opt opt-ghost"
                onClick={() => clear(id)}
                aria-label={`${working ? DROP_COPY.cancel : DROP_COPY.remove} ${copy.name.toLowerCase()}`}
              >
                {working ? DROP_COPY.cancel : DROP_COPY.remove}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** The two drop zones, plus the privacy and format notes. */
export function DropSlots() {
  // A file dropped beside the zones would make the browser open it and leave the page.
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
    <div className="flex flex-col gap-3">
      <div className="grid gap-2 md:grid-cols-2">
        <DropSlot id="reference" />
        <DropSlot id="bounce" />
      </div>
      <p className="flex items-start gap-2 text-[15px]">
        <span aria-hidden="true" className="mt-[7px] size-2 flex-none rounded-full bg-green" />
        <span>
          <strong className="font-semibold">{ANALYSE_INTRO.privacy}</strong>{' '}
          <span className="text-dim">{ANALYSE_INTRO.formats}</span>
        </span>
      </p>
    </div>
  );
}
