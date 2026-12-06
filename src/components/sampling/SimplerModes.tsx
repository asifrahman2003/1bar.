/**
 * @file src/components/sampling/SimplerModes.tsx
 * @author Asifur Rahman
 * @description Simpler's three playback modes as a device panel on the Sampling page. Exports
 * SimplerModes.
 */

import { Panel } from '@/components/ui/Panel';
import { SIMPLER_MODES } from '@/content/sampling';

/** Simpler's three playback modes, as a device panel. */
export function SimplerModes() {
  return (
    <Panel title="Simpler has three modes" color="var(--color-yellow)" meta="My notes">
      <ul className="flex flex-wrap gap-1">
        {SIMPLER_MODES.map((m) => (
          <li
            key={m.name}
            className="flex min-w-0 flex-[1_1_200px] flex-col gap-1 rounded-[4px] bg-raised p-4"
          >
            <span className="font-display text-[22px] font-medium text-amber">{m.name}</span>
            <span className="text-[14px] text-dim">{m.body}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
