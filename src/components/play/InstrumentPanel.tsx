/**
 * @file src/components/play/InstrumentPanel.tsx
 * @author Asifur Rahman
 * @description The Play page's "Your instrument" panel: whether a MIDI instrument is connected,
 * shown as a lit status field, with the Connect button until it is, the instruments found, and
 * (on the Takes view) a monitor of the notes you hold. Exports InstrumentPanel and useMidiReady.
 *
 * It reads the same `useMidiInput` store as the control bar's MIDI menu, and connects with the
 * same `connectMidi`, so the two always agree.
 */
'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { Button, Panel } from '@/components/v3';
import { PLAY_COPY as C, PLAY_VIEW_COPY as V } from '@/content/play';
import { INSTRUMENT_STATUS } from '@/content/instrument';
import { connectMidi, midiSupported } from '@/lib/midiConnection';
import { activeMidiDevice, useMidiInput } from '@/store/midiInput';
import { useTransport } from '@/store/transport';
import { SCALES } from '@/theory/scales';
import { midiLabel, noteNameInKey } from '@/theory/notes';

const noSubscribe = () => () => {};

/** True in a browser that can read MIDI instruments. False on the server's first guess too. */
export function useMidiSupported(): boolean {
  return useSyncExternalStore(noSubscribe, midiSupported, () => true);
}

/** True once MIDI is allowed and at least one instrument is plugged in. */
export function useMidiReady(): boolean {
  return useMidiInput((s) => s.status === 'ready' && s.devices.length > 0);
}

type Tone = 'on' | 'wait' | 'off' | 'bad';

const LED: Record<Tone, string> = {
  on: 'bg-green shadow-[0_0_6px_var(--color-green)]',
  wait: 'bg-amber',
  off: 'bg-faint/60',
  bad: 'bg-orange',
};

/** The notes you hold, named in the transport's key, in a recessed display of a fixed height. */
function Monitor() {
  const held = useMidiInput((s) => s.held);
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const scale = SCALES[scaleIndex] ?? SCALES[0]!;
  const names = held.map((n) => midiLabel(n, noteNameInKey(n, root, scale.intervals)));
  return (
    <div className="flex h-[96px] flex-none flex-col rounded border border-line bg-lcd px-3 py-2.5 shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]">
      <span className="v3-lcd-label">{V.monitor}</span>
      <p
        aria-live="polite"
        className={`flex flex-1 flex-wrap content-center items-center gap-x-2.5 gap-y-1 font-mono text-[18px] font-semibold tabular-nums ${
          names.length ? 'text-ink' : 'text-faint'
        }`}
      >
        {names.length
          ? names.map((n, i) => (
              <span key={i} className="whitespace-nowrap">
                {n}
              </span>
            ))
          : V.monitorIdle}
      </p>
    </div>
  );
}

/**
 * The connection, at a glance: a lit dot and a word in a recessed field ("Connected", "Not
 * connected"…), then what to do next. `monitor` adds the held-notes display, a fixed 96px: a
 * stretched panel keeps its spare height at the bottom instead of growing the display.
 */
export function InstrumentPanel({
  grow = false,
  monitor = false,
  children,
}: {
  grow?: boolean;
  monitor?: boolean;
  /** Extra settings that belong with the instrument, such as its key. Shown above the monitor. */
  children?: ReactNode;
}) {
  const supported = useMidiSupported();
  const status = useMidiInput((s) => s.status);
  const devices = useMidiInput((s) => s.devices);
  const deviceId = useMidiInput((s) => s.deviceId);
  const active = activeMidiDevice({ devices, deviceId });

  const ready = status === 'ready';
  const tone: Tone = !supported
    ? 'off'
    : ready
      ? devices.length > 0
        ? 'on'
        : 'wait'
      : status === 'asking'
        ? 'wait'
        : status === 'denied'
          ? 'bad'
          : 'off';
  const word = !supported
    ? V.unavailable
    : ready && devices.length === 0
      ? V.state.empty
      : V.state[status];

  return (
    <Panel
      title={V.instrument}
      color="var(--color-lime)"
      className={grow ? undefined : 'flex-none'}
      grow={grow}
      scroll={grow}
    >
      <div
        role="status"
        data-testid="midi-status"
        data-state={tone}
        className="flex items-center gap-2.5 rounded border border-line bg-lcd px-3 py-2 shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]"
      >
        <span aria-hidden="true" className={`size-2.5 flex-none rounded-full ${LED[tone]}`} />
        <span className="flex min-w-0 flex-col">
          <span className="v3-lcd-label">{V.midi}</span>
          <span className="truncate text-[14px] font-semibold text-ink">{word}</span>
        </span>
      </div>

      {!supported ? (
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{C.unsupported}</p>
      ) : !ready ? (
        <>
          <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{C.connectIntro}</p>
          <Button
            variant="primary"
            className="self-start"
            disabled={status === 'asking'}
            onClick={() => void connectMidi()}
          >
            {C.connect}
          </Button>
          {status === 'denied' ? (
            <p className="text-[13.5px] leading-relaxed text-pretty text-orange">
              {INSTRUMENT_STATUS.denied}
            </p>
          ) : null}
        </>
      ) : devices.length === 0 ? (
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{C.noDevices}</p>
      ) : (
        <div className="flex flex-col gap-1">
          <span className="v3-label">{V.listening}</span>
          <p className="text-[14px] font-medium text-ink">
            {active ? active.name : V.allInstruments}
          </p>
          {!active ? (
            <p className="text-[13px] text-dim">{devices.map((d) => d.name).join(', ')}</p>
          ) : null}
        </div>
      )}

      {children}
      {monitor ? <Monitor /> : null}
    </Panel>
  );
}
