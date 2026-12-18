/**
 * @file src/content/sampling.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/sampling.ts`: inline links match their text and point
 * at real views, old section anchors map to views that exist, and the Robot vocals copy marks
 * Suite-only devices with a Standard route.
 */

import { describe, expect, it } from 'vitest';
import {
  ACAPELLA_SOURCES,
  CHOP_TIPS,
  HOOK_MOVES,
  ROBOT_VOCALS,
  SAMPLING_OLD_ANCHORS,
  SAMPLING_TIPS,
  VOCAL_TIPS,
} from './sampling';
import { NAV_ITEMS } from './site';

const views = NAV_ITEMS.find((p) => p.href === '/sampling')!.views.map((v) => v.id);

describe('sampling content', () => {
  it('every inline link phrase appears in its text', () => {
    for (const item of [
      ...ACAPELLA_SOURCES.map((s) => ({ text: s.body, link: s.link })),
      ...[...SAMPLING_TIPS, ...CHOP_TIPS, ...VOCAL_TIPS, ...HOOK_MOVES].map((t) => ({
        text: t.body,
        link: t.link,
      })),
    ])
      if (item.link) expect(item.text).toContain(item.link.match);
  });

  it('links to this page open a view that exists', () => {
    const own = ACAPELLA_SOURCES.flatMap((s) => (s.link ? [s.link.href] : [])).filter((h) =>
      h.startsWith('/sampling'),
    );
    expect(own).toEqual(['/sampling?view=vocals']);
    for (const h of own) expect(views).toContain(h.split('=')[1]);
  });

  it('sends every old section anchor to a view that exists', () => {
    for (const id of Object.values(SAMPLING_OLD_ANCHORS)) expect(views).toContain(id);
  });

  it('gives a Standard route wherever the robot vocals copy names a Suite-only device', () => {
    const all = [
      ...ROBOT_VOCALS.vocoder,
      ...ROBOT_VOCALS.machine,
      ...ROBOT_VOCALS.pitch,
      ...ROBOT_VOCALS.recipe,
    ]
      .map((s) => `${s.lead} ${s.text}`)
      .join(' ');
    expect(all).toContain('Wavetable is Suite only; Analog and Drift work in Standard');
    expect(all).toContain('Roar is Suite only; Redux works in Standard');
  });
});
