/**
 * @file src/components/layout/InstrumentMenu.tsx
 * @author Asifur Rahman
 * @description The control bar's MIDI button and its panel: connect a MIDI instrument, pick which
 * one to listen to, turn the site's sound for it on or off, and see the notes you are holding.
 * Exports InstrumentMenu.
 *
 * Shown only in browsers with Web MIDI (Chrome, Edge, Firefox). The server cannot know, so it
 * renders nothing and the button appears after hydration.
 */
'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { INSTRUMENT_COPY as C, INSTRUMENT_STATUS } from '@/content/instrument';
import {
  chooseMidiDevice,
  connectMidi,
  disconnectMidi,
  midiSupported,
  setMidiSound,
} from '@/lib/midiConnection';
import { activeMidiDevice, useMidiInput } from '@/store/midiInput';
import { useTransport } from '@/store/transport';
import { SCALES } from '@/theory/scales';
import { midiLabel, noteNameInKey } from '@/theory/notes';

const noSubscribe = () => () => {};

/** The dot on the button: grey off, green connected, amber while notes sound. */
function dotColour(status: string, devices: number, playing: boolean): string {
  if (status !== 'ready') return status === 'denied' ? 'var(--color-orange)' : 'var(--color-faint)';
  if (playing) return 'var(--color-amber)';
  return devices > 0 ? 'var(--color-green)' : 'var(--color-faint)';
}

/** A five-pin MIDI (DIN) socket, the button's label on phones. */
function MidiSocket() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={16}
      height={16}
      className="min-[760px]:hidden"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 2.5v2.5" />
      <g fill="currentColor" stroke="none">
        <circle cx="6.5" cy="12" r="1.3" />
        <circle cx="8.1" cy="15.9" r="1.3" />
        <circle cx="12" cy="17.5" r="1.3" />
        <circle cx="15.9" cy="15.9" r="1.3" />
        <circle cx="17.5" cy="12" r="1.3" />
      </g>
    </svg>
  );
}

/** The notes held now, named in the transport's key, low to high. */
function HeldNotes() {
  const held = useMidiInput((s) => s.held);
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const intervals = SCALES[scaleIndex]?.intervals ?? [];
  return (
    <div className="flex min-h-9 items-center gap-2 rounded-[4px] border border-line bg-well px-2.5 py-1.5">
      <span className="label shrink-0">{C.held}</span>
      <span data-testid="midi-held" className="font-mono text-[13px] text-ink">
        {held.length === 0 ? (
          <span className="text-dim">{C.nothingHeld}</span>
        ) : (
          held.map((n) => midiLabel(n, noteNameInKey(n, root, intervals))).join(' ')
        )}
      </span>
    </div>
  );
}

/**
 * The MIDI button in the control bar. Its panel is fixed under the bar at the right edge: the bar
 * scrolls sideways on phones, so a panel positioned inside it would be clipped.
 */
export function InstrumentMenu() {
  const supported = useSyncExternalStore(noSubscribe, midiSupported, () => false);
  const status = useMidiInput((s) => s.status);
  const devices = useMidiInput((s) => s.devices);
  const deviceId = useMidiInput((s) => s.deviceId);
  const sound = useMidiInput((s) => s.sound);
  const active = activeMidiDevice({ devices, deviceId });
  const playing = useMidiInput((s) => s.held.length > 0);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const titleId = useId();

  // Escape closes and returns focus; a click or tap outside closes.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  if (!supported) return null;

  const connected = status === 'ready';

  return (
    <div ref={wrapRef} className="relative flex-none">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`MIDI instrument: ${connected ? 'connected' : 'not connected'}`}
        onClick={() => setOpen((o) => !o)}
        title={C.button}
        className="inline-flex h-9 items-center gap-2 rounded-[4px] border border-line-strong bg-raised px-3 font-mono text-[12px] font-semibold text-ink transition-colors hover:border-faint/60 max-[759px]:gap-1.5 max-[759px]:px-2.5"
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full transition-colors duration-75"
          style={{ background: dotColour(status, devices.length, playing) }}
        />
        {/* Phones: a MIDI socket instead of the word, so the tempo field is not covered. */}
        <span className="max-[759px]:hidden">{C.button}</span>
        <MidiSocket />
      </button>

      <div
        id={panelId}
        role="dialog"
        aria-labelledby={titleId}
        hidden={!open}
        className="fixed top-[calc(var(--bar-h)+6px)] right-3 z-50 w-[320px] max-[759px]:left-4 max-[759px]:right-4 max-[759px]:w-auto"
      >
        <div className="flex flex-col gap-3 rounded-[4px] border border-line-strong bg-panel p-3.5 shadow-[0_12px_32px_rgb(0_0_0/0.45)]">
          <h2 id={titleId} className="text-[15px] font-semibold text-ink">
            {C.title}
          </h2>
          {connected ? null : <p className="text-[14px] leading-snug text-dim">{C.intro}</p>}
          <p aria-live="polite" className="text-[13px] leading-snug text-dim">
            {connected && devices.length === 0 ? C.noDevices : INSTRUMENT_STATUS[status]}
          </p>

          {connected ? (
            <>
              {devices.length > 0 ? (
                <div role="group" aria-label={C.listenTo} className="flex flex-col gap-1.5">
                  <span className="label">{C.listenTo}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {devices.length > 1 ? (
                      <button
                        type="button"
                        className="opt"
                        aria-pressed={deviceId === null}
                        onClick={() => chooseMidiDevice(null)}
                      >
                        {C.allDevices}
                      </button>
                    ) : null}
                    {devices.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className="opt max-w-full truncate"
                        aria-pressed={
                          deviceId === d.id || (deviceId === null && devices.length === 1)
                        }
                        onClick={() => chooseMidiDevice(devices.length > 1 ? d.id : null)}
                      >
                        {d.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  className="opt self-start"
                  aria-pressed={sound}
                  onClick={() => setMidiSound(!sound)}
                >
                  {C.sound}
                </button>
                <p className="text-[13px] leading-snug text-dim">
                  {active ? C.soundRemembered(active.name) : C.soundHint}
                </p>
              </div>
              <HeldNotes />
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/play"
                  onClick={() => setOpen(false)}
                  className="text-[14px] font-medium text-amber underline underline-offset-2 hover:text-[#FFD27A]"
                >
                  {C.playPage}
                </Link>
                <button type="button" className="opt opt-ghost ml-auto" onClick={disconnectMidi}>
                  {C.disconnect}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              className="btn-primary self-start"
              disabled={status === 'asking'}
              onClick={() => void connectMidi()}
            >
              {status === 'denied' ? C.retry : C.connect}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
