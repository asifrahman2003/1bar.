/**
 * @file src/content/arrange.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/arrange.ts`: the Arrange page's call-and-response
 * charts, tension techniques, automation shapes and moves, including a check that the copy names no
 * Suite-only device.
 */

import { describe, expect, it } from 'vitest';
import {
  ARRANGE_OLD_ANCHORS,
  COMBINE,
  COMBINE_LANES,
  PHRASE_VIEWS,
  barRange,
  DRAW_AUTOMATION,
  LIVE_TECHNIQUES,
  MOVES,
  SHAPES,
  SHAPE_GROUPS,
  TECHNIQUES,
  TENSION_ROWS,
  WHAT_TO_AUTOMATE,
} from './arrange';
import { NAV_ITEMS } from './site';
import { splitBySuiteDevices } from './editions';
import { shapePath } from '@/theory/automation';
import { COMBINED_BARS, phraseMelody, phraseParts, sharedBars } from '@/theory/phrase';

describe('call and response charts', () => {
  it('offers 4, 8 and 16 bars, split in half', () => {
    expect(PHRASE_VIEWS.map((v) => v.label)).toEqual(['4 bars', '8 bars', '16 bars']);
    expect(PHRASE_VIEWS.map((v) => v.split)).toEqual(['2 + 2', '4 + 4', '8 + 8']);
  });

  it('keeps the four-bar chart as it was: a call over bars 1 to 2, a response over 3 to 4', () => {
    const four = PHRASE_VIEWS[0]!;
    expect(four.lanes.map((l) => l.name)).toEqual(['Call', 'Response']);
    expect(four.ariaLabel).toBe(
      '4 bars. Call: bars 1 to 2, Asks the question. Response: bars 3 to 4, Answers it.',
    );
  });

  it('never draws a block outside the phrase, and no two blocks in a lane overlap', () => {
    const charts = [
      ...PHRASE_VIEWS.map((v) => ({ bars: v.size as number, lanes: v.lanes })),
      { bars: COMBINED_BARS, lanes: COMBINE_LANES },
    ];
    for (const c of charts)
      for (const lane of c.lanes) {
        let end = 0;
        for (const b of lane.blocks) {
          expect(b.bars, lane.name).toBeGreaterThan(0);
          expect(b.from, lane.name).toBeGreaterThanOrEqual(end);
          end = b.from + b.bars;
        }
        expect(end, lane.name).toBeLessThanOrEqual(c.bars);
      }
  });

  it('marks the new ending where the melody really changes', () => {
    for (const v of PHRASE_VIEWS.slice(1)) {
      const [call, response] = phraseParts(v.size);
      const same = sharedBars(phraseMelody(v.size), call!, response!);
      const ending = v.lanes[1]!.blocks.find((b) => b.accent)!;
      expect(ending.from).toBe(response!.from + same);
      expect(ending.from + ending.bars).toBe(v.size);
      expect(v.ariaLabel).toContain(`${barRange(ending)}, New ending`);
    }
    // The notes under the charts quote these bars.
    expect(PHRASE_VIEWS[1]!.notes[0]).toContain('Bars 7 and 8 are the new ending');
    expect(PHRASE_VIEWS[2]!.notes[0]).toContain('bars 15 and 16 are the new ending');
  });

  it('nests the 16-bar phrase and puts fills at bar 8 and bars 15 to 16', () => {
    const v = PHRASE_VIEWS[2]!;
    expect(v.lanes.map((l) => l.name)).toEqual(['Call', 'Response', 'Inside', 'Fill or gap']);
    expect(v.lanes[2]!.blocks.map((b) => b.text)).toEqual([
      'Call',
      'Response, left open',
      'Call',
      'Response, comes home',
    ]);
    expect(v.lanes[3]!.blocks.map(barRange)).toEqual(['bar 8', 'bars 15 to 16']);
  });

  it('draws the worked example as five lanes and says how to build it in Live', () => {
    expect(COMBINE_LANES.map((l) => l.name)).toEqual(['Lead', 'Answer', 'Bass', 'Drums', 'Fills']);
    expect(COMBINE.ariaLabel).toContain('Bass: bars 1 to 16, Keeps going.');
    expect(COMBINE.inLive.length).toBeGreaterThanOrEqual(5);
    for (const s of COMBINE.inLive) expect(s.body.endsWith('.'), s.lead).toBe(true);
    // Its links point at views of the Arrange page that exist.
    expect(COMBINE.next.links.map((l) => l.href)).toEqual([
      '/arrange?view=tension-and-drops',
      '/arrange?view=tension-and-drops',
      '/arrange?view=automation',
    ]);
    const views = NAV_ITEMS.find((p) => p.href === '/arrange')!.views.map((v) => v.id);
    for (const l of COMBINE.next.links) expect(views).toContain(l.href.split('=')[1]);
  });

  it('sends every old section anchor to a view that exists', () => {
    const views = NAV_ITEMS.find((p) => p.href === '/arrange')!.views.map((v) => v.id);
    for (const id of Object.values(ARRANGE_OLD_ANCHORS)) expect(views).toContain(id);
  });
});

describe('what creates tension', () => {
  it("has the six techniques from the owner's notes, each with what it does", () => {
    expect(TENSION_ROWS.map((r) => r.technique)).toEqual([
      'Riser',
      'Filter automation',
      'Drum rolls',
      'Repeating melody',
      'Removing bass/kick',
      'Brief silence',
    ]);
    for (const r of TENSION_ROWS) expect(r.what.length).toBeGreaterThan(10);
  });

  it('says how to do each one in Live and has an example of each', () => {
    for (const r of TENSION_ROWS) expect(r.how.endsWith('.'), r.technique).toBe(true);
    expect(new Set(TENSION_ROWS.map((r) => r.demo)).size).toBe(TENSION_ROWS.length);
  });
});

it('has one phrasing card, not two', () => {
  expect(TECHNIQUES.filter((c) => /every 8 bars/i.test(c.title))).toHaveLength(1);
});

describe('automation shapes', () => {
  it('keeps the five original shapes and adds more, in three groups', () => {
    const names = SHAPES.map((s) => s.name);
    for (const name of ['Ramp', 'Late rush', 'Snap back', 'Steps', 'Wobble'])
      expect(names).toContain(name);
    expect(names.length).toBeGreaterThanOrEqual(12);
    expect(new Set(names).size).toBe(names.length);
    expect(SHAPE_GROUPS.map((g) => g.title)).toEqual(['Builds', 'Releases and throws', 'Rhythmic']);
    for (const g of SHAPE_GROUPS) expect(g.shapes.length, g.title).toBeGreaterThanOrEqual(4);
  });

  it('draws every shape from its function and describes it', () => {
    for (const s of SHAPES) {
      expect(s.path, s.name).toBe(shapePath(s.fn));
      expect(s.ariaLabel.startsWith(`${s.name}: `), s.name).toBe(true);
      expect(s.ariaLabel, s.name).toMatch(/Starts (low|high|in the middle), ends /);
      expect(s.body.endsWith('.'), s.name).toBe(true);
    }
    // No two shapes share a drawing.
    expect(new Set(SHAPES.map((s) => s.path)).size).toBe(SHAPES.length);
  });

  it('every build ends high', () => {
    const builds = SHAPE_GROUPS.find((g) => g.title === 'Builds')!;
    for (const s of builds.shapes) expect(s.fn(1), s.name).toBeGreaterThan(s.fn(0));
  });
});

describe('automation moves and techniques', () => {
  it('every move names shapes that are on the page', () => {
    const names = new Set(SHAPES.map((s) => s.name));
    expect(MOVES.length).toBeGreaterThanOrEqual(6);
    for (const m of MOVES) {
      expect(m.shapes.length, m.title).toBeGreaterThan(0);
      for (const shape of m.shapes) expect(names.has(shape), `${m.title}: ${shape}`).toBe(true);
      expect(m.target.length, m.title).toBeGreaterThan(3);
    }
  });

  it('marks everything new as added and leaves the notes lesson alone', () => {
    for (const c of [...MOVES, ...LIVE_TECHNIQUES]) expect(c.source, c.title).toBe('added');
    expect(DRAW_AUTOMATION.kicker).toBe('NOTES');
    expect(DRAW_AUTOMATION.steps[0]).toEqual({ lead: 'Press A', body: 'to open automation view.' });
    expect(DRAW_AUTOMATION.steps).toHaveLength(5);
  });

  it('has no repeated titles across the automation cards', () => {
    const titles = [...WHAT_TO_AUTOMATE, ...MOVES, ...LIVE_TECHNIQUES].map((c) => c.title);
    expect(new Set(titles).size).toBe(titles.length);
    expect(LIVE_TECHNIQUES.length).toBeGreaterThanOrEqual(10);
  });

  it('names no Suite-only device, so Live Standard readers can follow', () => {
    for (const c of [...MOVES, ...LIVE_TECHNIQUES]) {
      const parts = splitBySuiteDevices(`${c.title} ${c.body}`);
      expect(
        parts.every((part) => typeof part === 'string'),
        c.title,
      ).toBe(true);
    }
  });
});
