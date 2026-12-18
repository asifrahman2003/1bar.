/**
 * @file tests/e2e/notes.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for My notes: the shelves home, each note's own page (outline,
 * sections, keys, Next and read marks), old hash links, highlights and Skim, and that each note's
 * diagrams and tables are labelled and fit a phone.
 */

import { expect, test } from '@playwright/test';

const SHELF_IDS = [
  'make-a-track',
  'sound-design',
  'live-synths',
  'house-and-genres',
  'vocals',
  'audio-basics',
  'audio-engineering',
];

test.describe('My notes', () => {
  test('the home lists seven shelves and opens the path first', async ({ page }) => {
    await page.goto('/notes');
    const shelves = page.locator('[data-slot="browser"]').getByRole('button');
    await expect(shelves).toHaveCount(7);
    await expect(shelves.first()).toHaveAttribute('aria-pressed', 'true');
    const table = page.getByRole('region', { name: 'Notes in Make a track' });
    await expect(table.getByRole('link')).toHaveCount(8);
    await expect(table.getByRole('link').first()).toContainText('Make your first beat');
    await expect(page.getByRole('link', { name: 'Continue: Make your first beat' })).toBeVisible();
  });

  test('picking a shelf shows its notes and keeps it in the URL', async ({ page }) => {
    await page.goto('/notes');
    await page
      .locator('[data-slot="browser"]')
      .getByRole('button', { name: /^Audio basics/ })
      .click();
    const table = page.getByRole('region', { name: 'Notes in Audio basics' });
    await expect(table.getByRole('link')).toHaveCount(10);
    await expect(page).toHaveURL(/\/notes\?shelf=audio-basics$/);
    await page.reload();
    await expect(page.getByRole('region', { name: 'Notes in Audio basics' })).toBeVisible();
  });

  test('a note in the table opens its own page', async ({ page }) => {
    await page.goto('/notes?shelf=sound-design');
    await page
      .getByRole('region', { name: 'Notes in Sound design' })
      .getByRole('link', { name: /Synth basics/ })
      .click();
    await expect(page).toHaveURL(/\/notes\/synth-basics$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synth basics');
    await expect(page.getByRole('img', { name: /ADSR envelope/ })).toBeVisible();
  });

  test('an old /notes#id link opens that note', async ({ page }) => {
    await page.goto('/notes#bassline');
    await expect(page).toHaveURL(/\/notes\/bassline$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bassline');
  });

  test('a note shows its shelf, sections and keys, and Next marks it read', async ({ page }) => {
    await page.goto('/notes/make-your-first-beat');
    const shelf = page.getByRole('navigation', { name: 'Notes in Make a track' });
    await expect(shelf.getByRole('link')).toHaveCount(8);
    await expect(shelf.getByRole('link', { name: /Make your first beat/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const outline = page.getByRole('navigation', { name: 'On this page' });
    await expect(outline.getByRole('link')).toHaveText([
      /Set up/,
      /Draw the pattern/,
      /Customise and loop/,
      /Keys used in this note/,
    ]);
    await expect(page.locator('#draw-the-pattern')).toHaveText('Draw the pattern');
    await expect(
      page.getByRole('table', { name: 'Keys used in Make your first beat' }),
    ).toBeVisible();

    await page.getByRole('link', { name: /Next · step 2 of 8/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'House chords on the 1/16 grid',
    );
    await expect(
      page
        .getByRole('navigation', { name: 'Notes in Make a track' })
        .getByRole('link', { name: /Make your first beat \(read\)/ }),
    ).toBeVisible();
    await page.goto('/notes');
    await expect(page.getByText('1 / 8 read')).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Continue: House chords on the 1/16 grid' }),
    ).toBeVisible();
  });

  test('the last note on a shelf can be marked read', async ({ page }) => {
    await page.goto('/notes/studio-terms');
    const mark = page.getByRole('button', { name: 'Mark as read' });
    await mark.click();
    await expect(page.getByRole('button', { name: '✓ Read' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  const DIAGRAMS = [
    ['what-sound-is', /low note makes one long cycle.*amplitude.*wavelength/],
    ['harmonics-and-timbre', /Four waveforms.*Saw has every harmonic/],
    ['decibels-and-headroom', /Peak meters on a dBFS scale/],
    ['sample-rate-and-bit-depth', /highest frequency a file can store is half its sample rate/],
    ['mono-stereo-and-phase', /Kick, bass, lead vocal and snare sit in the centre/],
    ['mono-stereo-and-phase', /flipped to opposite polarity, they cancel/],
  ] as const;

  for (const [id, name] of DIAGRAMS) {
    test(`the ${id} diagram has a useful label: ${name.source.slice(0, 24)}`, async ({ page }) => {
      await page.goto(`/notes/${id}`);
      await expect(page.getByRole('img', { name })).toBeVisible();
    });
  }

  test('Rebuilding a reference drop has the Time by Carlita example', async ({ page }) => {
    await page.goto('/notes/rebuilding-a-reference-drop');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rebuilding a reference drop');
    await expect(
      page.getByRole('heading', { level: 2, name: 'A worked example: Time by Carlita' }),
    ).toBeVisible();
    await expect(page.getByText(/D♭ \(D♭ F A♭\) → E♭ \(E♭ G B♭\) → B♭m/)).toBeVisible();
    await expect(page.getByText(/♭VI, ♭VII, iv and i/)).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Find the sections by ear' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Reference page' })).toHaveAttribute(
      'href',
      '/reference',
    );
  });

  test('the Reference page links to the worked example', async ({ page }) => {
    await page.goto('/reference');
    const link = page.getByRole('link', { name: 'See the worked example in Notes' });
    await expect(link).toHaveAttribute('href', '/notes/rebuilding-a-reference-drop');
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rebuilding a reference drop');
  });
});

test.describe('My notes: highlights and Skim', () => {
  test('a note shows its highlighted lines', async ({ page }) => {
    await page.goto('/notes/decibels-and-headroom');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Decibels and headroom');
    const marks = page.locator('#note .notes-body mark.hl');
    expect(await marks.count()).toBeGreaterThan(0);
    await expect(
      marks.filter({ hasText: 'Peaks around −12 to −6 dBFS on the input.' }),
    ).toBeVisible();
  });

  test('Skim fades the body, keeps it readable, and is remembered after a reload', async ({
    page,
  }) => {
    await page.goto('/notes/bassline');
    // The hash picks the note only after hydration, so this also waits for the button to work.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bassline');
    const article = page.locator('article#note');
    const skim = page.getByRole('button', { name: 'Skim: show highlights only' });
    await expect(skim).toHaveAttribute('aria-pressed', 'false');
    await expect(article).toHaveAttribute('data-skim', 'false');

    await skim.click();
    await expect(skim).toHaveAttribute('aria-pressed', 'true');
    await expect(article).toHaveAttribute('data-skim', 'true');

    // Plain text fades; the bold lead and the highlight stay at full strength.
    const item = article.locator('.notes-body li', { hasText: 'Follow the chords.' });
    const alpha = (sel: string) =>
      item
        .locator(sel)
        .first()
        .evaluate((el) => {
          const c = getComputedStyle(el).color;
          const m = c.match(/[\d.]+/g) ?? [];
          return m.length === 4 ? Number(m[3]) : 1;
        });
    await page.mouse.move(0, 0);
    await expect.poll(() => alpha('span')).toBeLessThan(0.6);
    expect(await alpha('strong')).toBe(1);
    expect(await alpha('mark.hl')).toBe(1);

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bassline');
    await expect(skim).toHaveAttribute('aria-pressed', 'true');
    await expect(article).toHaveAttribute('data-skim', 'true');

    await skim.click();
    await expect(article).toHaveAttribute('data-skim', 'false');
  });

  for (const width of [375, 390]) {
    test(`no horizontal overflow at ${width} with Skim on`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/notes/audio-effects-by-job');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Audio effects by job');
      await page.getByRole('button', { name: 'Skim: show highlights only' }).click();
      await expect(page.locator('article#note')).toHaveAttribute('data-skim', 'true');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('My notes: Synth basics diagrams', () => {
  const SYNTH_DIAGRAMS = [
    /Amplitude is the height of a waveform.*whisper.*jet engine.*altitude/,
    /a 1 Hz wave makes one cycle and a 20 Hz wave makes twenty cycles/,
    /low-pass filter passes everything below.*strainer/,
    /same frequency and the same amplitude.*different timbre/,
    /An envelope wraps around a sound.*brightness/,
    /An LFO swings about once a second, too slow to hear/,
    /Sources make movement.*Destinations are the knobs that get moved/,
    /Each key, black or white, is one half-step above/,
    /^Sine wave, two cycles/,
  ] as const;

  test('the synth concept diagrams have useful labels', async ({ page }) => {
    await page.goto('/notes/synth-basics');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synth basics');
    for (const name of SYNTH_DIAGRAMS) {
      await expect(page.getByRole('img', { name })).toBeVisible();
    }
    for (const name of ['Sine', 'Square', 'Sawtooth', 'Triangle']) {
      await expect(page.getByRole('button', { name: `Hear it: ${name}` })).toBeVisible();
    }
  });

  test('the Tremolo, Vibrato and Wobble buttons toggle without page errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/notes/synth-basics');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synth basics');
    const buttons = ['Tremolo', 'Vibrato', 'Wobble'].map((n) =>
      page.getByRole('button', { name: `Hear it: ${n}` }),
    );
    for (const b of buttons) await expect(b).toHaveAttribute('aria-pressed', 'false');

    const [tremolo, vibrato, wobble] = buttons;
    await tremolo!.click();
    await expect(tremolo!).toHaveAttribute('aria-pressed', 'true');
    // Starting another stops the first: one demo at a time.
    await vibrato!.click();
    await expect(vibrato!).toHaveAttribute('aria-pressed', 'true');
    await expect(tremolo!).toHaveAttribute('aria-pressed', 'false');
    // Pressing again stops it.
    await vibrato!.click();
    await expect(vibrato!).toHaveAttribute('aria-pressed', 'false');
    // Left alone, a demo ends by itself after about two seconds.
    await wobble!.click();
    await expect(wobble!).toHaveAttribute('aria-pressed', 'true');
    await expect(wobble!).toHaveAttribute('aria-pressed', 'false', { timeout: 5000 });

    await page.getByRole('button', { name: 'Hear it: Sawtooth' }).click();
    expect(errors).toEqual([]);
  });

  for (const width of [375, 390]) {
    test(`Synth basics has no horizontal overflow at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/notes/synth-basics');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synth basics');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const wide = await page
        .locator('#note section')
        .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).length);
      expect(wide).toBe(0);
    });
  }
});

test.describe('My notes: Skim keeps diagram titles and buttons', () => {
  test('in Skim, Hear it buttons and diagram titles stay at full strength', async ({ page }) => {
    await page.goto('/notes/synth-basics');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synth basics');
    await expect(page.locator('#note .notes-body mark.hl').first()).toBeVisible();
    await page.getByRole('button', { name: 'Skim: show highlights only' }).click();
    await expect(page.locator('article#note')).toHaveAttribute('data-skim', 'true');
    await page.mouse.move(0, 0);

    // Multiplies the opacity of the element and every ancestor up to the article.
    const strength = (el: Element) => {
      let o = 1;
      for (let n: Element | null = el; n && n.id !== 'note'; n = n.parentElement) {
        o *= Number(getComputedStyle(n).opacity);
      }
      return o;
    };
    const button = page.getByRole('button', { name: 'Hear it: Sawtooth' });
    await expect.poll(() => button.evaluate(strength)).toBe(1);
    const title = page.locator('#note .notes-body section .label', {
      hasText: 'Oscillators · four voices',
    });
    expect(await title.evaluate(strength)).toBe(1);
    // The drawing beside them fades.
    const wave = page.getByRole('img', { name: /^Sawtooth wave, two cycles/ });
    await expect.poll(() => wave.evaluate(strength)).toBeLessThan(0.6);

    await button.click();
    await page.getByRole('button', { name: 'Skim: show highlights only' }).click();
    await expect(page.locator('article#note')).toHaveAttribute('data-skim', 'false');
  });
});

test.describe('My notes: drawings are exact', () => {
  test('square and saw waves have truly vertical edges and no stray edge', async ({ page }) => {
    await page.goto('/notes/synth-basics');
    const square = await page
      .getByRole('img', { name: /^Square wave, two cycles/ })
      .locator('path')
      .nth(1)
      .getAttribute('d');
    expect(square).toBe('M0 14 L100 14 L100 106 L200 106 L200 14 L300 14 L300 106 L400 106');
    const saw = await page
      .getByRole('img', { name: /^Sawtooth wave, two cycles/ })
      .locator('path')
      .nth(1)
      .getAttribute('d');
    expect(saw).toBe('M0 106 L200 14 L200 106 L400 14');
  });

  test('the Hear it buttons line up along the bottom of their cards', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/notes/synth-basics');
    for (const names of [
      ['Sine', 'Square', 'Sawtooth', 'Triangle'],
      ['Tremolo', 'Vibrato', 'Wobble'],
    ]) {
      // Cards may wrap onto two rows; in every card the button sits the same distance from the
      // card's bottom edge.
      const gaps: number[] = [];
      for (const n of names) {
        gaps.push(
          await page.getByRole('button', { name: `Hear it: ${n}` }).evaluate((el) => {
            const card = el.closest('[role="img"] > *') ?? el;
            return Math.round(
              card.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom,
            );
          }),
        );
      }
      expect(new Set(gaps).size, names.join(', ')).toBe(1);
    }
  });
});

test.describe('My notes: every note has a drawing', () => {
  /** One phrase from the description of the drawing in each note that used to be text only. */
  const DRAWINGS: Record<string, RegExp> = {
    'make-your-first-beat': /kick is on every beat.*open hat/,
    'house-chords': /root C3 at the bottom.*octave up at C4/,
    bassline: /bass plays the same rhythm in both bars.*velocity/,
    'sampling-with-simpler': /Classic maps the sample.*1-Shot.*Slice/,
    'arranging-loops': /intro is the melody alone.*breakdown is stripped down/,
    'vocals-with-effects': /Auto Shift is the first device/,
    'mixing-and-automation': /high-pass filter.*threshold.*start point to an end point/,
    'saving-exporting-playing-live': /Collect All and Save.*each become their own audio file/,
    'audio-effects-by-job': /drops sharply each time the kick hits.*sidechain input/,
    'phrasing-and-production-order': /four phrases of eight.*build-up/,
    'rebuilding-a-reference-drop': /low-pass at about 150 hertz.*low-cut at about 200 hertz/,
    'audio-file-formats': /about 16 megabytes.*about 7\.9 megabytes.*about 2\.4 megabytes/,
    'audio-vs-midi': /audio clip shows a waveform.*MIDI clip shows notes on a grid/,
    'latency-and-buffer-size':
      /64 samples is about 1\.3 milliseconds.*1024 samples is about 21\.3 milliseconds/,
    'listening-and-monitoring': /triangle with equal sides.*tweeter is level with your ear/,
  };

  test('each of the fifteen has one, described for screen readers', async ({ page }) => {
    for (const [id, name] of Object.entries(DRAWINGS)) {
      await page.goto(`/notes/${id}`);
      await expect(page.locator('#note').getByRole('img', { name }), id).toBeVisible();
    }
  });

  test('all fifty-three notes have at least one drawing', async ({ page }) => {
    // Walks every note in turn, so it needs longer than the default.
    test.setTimeout(180_000);
    const hrefs: string[] = [];
    for (const shelf of SHELF_IDS) {
      await page.goto(`/notes?shelf=${shelf}`);
      const links = page.locator('section[aria-label^="Notes in"] a');
      await expect(links.first()).toBeVisible();
      hrefs.push(...(await links.evaluateAll((els) => els.map((a) => a.getAttribute('href')!))));
    }
    expect(new Set(hrefs).size).toBe(53);
    for (const href of hrefs) {
      await page.goto(href);
      const drawings = page.locator('#note .notes-body > section');
      expect(await drawings.count(), href).toBeGreaterThan(0);
    }
  });

  for (const width of [375, 390]) {
    test(`the new drawings fit a ${width}px phone`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const id of Object.keys(DRAWINGS)) {
        await page.goto(`/notes/${id}`);
        await expect(page.locator('#note .notes-body > section').first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, id).toBeLessThanOrEqual(0);
        const wide = await page
          .locator('#note section')
          .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).length);
        expect(wide, id).toBe(0);
      }
    });
  }
});

test.describe('My notes: the study guides', () => {
  test('MasterBar: the meters, the loudness windows and correlation are drawn', async ({
    page,
  }) => {
    await page.goto('/notes/masterbar-meters');
    const note = page.locator('#note');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'MasterBar: reading the meter bar',
    );
    await expect(note.getByRole('img', { name: /Five meters in a row/ })).toBeVisible();
    await expect(
      note.getByRole('img', { name: /Momentary looks at the last 400 milliseconds.*PSR/ }),
    ).toBeVisible();
    await expect(
      note.getByRole('img', { name: /correlation plus one.*cancels in mono/ }),
    ).toBeVisible();
    // The five meters are listed in the order they sit on the bar.
    await expect(note.getByRole('listitem').filter({ hasText: /^[1-5] · / })).toHaveText([
      /Spectrum analyzer/,
      /Spectrogram/,
      /Oscilloscope/,
      /Stereo imager/,
      /Loudness meter/,
    ]);
    await expect(note.getByRole('link', { name: 'Finishing and mastering' })).toHaveAttribute(
      'href',
      '/master',
    );
  });

  test('your own drums: each drum can be heard, and the rack is drawn', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/notes/make-your-own-drums');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make your own drum sounds');
    for (const drum of ['Kick', 'Snare', 'Clap', 'Closed hat', 'Open hat', 'Shaker', 'Perc']) {
      await expect(page.getByRole('img', { name: new RegExp(`^${drum}: `) })).toBeVisible();
      await page.getByRole('button', { name: `Hear it: ${drum}` }).click();
    }
    // The drawing states the numbers the sound is made from.
    await expect(
      page.getByRole('img', { name: /^Kick: sine, 150 falling to 45 hz/ }),
    ).toBeVisible();
    await expect(
      page.getByRole('img', { name: /closed hat and the open hat are in the same choke group/ }),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('EDM genres: the tempo chart and the six drum patterns are drawn', async ({ page }) => {
    await page.goto('/notes/edm-genres');
    const note = page.locator('#note');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('EDM genres');
    await expect(
      note.getByRole('img', { name: /House 115 to 130.*Drum and bass 160 to 180/ }),
    ).toBeVisible();
    await expect(
      note.getByRole('img', { name: /Trance, 138 BPM: kick on steps 1, 5, 9, 13/ }),
    ).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Notes in House and genres' })).toBeVisible();
  });

  test('arranging: song shapes for six genres, pop marked as from the notes', async ({ page }) => {
    await page.goto('/notes/arranging-loops');
    const shapes = page
      .locator('#note')
      .getByRole('img', { name: /Pop, 64 bars.*House and tech house, 208 bars.*Trance, 176 bars/ });
    await expect(shapes).toBeVisible();
    await expect(shapes.getByText('Notes', { exact: true })).toHaveCount(1);
  });

  for (const width of [375, 390]) {
    test(`the study guides fit a ${width}px phone`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const id of [
        'masterbar-meters',
        'make-your-own-drums',
        'edm-genres',
        'arranging-loops',
      ]) {
        await page.goto(`/notes/${id}`);
        await expect(page.locator('#note .notes-body > section').first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, id).toBeLessThanOrEqual(0);
        const wide = await page
          .locator('#note section')
          .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).length);
        expect(wide, id).toBe(0);
      }
    });
  }
});

test.describe('My notes: What Live Suite adds', () => {
  test('maps and explains every Suite device, with the Standard route', async ({ page }) => {
    await page.goto('/notes/when-you-get-suite');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What Live Suite adds');
    const note = page.locator('#note');
    await expect(
      note.getByRole('img', { name: /grouped by job.*Roar, in Standard use/ }),
    ).toBeVisible();
    for (const device of ['Roar', 'Meld', 'Wavetable', 'Operator', 'Granulator III', 'Echo']) {
      // The device's card, not a list step that happens to name it.
      const card = note
        .getByRole('listitem')
        .filter({ hasText: 'Try first.' })
        .filter({ has: page.getByText(device, { exact: true }) })
        .last();
      await expect(card).toContainText('Try first.');
      await expect(card).toContainText('In Standard');
    }
    await expect(note.getByRole('listitem').filter({ hasText: 'Try first.' })).toHaveCount(11);
  });
});

// The Synths page's four device panels are checked in synths.spec.ts.

test.describe('My notes: Audio engineering', () => {
  const DRAWINGS: Record<string, RegExp> = {
    'signal-flow': /insert devices one after another.*send knob copies/,
    'eq-in-depth': /high-pass cuts everything below about 100 hertz/,
    compression: /4 to 1 a quarter.*infinity to 1, a limiter/,
    'reverb-and-delay': /pre-delay.*early reflections.*dotted eighth/,
    'saturation-and-distortion': /Soft saturation.*Hard clipping/,
    'masking-and-space': /kick and a bass.*dip carved out/,
    'recording-basics': /Cardioid is heart-shaped/,
    'levels-and-loudness': /peak level of one track at five stages/,
    'phase-mics-and-stereo': /1 millisecond late, seen at three frequencies/,
    'recording-sessions': /Three takes of the same four vocal lines/,
    'studio-terms': /studio terms sorted by the stage/,
  };

  test('is a shelf of eleven notes, each with its drawing', async ({ page }) => {
    for (const [id, name] of Object.entries(DRAWINGS)) {
      await page.goto(`/notes/${id}`);
      await expect(page.locator('#note').getByRole('img', { name }), id).toBeVisible();
    }
    const group = page.getByRole('navigation', { name: 'Notes in Audio engineering' });
    await expect(group.getByRole('link')).toHaveCount(11);
    // The EQ note also maps the frequency bands: the same seven as the Synths page.
    await page.goto('/notes/eq-in-depth');
    await expect(
      page.getByRole('img', { name: /Sub, 20 to 60 hertz.*Air, 6k to 20k hertz/ }),
    ).toBeVisible();
  });

  for (const width of [375, 390]) {
    test(`the engineering drawings fit a ${width}px phone`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const id of Object.keys(DRAWINGS)) {
        await page.goto(`/notes/${id}`);
        await expect(page.locator('#note .notes-body > section').first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, id).toBeLessThanOrEqual(0);
      }
    });
  }
});

test.describe('My notes: EQ in depth', () => {
  // Every drawing in the note, by what its label says. The numbers in the labels are computed
  // from the filter maths, so a changed curve changes the name.
  const EQ_DRAWINGS: RegExp[] = [
    /Six EQ shapes.*high-pass cuts everything below about 100 hertz/,
    /A parametric EQ display with eight bands.*Eight numbered dots.*the summed curve reads minus 2\.8 dB/,
    /Q 1\.4 is about 1\.0 octaves wide.*48 dB per octave is 48 dB down one octave below.*Q 5 reads plus 14 dB at the cutoff/,
    /Starting points for a high-pass filter/,
    /seven bands on a log axis\. Sub, 20 to 60 hertz.*Air, 6k to 20k hertz.*Too much: hissy/,
    /16 parts of an electronic track.*Kick: fundamental 45 to 70 hertz.*A, 40 to 100 hertz: Kick and sub bass/,
    /schematic of EQ Eight with twelve numbered parts.*9, Adapt\. Q: Raises the Q/,
    /eight filter types in EQ Eight's chooser.*Low cut 48, marked times 4.*band 8, High cut 12, off/,
    // The six worked settings share one drawing with a part picker: it opens on the kick.
    /EQ settings for the kick.*Band 3: bell, at 300 hertz, minus 4 dB, Q 1\.4/,
  ];

  test('has every drawing, each under its own heading', async ({ page }) => {
    await page.goto('/notes/eq-in-depth');
    const note = page.locator('#note');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('EQ in depth');
    for (const name of EQ_DRAWINGS) {
      await expect(note.getByRole('img', { name }), String(name)).toHaveCount(1);
    }
    await expect(note.locator('.notes-body > section')).toHaveCount(EQ_DRAWINGS.length);
    for (const heading of [
      'Reading the display',
      'Q and slope',
      'The seven bands',
      'Where to put what',
      'EQ Eight, control by control',
      'What EQ costs',
      'Six worked examples',
    ]) {
      await expect(
        note.getByRole('heading', { level: 2, name: heading, exact: true }),
      ).toBeVisible();
    }
  });

  test('the worked example lists its bands in the order of the dots', async ({ page }) => {
    await page.goto('/notes/eq-in-depth');
    const figure = page.locator('#note').getByRole('region', { name: 'Worked examples' });
    await figure.scrollIntoViewIfNeeded();
    await expect(figure).toContainText('Low cut 12');
    await expect(figure).toContainText('3.5 kHz');
    // The kick's four bands are four switches, in the order of the dots.
    const switches = figure.getByRole('group', { name: 'Band switches' }).getByRole('button');
    await expect(switches).toHaveCount(4);
    await expect(switches.nth(2)).toHaveAccessibleName('Band 3: Bell at 300 Hz');
  });

  for (const width of [375, 390]) {
    test(`fits a ${width}px phone, drawing by drawing`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/notes/eq-in-depth');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('EQ in depth');
      const figures = page.locator('#note .notes-body > section');
      await expect(figures).toHaveCount(EQ_DRAWINGS.length);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      // No drawing is wider than the screen, and nothing inside one sticks out of it.
      const wide = await figures.evaluateAll(
        (sections, max) =>
          sections
            .filter(
              (s) => s.getBoundingClientRect().right > max + 0.5 || s.scrollWidth > s.clientWidth,
            )
            .map((s) => s.getAttribute('aria-label')),
        width,
      );
      expect(wide).toEqual([]);
    });
  }
});

test.describe('My notes: studio terms', () => {
  // Every term asked for has its own drawing, found by its label in the note that explains it.
  const TERMS: [note: string, drawing: RegExp][] = [
    ['levels-and-loudness', /peak level of one track at five stages/],
    ['levels-and-loudness', /Three recordings on a dBFS scale/],
    ['levels-and-loudness', /Eight sung words/],
    ['levels-and-loudness', /equal-loudness curves, from ISO 226/],
    ['levels-and-loudness', /samples, four per cycle/],
    ['levels-and-loudness', /Without dither, each point is rounded/],
    ['phase-mics-and-stereo', /1 millisecond late, seen at three frequencies/],
    ['phase-mics-and-stereo', /teeth of a comb/],
    ['phase-mics-and-stereo', /Two singers, each with a mic/],
    ['phase-mics-and-stereo', /bass boost of a cardioid mic at three distances/],
    ['phase-mics-and-stereo', /Mid is left plus right, halved/],
    ['recording-sessions', /Three takes of the same four vocal lines/],
    ['recording-sessions', /filled with room tone/],
    ['recording-sessions', /through a reamp box, into a real amp/],
    ['recording-sessions', /after ringing out the room/],
    ['eq-in-depth', /Starting points for a high-pass filter/],
    ['compression', /fast attack of 1 millisecond/],
    ['compression', /very hard compressor, so the tails are almost as loud/],
    ['compression', /sidechain/i],
    ['reverb-and-delay', /pre-delay, a 1\/32 note at 120 BPM/],
    ['masking-and-space', /kick and a bass.*dip carved out/],
  ];

  test('every term has its drawing', async ({ page }) => {
    for (const [id, name] of TERMS) {
      await page.goto(`/notes/${id}`);
      await expect(
        page.locator('#note').getByRole('img', { name }).first(),
        `${id}: ${name}`,
      ).toBeVisible();
    }
  });

  test('the A to Z links open the note that explains each term', async ({ page }) => {
    await page.goto('/notes/studio-terms');
    await page
      .locator('#note')
      .getByRole('link', { name: 'Phase, mics and stereo' })
      .first()
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Phase, mics and stereo');
  });
});

test.describe('My notes: the Packs in Live Suite', () => {
  test('maps every pack and says what each one is for', async ({ page }) => {
    await page.goto('/notes/suite-packs');
    await expect(
      page.locator('#note').getByRole('img', { name: /All 48 packs grouped by job/ }),
    ).toBeVisible();
    const drums = page.locator('#note').getByRole('region', { name: 'Drums and percussion' });
    await expect(drums.getByRole('listitem')).toHaveCount(8);
    await expect(page.locator('#note').getByText('Use it for.')).toHaveCount(48);
  });

  for (const width of [375, 390]) {
    test(`fits a ${width}px phone`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/notes/suite-packs');
      await expect(page.locator('#note .notes-body > section').first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('My notes: Live 13', () => {
  test('shows where the release is and a card per feature', async ({ page }) => {
    await page.goto('/notes/live-13');
    const note = page.locator('#note');
    await expect(note.getByRole('img', { name: /Three steps: announced on/ })).toBeVisible();
    await expect(note.getByRole('region', { name: 'Mixing' }).getByRole('listitem')).toHaveCount(4);
    await note.getByRole('link', { name: 'Make your own drum sounds' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make your own drum sounds');
  });

  for (const width of [375, 390]) {
    test(`fits a ${width}px phone`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/notes/live-13');
      await expect(page.locator('#note .notes-body > section').first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('My notes: tension, pads and speech', () => {
  // Every drawing in the three study guides, found by its label.
  const DRAWINGS: [note: string, drawing: RegExp][] = [
    ['tension-and-drops', /four bars of breakdown, eight bars of build and four bars of drop/],
    [
      'tension-and-drops',
      /Bar 1 has 4 hits, 1\/4 notes.*Bar 4 has 32 hits, 1\/32 notes.*60 hits in all/,
    ],
    ['tension-and-drops', /On beat 4, position 8\.4, everything stops/],
    ['tension-and-drops', /Steps 15 and 16 are empty in every lane/],
    ['pads-and-atmosphere', /The pad takes 0\.8 seconds to swell.*1\.6 seconds to fade/],
    ['pads-and-atmosphere', /^Three volume envelopes.*The lead also starts at once/],
    [
      'pads-and-atmosphere',
      /close position: A2, C3, E3, G3.*giving A1, E3, G3, C4.*E3, C4 are held/,
    ],
    ['pads-and-atmosphere', /high-pass at 250 hertz.*pad is out at the two sides/],
    ['speech-and-found-sound', /1, Get:.*2, Clean:.*3, Fit:.*4, Sit:/],
    ['speech-and-found-sound', /delay throw repeats that last word on every beat/],
    ['speech-and-found-sound', /high-pass filter at 300 hertz.*low-pass filter at 3 kilohertz/],
  ];

  test('every drawing is there', async ({ page }) => {
    for (const [id, name] of DRAWINGS) {
      await page.goto(`/notes/${id}`);
      await expect(
        page.locator('#note').getByRole('img', { name }),
        `${id}: ${name}`,
      ).toBeVisible();
    }
  });

  test('each note sits in its group and links to the others', async ({ page }) => {
    await page.goto('/notes/speech-and-found-sound');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Speech, clips and found sound',
    );
    const list = page.getByRole('navigation', { name: 'Notes in Vocals' });
    await expect(list.getByRole('link')).toHaveCount(2);
    // The rights come before anything else in the note.
    await expect(page.locator('#note .notes-body h2').first()).toHaveText('Rights first');
    await page
      .locator('#note .notes-body')
      .getByRole('link', { name: 'Tension, drops and space' })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tension, drops and space');
    await page
      .locator('#note .notes-body')
      .getByRole('link', { name: 'Speech, clips and found sound' })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Speech, clips and found sound',
    );
    await page
      .locator('#note .notes-body')
      .getByRole('link', { name: 'Pads and atmosphere' })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pads and atmosphere');
  });

  for (const width of [375, 390]) {
    test(`fit a ${width}px phone`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const id of ['tension-and-drops', 'pads-and-atmosphere', 'speech-and-found-sound']) {
        await page.goto(`/notes/${id}`);
        await expect(page.locator('#note .notes-body > section').first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, id).toBeLessThanOrEqual(0);
        const clipped = await page
          .locator('#note .notes-body > section [role="img"]')
          .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).length);
        expect(clipped, id).toBe(0);
      }
    });
  }
});

test.describe("My notes: Live's synths", () => {
  // The main drawings of each note in the group, found by their labels.
  const DRAWINGS: [note: string, drawing: RegExp][] = [
    [
      'choosing-a-live-synth',
      /eight synthesizers grouped by kind of synthesis.*Operator, in Live Suite only/,
    ],
    [
      'choosing-a-live-synth',
      /Which Live synth to reach for, by job.*order to learn them in: 1, Drift; 2, Analog; 3, Operator; 4, Wavetable; 5, Meld/,
    ],
    ['drift', /How sound flows through Drift.*Env 2 \/ Cyc moves/],
    ['drift', /switched to the Cycling Envelope/],
    ['analog', /four quick ways to join them.*Series: Osc1 \+ 2 into Fil1 into Fil2 into Amp2/],
    ['operator', /Three of Operator's eleven algorithms.*Two pairs: B bends A and D bends C/],
    ['operator', /the carrier, being bent by a second sine at twice its frequency/],
    ['wavetable', /a stack of 9 single-cycle waves.*wavetable position/],
    [
      'wavetable',
      /three ways to route the oscillators.*Split: Osc 1 into Filter 1, and Osc 2 into Filter 2/,
    ],
    ['meld', /two complete synths, engine A and engine B.*Drive, then the Limit switch/],
    ['collision', /How sound flows through Collision.*Resonator 1, Resonator 2/],
    ['collision', /1 > 2 · in series: Mallet \+ Noise into Resonator 1 into Resonator 2/],
    ['collision', /seven resonator types.*Beam:.*Tube:/],
    ['tension-strings', /four exciter types.*Bow:.*Plectrum:/],
    ['electric', /How sound flows through Electric.*First Hammer.*Then Fork: Tine, Tone/],
    ['synth-words', /same filter at three resonance settings.*24 decibel per octave/],
    ['synth-words', /^Graph of a high cut, also called a low-pass filter, at 991 hertz/],
    ['synth-words', /Two piano rolls of one bar each.*at least 3 voices.*it needs 6/],
    ['synth-words', /one note played with 1, 3, 7 unison voices.*It is still one note each time/],
  ];

  test('every drawing is there', async ({ page }) => {
    test.setTimeout(60_000);
    for (const [id, name] of DRAWINGS) {
      await page.goto(`/notes/${id}`);
      await expect(
        page.locator('#note').getByRole('img', { name }),
        `${id}: ${name}`,
      ).toBeVisible();
    }
  });

  // Each synth note links to the device's guide page; the guide itself lives only there.
  const GUIDES: [note: string, device: string, slug: string][] = [
    ['drift', 'Drift', 'drift'],
    ['analog', 'Analog', 'analog'],
    ['operator', 'Operator', 'operator'],
    ['wavetable', 'Wavetable', 'wavetable'],
    ['meld', 'Meld', 'meld'],
    ['collision', 'Collision', 'collision'],
    ['tension-strings', 'Tension', 'tension'],
    ['electric', 'Electric', 'electric'],
  ];

  test('every synth note links to its device guide instead of repeating it', async ({ page }) => {
    test.setTimeout(60_000);
    for (const [id, device, slug] of GUIDES) {
      await page.goto(`/notes/${id}`);
      const note = page.locator('#note');
      await expect(
        note.getByRole('link', { name: new RegExp(`Open the ${device} guide`) }),
        id,
      ).toHaveAttribute('href', `/devices/${slug}`);
      await expect(note.getByRole('list', { name: /^Every part of / }), id).toHaveCount(0);
      await expect(note.getByRole('img', { name: /^(A map|A drawing) of/ }), id).toHaveCount(0);
    }
  });

  test('is a shelf of ten notes, and its notes link to each other', async ({ page }) => {
    await page.goto('/notes/choosing-a-live-synth');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choosing a Live synth');
    const group = page.getByRole('navigation', { name: 'Notes in Live’s synths' });
    await expect(group.getByRole('link')).toHaveCount(10);
    await expect(group.getByRole('link').first()).toContainText('Choosing a Live synth');
    // Links inside the note's text, not the related-note cards under it.
    const note = page.locator('#note .notes-body');
    await note.getByRole('link', { name: 'Operator', exact: true }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Operator: FM synthesis');
    // Suite-only synths say so and give the Standard route.
    await expect(note.getByText(/Suite only\. In Standard, use Drift or Analog/)).toBeVisible();
    await note.getByRole('link', { name: 'Choosing a Live synth' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choosing a Live synth');
    await note.getByRole('link', { name: 'Synth words, in plain language' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Synth words, in plain language',
    );
    await note.getByRole('link', { name: 'Studio terms A to Z' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Studio terms A to Z');
  });

  for (const width of [375, 390]) {
    test(`fit a ${width}px phone`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width, height: 800 });
      for (const id of new Set(DRAWINGS.map(([note]) => note))) {
        await page.goto(`/notes/${id}`);
        await expect(page.locator('#note .notes-body > section').first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, id).toBeLessThanOrEqual(0);
        const clipped = await page
          .locator('#note .notes-body > section [role="img"]')
          .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).length);
        expect(clipped, id).toBe(0);
      }
    });
  }
});

test.describe('My notes: synth words you can move', () => {
  test('the filter explorer: switch, sliders, the curve and the words under it', async ({
    page,
  }) => {
    await page.goto('/notes/synth-words');
    const explorer = page.locator('#note').getByRole('region', { name: 'Filter explorer' });
    const graph = explorer.getByRole('img', { name: /^Graph of a / });
    const words = explorer.getByRole('status');
    await expect(graph).toHaveAccessibleName(/^Graph of a high cut.*at 991 hertz.*no resonance/);
    await expect(words).toHaveText(/^High cut at 991 Hz: dark and muffled/);

    // Switch to a low cut.
    const low = explorer.getByRole('button', { name: 'Low cut', exact: true });
    await low.click();
    await expect(low).toHaveAttribute('aria-pressed', 'true');
    await expect(graph).toHaveAccessibleName(/^Graph of a low cut, also called a high-pass filter/);
    await expect(words).toHaveText(/^Low cut at 991 Hz: small and tinny/);

    // Resonance all the way up grows a peak.
    const resonance = explorer.getByRole('slider', { name: 'Resonance' });
    await resonance.focus();
    await page.keyboard.press('End');
    await expect(graph).toHaveAccessibleName(/rises to a peak of about 1\d dB/);
    await expect(words).toHaveText(/A lot of resonance: the filter rings and whistles there\./);

    // Cutoff all the way down.
    const cutoff = explorer.getByRole('slider', { name: 'Cutoff' });
    await cutoff.focus();
    await page.keyboard.press('Home');
    await expect(words).toHaveText(/^Low cut at 20 Hz: almost nothing changes/);

    // A starting point jumps to the part's range.
    await explorer.getByRole('button', { name: /^Bassline: high cut at about/ }).click();
    await expect(explorer.getByRole('button', { name: 'High cut', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(words).toHaveText(/^High cut at 2\.\d+ kHz/);

    // Hear it, then stop.
    const hear = explorer.getByRole('button', { name: 'Hear it: a chord through this filter' });
    await hear.click();
    const stop = explorer.getByRole('button', { name: 'Stop the sound' });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await stop.click();
    await expect(hear).toHaveAttribute('aria-pressed', 'false');
  });

  test('stabs: three rows, each playable', async ({ page }) => {
    await page.goto('/notes/synth-words');
    const stabs = page
      .locator('#note')
      .getByRole('region', { name: 'Stabs · the same chord, held and short' });
    await expect(stabs.getByRole('img')).toHaveCount(3);
    await expect(
      stabs.getByRole('img', { name: /^Off-beat stabs: .* at 1\.1\.3, 1\.2\.3, 1\.3\.3, 1\.4\.3/ }),
    ).toBeVisible();
    const hear = stabs.getByRole('button', { name: 'Hear off-beat stabs' });
    await hear.click();
    const stop = stabs.getByRole('button', { name: 'Stop off-beat stabs' });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await stop.click();
    await expect(hear).toHaveAttribute('aria-pressed', 'false');
  });

  test('the starting points cover seven parts', async ({ page }) => {
    // Wide enough for the table beside the shelf and the outline; narrower shows cards.
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto('/notes/synth-words');
    const guide = page
      .locator('#note')
      .getByRole('region', { name: 'Starting points for seven parts' });
    const table = guide.getByRole('table');
    await expect(table).toBeVisible();
    await expect(table.getByRole('rowheader')).toHaveText([
      'Sub bass',
      'Bassline',
      'Chords and stabs',
      'Pad',
      'Pluck',
      'Lead',
      'Arpeggio',
    ]);
    await expect(table.getByRole('row', { name: /^Sub bass/ })).toContainText('Mono');
    await expect(table.getByRole('row', { name: /^Pad/ })).toContainText('Low cut, 120 to 250 Hz');
  });

  test('on a phone the starting points are cards', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/notes/synth-words');
    const guide = page
      .locator('#note')
      .getByRole('region', { name: 'Starting points for seven parts' });
    await expect(guide.getByRole('table')).toBeHidden();
    await expect(
      guide.getByRole('list', { name: 'Where to start on each part' }).getByRole('listitem'),
    ).toHaveCount(7);
  });
});
