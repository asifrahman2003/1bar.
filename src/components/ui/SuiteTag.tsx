/**
 * @file src/components/ui/SuiteTag.tsx
 * @author Asifur Rahman
 * @description Marks devices that need Live 12 Suite. Exports SuiteTag (the small "SUITE" tag) and
 * WithSuiteTags, which tags every Suite-only device named in a string.
 *
 * The device list and each Standard alternative live in src/content/editions.ts.
 */

import { Fragment } from 'react';
import { splitBySuiteDevices, type SuiteOnly } from '@/content/editions';

/** A small "SUITE" tag. The tooltip and screen-reader text name the Live Standard alternative. */
export function SuiteTag({ device }: { device: SuiteOnly }) {
  return (
    <span
      className="relative ml-1 inline-block rounded-[3px] border border-faint px-1 align-[1px] font-mono text-[9.5px] font-bold leading-[14px] tracking-wide text-dim"
      title={`Live Suite only. In Live Standard: ${device.standard}.`}
    >
      SUITE
      <span className="sr-only"> (Live Suite only. In Live Standard: {device.standard}.)</span>
    </span>
  );
}

/** Renders text, tagging every Suite-only device name in it. */
export function WithSuiteTags({ text }: { text: string }) {
  return (
    <>
      {splitBySuiteDevices(text).map((part, i) =>
        typeof part === 'string' ? (
          <Fragment key={i}>{part}</Fragment>
        ) : (
          <Fragment key={i}>
            {part.name}
            <SuiteTag device={part} />
          </Fragment>
        ),
      )}
    </>
  );
}
