import { expect, test } from '@playwright/test';

test.describe('My notes', () => {
  test('lists twenty-two notes and opens the first one', async ({ page }) => {
    await page.goto('/notes');
    const list = page.getByRole('navigation', { name: 'Notes' });
    await expect(list.getByRole('button')).toHaveCount(22);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make your first beat');
    await expect(page.getByRole('heading', { name: 'Keys used in this note' })).toBeVisible();
  });

  test('picking a note shows it and updates the hash', async ({ page }) => {
    await page.goto('/notes');
    const item = page
      .getByRole('navigation', { name: 'Notes' })
      .getByRole('button', { name: 'Synth basics' });
    await item.click();
    await expect(item).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synth basics');
    await expect(page.getByRole('img', { name: /ADSR envelope/ })).toBeVisible();
    await expect(page).toHaveURL(/#synth-basics$/);
  });

  test('Prev and Next wrap around the list', async ({ page }) => {
    await page.goto('/notes');
    await page.getByRole('button', { name: 'Previous note: Listening and monitoring' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Listening and monitoring');
    await page.getByRole('button', { name: 'Next note: Make your first beat' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make your first beat');
  });

  test('a hash link opens that note', async ({ page }) => {
    await page.goto('/notes#bassline');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bassline');
  });

  test('Audio basics is a group in the side list, and a deep link opens its note', async ({
    page,
  }) => {
    await page.goto('/notes#decibels-and-headroom');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Decibels and headroom');

    const group = page
      .getByRole('navigation', { name: 'Notes' })
      .getByRole('list', { name: 'Audio basics' });
    await expect(group.getByRole('button')).toHaveCount(9);
    await expect(group.getByRole('button').first()).toHaveText('What sound is');
    await expect(group.getByRole('button', { name: 'Decibels and headroom' })).toHaveAttribute(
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
      await page.goto(`/notes#${id}`);
      await expect(page.getByRole('img', { name })).toBeVisible();
    });
  }

  test('Rebuilding a reference drop has the Time by Carlita example', async ({ page }) => {
    await page.goto('/notes#rebuilding-a-reference-drop');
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
    const link = page.getByRole('link', { name: 'See a worked example in your notes' });
    await expect(link).toHaveAttribute('href', '/notes#rebuilding-a-reference-drop');
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rebuilding a reference drop');
  });
});

test.describe('My notes: highlights and Skim', () => {
  test('a note shows its highlighted lines', async ({ page }) => {
    await page.goto('/notes#decibels-and-headroom');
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
    await page.goto('/notes#bassline');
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
      await page.goto('/notes#audio-effects-by-job');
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
    /Eight things that move or get moved in a synth/,
    /Each key, black or white, is one half-step above/,
    /^Sine wave, two cycles/,
  ] as const;

  test('the synth concept diagrams have useful labels', async ({ page }) => {
    await page.goto('/notes#synth-basics');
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
    await page.goto('/notes#synth-basics');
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
      await page.goto('/notes#synth-basics');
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
    await page.goto('/notes#synth-basics');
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
