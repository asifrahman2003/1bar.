/**
 * @file src/content/mixPlugins.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/mix.ts`: the plugin guide on the Mix page: its jobs and
 * groups, free picks, maker links (https, makers' own sites only, no prices) and Live device names.
 */

import { describe, expect, it } from 'vitest';
import { suiteOnly } from './editions';
import { PLUGIN_GROUPS, PLUGIN_JOBS, PLUGIN_LIVE_DEVICES, PLUGINS_INTRO } from './mix';

/** Every maker site the guide links to. Each was checked by hand in November 2026. */
const MAKER_HOSTS = [
  'vital.audio',
  'surge-synthesizer.github.io',
  'xferrecords.com',
  'www.arturia.com',
  'asb2m10.github.io',
  'www.native-instruments.com',
  'www.decentsamples.com',
  'www.spectrasonics.net',
  'www.xlnaudio.com',
  'www.tokyodawn.net',
  'www.fabfilter.com',
  'klanghelm.com',
  'kilohearts.com',
  'sonnox.com',
  'www.softube.com',
  'www.soundtoys.com',
  'valhalladsp.com',
  'tal-software.com',
  'www.izotope.com',
  'www.cableguys.com',
  'www.kickstart-plugin.com',
  'www.auburnsounds.com',
  'www.antarestech.com',
  'www.celemony.com',
  'www.techivation.com',
  'loudmax.blogspot.com',
  'youlean.co',
  'www.voxengo.com',
];

/** Suite-only in Live 12, per Ableton's edition comparison. */
const SUITE_DEVICES = ['Operator', 'Wavetable', 'Meld', 'Sampler', 'Roar', 'Hybrid Reverb', 'Echo'];

const allPicks = PLUGIN_JOBS.flatMap((j) => [...j.free, ...j.paid]);

describe('plugin guide', () => {
  it('has between 16 and 20 jobs, each named once', () => {
    expect(PLUGIN_JOBS.length).toBeGreaterThanOrEqual(16);
    expect(PLUGIN_JOBS.length).toBeLessThanOrEqual(20);
    const names = PLUGIN_JOBS.map((j) => j.job);
    expect(new Set(names).size).toBe(names.length);
  });

  it('keeps each group together, in heading order', () => {
    const order = Object.keys(PLUGIN_GROUPS);
    const seen = PLUGIN_JOBS.map((j) => j.group).filter((g, i, a) => a.indexOf(g) === i);
    expect(seen).toEqual(order);
    const indices = PLUGIN_JOBS.map((j) => order.indexOf(j.group));
    expect(indices).toEqual([...indices].sort((a, b) => a - b));
  });

  it('gives every job a free pick or a note on why not, and at most two picks per cell', () => {
    for (const j of PLUGIN_JOBS) {
      expect(j.job.length, j.job).toBeGreaterThan(0);
      expect(j.free.length > 0 || (j.freeNote?.length ?? 0) > 0, j.job).toBe(true);
      expect(j.free.length, j.job).toBeLessThanOrEqual(2);
      expect(j.paid.length, j.job).toBeGreaterThan(0);
      expect(j.paid.length, j.job).toBeLessThanOrEqual(2);
    }
  });

  it('names a maker for every pick and lists no prices', () => {
    for (const p of allPicks) {
      expect(p.maker.length, p.name).toBeGreaterThan(0);
      expect(`${p.name} ${p.note ?? ''}`, p.name).not.toMatch(/[$€£]|\bUSD\b/);
    }
  });

  it('links only to https pages on the makers’ own sites', () => {
    for (const p of allPicks) {
      const url = new URL(p.href);
      expect(url.protocol, p.name).toBe('https:');
      expect(MAKER_HOSTS, `${p.name}: ${url.host}`).toContain(url.host);
    }
  });

  it('uses real Live 12 device names, and every Suite-only one is in editions.ts', () => {
    const known = new Set<string>(PLUGIN_LIVE_DEVICES);
    for (const j of PLUGIN_JOBS) {
      expect(j.live.length > 0 || (j.liveNote?.length ?? 0) > 0, j.job).toBe(true);
      for (const d of j.live) expect(known.has(d.name), d.name).toBe(true);
    }
    for (const name of PLUGIN_LIVE_DEVICES) {
      expect(Boolean(suiteOnly(name)), name).toBe(SUITE_DEVICES.includes(name));
    }
  });

  it('says when it was checked, and that prices change', () => {
    expect(PLUGINS_INTRO.footnote).toContain('Checked in November 2026');
    expect(PLUGINS_INTRO.footnote).toContain("check the maker's page");
  });
});
