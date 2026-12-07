/**
 * @file tests/e2e/synths.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Synths page: wave, filter and LFO controls, presets, the
 * playable loop and editable piano roll (in the transport's key), play-along drums and bass, and
 * fitting a phone.
 */

import { expect, test, type Page } from '@playwright/test';

/**
 * Open the Synths page in C minor, so the keys are C2 to C3 as these tests expect. The keys
 * follow the transport, which starts in A minor. On phones the key menu sits under More.
 */
async function openSynths(page: Page) {
  await page.goto('/synths');
  const key = page.getByRole('combobox', { name: 'Key' });
  if (!(await key.isVisible())) {
    await page.getByRole('button', { name: 'More transport controls' }).click();
  }
  // Retry until the page is hydrated: before that, choosing a key does nothing.
  await expect(async () => {
    await key.selectOption({ label: 'C' }, { timeout: 1000 });
    await expect(page.getByRole('button', { name: 'Play C2' })).toBeVisible({ timeout: 1000 });
  }).toPass();
}

test.describe('Synths page', () => {
  test('wave, filter and LFO choices toggle', async ({ page }) => {
    await openSynths(page);
    const square = page.getByRole('button', { name: 'Square', exact: true });
    await expect(square).toHaveAttribute('aria-pressed', 'false');
    await square.click();
    await expect(square).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('img', { name: /^Square waveform/ })).toBeVisible();

    await page.getByRole('button', { name: 'High-pass' }).click();
    await expect(page.getByRole('img', { name: /^High-pass filter response/ })).toBeVisible();

    await page.getByRole('button', { name: 'Pitch', exact: true }).click();
    await expect(page.getByText('LFO to pitch is vibrato.')).toBeVisible();
  });

  test('a preset sets the controls', async ({ page }) => {
    await openSynths(page);
    await page.getByRole('button', { name: 'Wobble bass' }).click();
    await expect(page.getByRole('button', { name: 'Octave down' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('button', { name: 'Filter', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('the loop plays the synth, lights its keys and stops', async ({ page }) => {
    await openSynths(page);
    const play = page.getByRole('button', { name: 'Play loop' });
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('group', { name: /^Arp loop, one bar/ })).toBeVisible();

    // Pick a pattern first: the piano roll redraws and says where its notes are.
    const patterns = page.getByRole('group', { name: 'Loop pattern' });
    await patterns.getByRole('button', { name: 'Long note' }).click();
    const roll = page.getByRole('group', { name: /^Long note loop, one bar/ });
    await expect(roll).toHaveAccessibleName(/C2 at 1\.1\.1/);
    // The note covers its cells: the first is named by its place, the rest say where it began.
    await expect(roll.getByRole('button', { name: 'C2 at 1.1.1', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(
      roll.getByRole('button', { name: 'C2 at 1.2.1, held from 1.1.1' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(roll.getByRole('button', { name: 'C2 at 1.4.3', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await play.click();
    const stop = page.getByRole('button', { name: 'Stop', exact: true });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    // The long note holds the root, C2 in C minor, so its key lights up.
    await expect(page.getByRole('button', { name: 'Play C2' })).toHaveAttribute('data-loop', '');

    // The octave switch moves the loop too.
    await page.getByRole('button', { name: 'Octave up' }).click();
    await expect(page.getByRole('group', { name: /^Long note loop/ })).toHaveAccessibleName(
      /C3 at 1\.1\.1/,
    );
    await expect(roll.getByRole('button', { name: 'C3 at 1.1.1', exact: true })).toBeVisible();

    await stop.click();
    await expect(page.getByRole('button', { name: 'Play loop' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(page.locator('[data-loop]')).toHaveCount(0);
  });

  test('the piano roll is editable: add and remove a note', async ({ page }) => {
    await openSynths(page);
    const patterns = page.getByRole('group', { name: 'Loop pattern' });
    const arp = patterns.getByRole('button', { name: 'Arp', exact: true });
    await expect(arp).toHaveAttribute('aria-pressed', 'true');
    await expect(patterns.getByRole('button', { name: 'Custom' })).toHaveCount(0);
    const roll = page.getByRole('group', { name: /loop, one bar of sixteenth notes/ });
    await expect(roll.getByRole('button')).toHaveCount(8 * 16);

    // Remove the arp's first note.
    const first = roll.getByRole('button', { name: 'C2 at 1.1.1', exact: true });
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    await first.click();
    await expect(first).toHaveAttribute('aria-pressed', 'false');
    // The loop is now your own: the chip row says so and no pattern is chosen.
    await expect(patterns.getByRole('button', { name: 'Custom' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(arp).toHaveAttribute('aria-pressed', 'false');
    await expect(roll).toHaveAccessibleName(/^Custom loop/);
    await expect(roll).not.toHaveAccessibleName(/C2 at 1\.1\.1,/);

    // Add a note on another row, with the keyboard.
    const cell = roll.getByRole('button', { name: 'E♭2 at 1.1.1', exact: true });
    await expect(cell).toHaveAttribute('aria-pressed', 'false');
    await cell.focus();
    await page.keyboard.press('Enter');
    await expect(cell).toHaveAttribute('aria-pressed', 'true');
    await expect(roll).toHaveAccessibleName(/E♭2 at 1\.1\.1/);
  });

  test('note length resizes the notes already in the loop', async ({ page }) => {
    await openSynths(page);
    const roll = page.getByRole('group', { name: /^Arp loop/ });
    await expect(roll.locator('[aria-pressed="true"]')).toHaveCount(16);
    await page
      .getByRole('group', { name: 'Note length' })
      .getByRole('button', { name: '1/8' })
      .click();
    // Every sixteenth becomes an eighth, except the last, which stops at the end of the bar.
    const custom = page.getByRole('group', { name: /^Custom loop/ });
    await expect(custom.locator('[aria-pressed="true"]')).toHaveCount(31);
    await page
      .getByRole('group', { name: 'Note length' })
      .getByRole('button', { name: '1/16' })
      .click();
    await expect(custom.locator('[aria-pressed="true"]')).toHaveCount(16);
  });

  test('note length sets how long a new note is, cut short where it has to be', async ({
    page,
  }) => {
    await openSynths(page);
    const lengths = page.getByRole('group', { name: 'Note length' });
    await expect(lengths.getByRole('button', { name: '1/16' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    const roll = page.getByRole('group', { name: /^Custom loop/ });
    await expect(roll).toHaveAccessibleName(/no notes yet/);
    await expect(roll.locator('[aria-pressed="true"]')).toHaveCount(0);

    await lengths.getByRole('button', { name: '1/4' }).click();
    await expect(lengths.getByRole('button', { name: '1/4' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // A quarter note covers four cells.
    await roll.getByRole('button', { name: 'G2 at 1.2.1', exact: true }).click();
    await expect(roll.locator('[aria-pressed="true"]')).toHaveCount(4);
    await expect(roll.getByRole('button', { name: 'G2 at 1.2.4, held from 1.2.1' })).toBeVisible();
    // It stops at the end of the bar: two cells are left from 1.4.3.
    await roll.getByRole('button', { name: 'C2 at 1.4.3', exact: true }).click();
    await expect(roll.locator('[aria-pressed="true"]')).toHaveCount(6);
    // And before the next note on its row: one cell is free before 1.2.1.
    await roll.getByRole('button', { name: 'G2 at 1.1.4', exact: true }).click();
    await expect(roll.locator('[data-note="start"]')).toHaveCount(3);
    await expect(roll.locator('[aria-pressed="true"]')).toHaveCount(7);
    // Clicking any part of a note removes all of it.
    await roll.getByRole('button', { name: 'G2 at 1.2.3, held from 1.2.1' }).click();
    await expect(roll.locator('[aria-pressed="true"]')).toHaveCount(3);
  });

  test('choosing a pattern again replaces the edited notes', async ({ page }) => {
    await openSynths(page);
    const patterns = page.getByRole('group', { name: 'Loop pattern' });
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    await expect(patterns.getByRole('button', { name: 'Custom' })).toBeVisible();
    await patterns.getByRole('button', { name: 'Arp', exact: true }).click();
    await expect(patterns.getByRole('button', { name: 'Custom' })).toHaveCount(0);
    await expect(patterns.getByRole('button', { name: 'Arp', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const roll = page.getByRole('group', { name: /^Arp loop, one bar/ });
    await expect(roll.locator('[aria-pressed="true"]')).toHaveCount(16);
  });

  test('an edit made while the loop plays lights the new key', async ({ page }) => {
    await openSynths(page);
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    await page.getByRole('button', { name: 'Play loop' }).click();
    const roll = page.getByRole('group', { name: /^Custom loop/ });
    const key = page.getByRole('button', { name: 'Play G2' });
    // Fill the G row with quarter notes: the G key is then held all bar.
    await page
      .getByRole('group', { name: 'Note length' })
      .getByRole('button', { name: '1/4' })
      .click();
    for (const at of ['1.1.1', '1.2.1', '1.3.1', '1.4.1'])
      await roll.getByRole('button', { name: `G2 at ${at}`, exact: true }).click();
    await expect(key).toHaveAttribute('data-loop', '');
    await page.getByRole('button', { name: 'Stop', exact: true }).click();
    await expect(page.locator('[data-loop]')).toHaveCount(0);
  });

  test('Drums and Bass play along: off by default, toggled, named', async ({ page }) => {
    await openSynths(page);
    // The presets have a Bass button too, so look inside the group.
    const along = page.getByRole('group', { name: 'Play along' });
    const drums = along.getByRole('button', { name: 'Drums', exact: true });
    const bass = along.getByRole('button', { name: 'Bass', exact: true });
    await expect(drums).toHaveAttribute('aria-pressed', 'false');
    await expect(bass).toHaveAttribute('aria-pressed', 'false');
    // The copy says what each one plays.
    await expect(page.getByText('House, from the Drums page.')).toBeVisible();
    await expect(page.getByText('The root of your key, low, between the beats.')).toBeVisible();

    await drums.click();
    await bass.click();
    await expect(drums).toHaveAttribute('aria-pressed', 'true');
    await expect(bass).toHaveAttribute('aria-pressed', 'true');

    // They play from the loop's own player, and switch while it runs.
    await page.getByRole('button', { name: 'Play loop' }).click();
    const stop = page.getByRole('button', { name: 'Stop', exact: true });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await drums.click();
    await expect(drums).toHaveAttribute('aria-pressed', 'false');
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await stop.click();
    await expect(page.getByRole('button', { name: 'Play loop' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('the editable roll fits a phone without sideways scrolling', async ({ page }) => {
    for (const width of [375, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await openSynths(page);
      const roll = page.getByRole('group', { name: /^Arp loop, one bar/ });
      await roll.scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      // Cells are tall enough for a finger and all 16 fit the row.
      const box = await roll
        .getByRole('button', { name: 'C3 at 1.4.4', exact: true })
        .boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(32);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
  });

  test('detune, sub, envelope amount and key tracking are labelled sliders, off by default', async ({
    page,
  }) => {
    await openSynths(page);
    for (const [name, max] of [
      ['DETUNE', '50'],
      ['SUB', '100'],
      ['ENV AMOUNT', '100'],
      ['KEY TRACK', '100'],
    ] as const) {
      const slider = page.getByRole('slider', { name: new RegExp(`^${name}`) });
      await expect(slider).toHaveCount(1);
      await expect(slider).toHaveValue('0');
      await expect(slider).toHaveAttribute('max', max);
      await expect(slider).toHaveAttribute('aria-valuetext', 'Off');
    }
    const detune = page.getByRole('slider', { name: /^DETUNE/ });
    await detune.fill('12');
    await expect(detune).toHaveAttribute('aria-valuetext', '12 ct');
    const track = page.getByRole('slider', { name: /^KEY TRACK/ });
    await track.fill('50');
    await expect(track).toHaveAttribute('aria-valuetext', '50 %');
  });

  test('the LFO shape buttons toggle and the graph draws the shape', async ({ page }) => {
    await openSynths(page);
    // The graph is flat until the LFO has a target.
    await page.getByRole('button', { name: 'Filter', exact: true }).click();
    await expect(page.getByRole('img', { name: /^Sine LFO wave over two seconds/ })).toBeVisible();

    const shapes = page.getByRole('group', { name: 'LFO shape' });
    await expect(shapes.getByRole('button')).toHaveCount(4);
    const sine = shapes.getByRole('button', { name: 'Sine LFO' });
    const square = shapes.getByRole('button', { name: 'Square LFO' });
    await expect(sine).toHaveAttribute('aria-pressed', 'true');
    await expect(square).toHaveAttribute('aria-pressed', 'false');
    const before = await page
      .getByRole('img', { name: /LFO wave over two seconds/ })
      .locator('path')
      .last()
      .getAttribute('d');

    await square.click();
    await expect(square).toHaveAttribute('aria-pressed', 'true');
    await expect(sine).toHaveAttribute('aria-pressed', 'false');
    const graph = page.getByRole('img', { name: /^Square LFO wave over two seconds/ });
    await expect(graph).toBeVisible();
    expect(await graph.locator('path').last().getAttribute('d')).not.toBe(before);
    // The oscillator's own Square button is a different control, and still off.
    await expect(page.getByRole('button', { name: 'Square', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('Sync swaps the LFO rate from hertz to a note value', async ({ page }) => {
    await openSynths(page);
    await page.getByRole('button', { name: 'Filter', exact: true }).click();
    const mode = page.getByRole('group', { name: 'LFO rate' });
    const free = mode.getByRole('button', { name: 'Free rate, in hertz' });
    const sync = mode.getByRole('button', { name: 'Sync rate to the tempo' });
    const rate = page.getByRole('slider', { name: /^RATE/ });
    await expect(free).toHaveAttribute('aria-pressed', 'true');
    await expect(sync).toHaveAttribute('aria-pressed', 'false');
    await expect(rate).toHaveAttribute('aria-valuetext', /Hz$/);

    await sync.click();
    await expect(sync).toHaveAttribute('aria-pressed', 'true');
    await expect(free).toHaveAttribute('aria-pressed', 'false');
    await expect(rate).toHaveAttribute('aria-valuetext', '1/8');
    await expect(rate).toHaveAttribute('max', '5');
    await expect(
      page.getByRole('img', { name: /LFO wave over two seconds: 1\/8 notes at 124 BPM/ }),
    ).toBeVisible();
    await rate.fill('4');
    await expect(rate).toHaveAttribute('aria-valuetext', '1/8T');

    await free.click();
    await expect(rate).toHaveAttribute('aria-valuetext', /Hz$/);
  });

  test('the tempo buttons change the loop tempo', async ({ page }) => {
    await openSynths(page);
    await expect(page.getByText('1 bar · 124 BPM')).toBeVisible();
    await page.getByRole('button', { name: 'Tempo up' }).click();
    await page.getByRole('button', { name: 'Tempo up' }).click();
    await expect(page.getByText('1 bar · 126 BPM')).toBeVisible();
    await page.getByRole('button', { name: 'Tempo down' }).click();
    await expect(page.getByText('1 bar · 125 BPM')).toBeVisible();
  });

  test('a preset sets the new controls too', async ({ page }) => {
    await openSynths(page);
    await page.getByRole('button', { name: 'Pad', exact: true }).click();
    await expect(page.getByRole('slider', { name: /^DETUNE/ })).not.toHaveValue('0');
    await expect(page.getByRole('button', { name: 'Triangle LFO' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: 'Wobble bass' }).click();
    await expect(page.getByRole('slider', { name: /^DETUNE/ })).toHaveValue('0');
    await expect(page.getByRole('slider', { name: /^SUB/ })).not.toHaveValue('0');
    await expect(page.getByRole('button', { name: 'Sync rate to the tempo' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('the synth panels fit a phone without sideways scrolling', async ({ page }) => {
    for (const width of [375, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await openSynths(page);
      await expect(page.getByRole('slider', { name: /^KEY TRACK/ })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });

  test('the keys and the loop follow the key and scale in the transport', async ({ page }) => {
    await openSynths(page);
    const keyboard = page.getByRole('group', { name: /^Keyboard, C Minor from C2 to C3/ });
    await expect(keyboard).toBeVisible();
    await page.getByRole('combobox', { name: 'Key' }).selectOption({ label: 'F' });
    await page.getByRole('combobox', { name: 'Scale' }).selectOption({ label: 'Major' });
    // F major, spelled with B♭, from F2 to F3.
    await expect(
      page.getByRole('group', { name: /^Keyboard, F Major from F2 to F3/ }),
    ).toBeVisible();
    for (const n of ['F2', 'G2', 'A2', 'B♭2', 'C3', 'D3', 'E3', 'F3']) {
      await expect(page.getByRole('button', { name: `Play ${n}`, exact: true })).toBeVisible();
    }
    // The loop's piano roll is on the same keys.
    await page.getByRole('button', { name: 'Long note' }).click();
    await expect(page.getByRole('group', { name: /Long note loop.*F2 at 1\.1\.1/ })).toBeVisible();
  });

  test('keys use Live octave numbers and follow the octave switch', async ({ page }) => {
    await openSynths(page);
    await expect(page.getByRole('button', { name: 'Play C2' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Play C3' })).toBeVisible();
    await page.getByRole('button', { name: 'Octave up' }).click();
    await expect(page.getByRole('button', { name: 'Play C4' })).toBeVisible();
  });

  test('the synth types table becomes cards on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await openSynths(page);
    await expect(page.getByRole('list', { name: 'Five kinds of synth' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Five kinds of synth' })).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('the eight synth roles are in order, each with what it does and how to make it', async ({
    page,
  }) => {
    await openSynths(page);
    const roles = page.getByRole('list', { name: 'Eight ways to use a synth' });
    const cards = roles.getByRole('listitem');
    await expect(cards).toHaveCount(8);
    await expect(roles.getByRole('heading', { level: 3 })).toHaveText([
      'Bass',
      'Lead',
      'Pad',
      'Pluck',
      'Chords and stabs',
      'Arpeggio',
      'FX and risers',
      'Percussion',
    ]);
    for (let i = 0; i < 8; i++) {
      await expect(cards.nth(i)).toContainText('Make it:');
      await expect(cards.nth(i)).toContainText('In Live:');
      await expect(cards.nth(i).getByRole('button').first()).toBeVisible();
    }
    await expect(cards.nth(0)).toContainText('Creates the low-end groove and energy.');
    await expect(cards.nth(7)).toContainText('unusual rhythmic sounds');
    // The new cards are marked, and the ones the synth cannot do properly say so.
    await expect(cards.filter({ hasText: 'ADDED' })).toHaveCount(2);
    await expect(cards.nth(6)).toContainText('On this page:');
    await expect(cards.nth(7)).toContainText('no pitch envelope');
    // Suite instruments are tagged inside the cards.
    await expect(cards.nth(2)).toContainText('SUITE');

    // The two that are not synth roles sit under their own heading, one level down.
    const more = page.getByRole('list', { name: 'Keys and vocal chops' });
    await expect(more.getByRole('heading', { level: 4 })).toHaveText(['Keys', 'Vocal chop']);
    await expect(more.getByRole('button')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 3, name: 'Sub bass' })).toHaveCount(0);
  });

  test('"Hear the idea" sets the synth for the role', async ({ page }) => {
    await openSynths(page);
    // Bass has two layers, so two buttons.
    await page.getByRole('button', { name: 'Hear the idea: Bass, sub bass' }).click();
    await expect(page.getByRole('button', { name: 'Sine', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('button', { name: 'Octave down' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: 'Hear the idea: Chords and stabs' }).click();
    await expect(page.getByRole('button', { name: 'Saw', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('slider', { name: /^SUSTAIN/ })).toHaveValue('0');
    await expect(page.getByRole('slider', { name: /^ENV AMOUNT/ })).not.toHaveValue('0');
    await page.getByRole('button', { name: 'Hear the idea: FX and risers' }).click();
    await expect(page.getByRole('slider', { name: /^ATTACK/ })).toHaveValue('100');
    await expect(page.getByRole('slider', { name: /^ENV AMOUNT/ })).toHaveValue('100');
  });

  test('the Arpeggio card starts and stops the Arp loop', async ({ page }) => {
    await openSynths(page);
    // Start from another pattern: the card brings the Arp back.
    const patterns = page.getByRole('group', { name: 'Loop pattern' });
    await patterns.getByRole('button', { name: 'Long note' }).click();
    const arp = page.getByRole('button', { name: 'Hear the idea: Arpeggio' });
    await expect(arp).toHaveAttribute('aria-pressed', 'false');
    await arp.click();
    await expect(arp).toHaveAttribute('aria-pressed', 'true');
    await expect(arp).toHaveText('Stop the loop');
    await expect(patterns.getByRole('button', { name: 'Arp', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('button', { name: 'Stop', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await arp.click();
    await expect(arp).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('button', { name: 'Play loop' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('the new presets sit with the others and set the controls', async ({ page }) => {
    await openSynths(page);
    for (const name of ['Sub bass', 'Stab', 'Riser', 'Zap']) {
      await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
    }
    await page.getByRole('button', { name: 'Zap', exact: true }).click();
    await expect(page.getByRole('slider', { name: /^ENV AMOUNT/ })).toHaveValue('100');
    await expect(page.getByRole('slider', { name: /^SUSTAIN/ })).toHaveValue('0');
  });

  test('which synths to learn first: five in order, Suite ones tagged', async ({ page }) => {
    await openSynths(page);
    await expect(
      page.getByRole('heading', { level: 3, name: 'Which synths to learn first' }),
    ).toBeVisible();
    const list = page.getByRole('list', { name: 'Five synths, in the order to learn them' });
    const rows = list.getByRole('listitem');
    await expect(rows).toHaveCount(5);
    await expect(list.getByRole('link')).toHaveText([
      'Drift',
      'Analog',
      'Operator',
      'Wavetable',
      'Meld',
    ]);
    for (const [i, suite] of [false, false, true, true, true].entries()) {
      await expect(rows.nth(i).getByText('SUITE', { exact: false })).toHaveCount(suite ? 1 : 0);
      // The visible route, as well as the one the SUITE tag reads to screen readers.
      await expect(rows.nth(i).getByText('In Live Standard:', { exact: true })).toHaveCount(
        suite ? 1 : 0,
      );
    }
    await expect(rows.nth(2)).toContainText('Basslines, plucks, bells, percussion.');
    // Each name goes to its card further down.
    await list.getByRole('link', { name: 'Operator' }).click();
    await expect(page).toHaveURL(/#instrument-operator$/);
    await expect(page.locator('#instrument-operator')).toBeInViewport();
  });

  test('the roles and the learn-first list fit a phone without sideways scrolling', async ({
    page,
  }) => {
    for (const width of [375, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await openSynths(page);
      const list = page.getByRole('list', { name: 'Five synths, in the order to learn them' });
      await list.scrollIntoViewIfNeeded();
      await expect(list.getByRole('listitem')).toHaveCount(5);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      for (const el of [
        list,
        page.getByRole('list', { name: 'Eight ways to use a synth' }),
        page.getByRole('button', { name: 'Zap', exact: true }),
      ]) {
        const box = await el.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      }
    }
  });

  test("Live's instruments are grouped, with the Drum Synths as a compact list", async ({
    page,
  }) => {
    await openSynths(page);
    for (const name of ['Synths', 'Sampling', 'Drums and percussion', 'Containers and hardware']) {
      await expect(page.getByRole('heading', { level: 4, name, exact: true })).toBeAttached();
    }
    for (const name of ['Collision', 'Impulse', 'Drum Sampler', 'Instrument Rack']) {
      await expect(page.getByRole('heading', { level: 5, name, exact: true })).toBeVisible();
    }
    const ds = page.getByRole('list', { name: 'Drum Synths in Live 12' });
    await expect(ds.getByRole('listitem')).toHaveCount(8);
    for (const name of ['DS Kick', 'DS Clap', 'DS HH', 'DS Clang']) {
      await expect(ds).toContainText(name);
    }
    // Suite instruments keep their tag; the owner's descriptions are marked.
    const operator = page.getByRole('article').filter({
      has: page.getByRole('heading', { level: 5, name: 'Operator', exact: true }),
    });
    await expect(operator).toContainText('Suite only');
    await expect(operator).toContainText('In Live Standard:');
    const collision = page.getByRole('article').filter({
      has: page.getByRole('heading', { level: 5, name: 'Collision', exact: true }),
    });
    await expect(collision).toContainText('My notes');
    await expect(collision).toContainText('Models vibrating and resonating objects.');
  });
});

test.describe('Five kinds of synth: a drawing for each', () => {
  const TYPES = ['Subtractive', 'Additive', 'FM', 'Wavetable', 'Sampling'];

  test('the table shows one drawing in each row', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openSynths(page);
    const table = page.getByRole('table', { name: 'Five kinds of synth' });
    for (const type of TYPES) {
      const art = table.locator(`svg[data-synth-art="${type}"]`);
      await expect(art).toHaveCount(1);
      await expect(art).toBeVisible();
      // In the row for its own type, and decorative: the row's text says the same thing.
      await expect(
        table.getByRole('row', { name: new RegExp(`^${type}`) }).locator('svg[data-synth-art]'),
      ).toHaveCount(1);
      await expect(art).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('the phone cards show them too, without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await openSynths(page);
    const list = page.getByRole('list', { name: 'Five kinds of synth' });
    for (const type of TYPES)
      await expect(list.locator(`svg[data-synth-art="${type}"]`)).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
