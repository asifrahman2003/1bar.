/**
 * @file tests/e2e/midi.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the control bar's MIDI menu, with a fake Web MIDI instrument:
 * connecting, playing notes (named in the transport's key), choosing an instrument, unplugging,
 * a refused permission, browsers without Web MIDI, the Play page's connection status and chord
 * naming, recording a take to a .mid file (Takes view), and the panel fitting a phone screen.
 */

import { expect, test, type Page } from '@playwright/test';

/**
 * Replaces navigator.requestMIDIAccess with a fake before the page loads. The test drives it
 * through `window.__midi`: send bytes from an input, plug or unplug one.
 */
async function fakeMidi(page: Page, opts: { deny?: boolean; names?: string[] } = {}) {
  await page.addInitScript(
    ({ deny, names }) => {
      type Input = {
        id: string;
        name: string;
        state: string;
        onmidimessage: ((e: { data: Uint8Array }) => void) | null;
      };
      const inputs = new Map<string, Input>();
      names.forEach((name, i) => {
        inputs.set(`in-${i}`, { id: `in-${i}`, name, state: 'connected', onmidimessage: null });
      });
      const access = { inputs, outputs: new Map(), onstatechange: null as null | (() => void) };
      Object.defineProperty(Navigator.prototype, 'requestMIDIAccess', {
        configurable: true,
        value: () =>
          deny
            ? Promise.reject(new DOMException('no', 'NotAllowedError'))
            : Promise.resolve(access),
      });
      (window as unknown as { __midi: unknown }).__midi = {
        send: (id: string, bytes: number[]) =>
          inputs.get(id)?.onmidimessage?.({ data: new Uint8Array(bytes) }),
        unplug: (id: string) => {
          inputs.delete(id);
          access.onstatechange?.();
        },
      };
    },
    { deny: opts.deny ?? false, names: opts.names ?? ['HiChord'] },
  );
}

const send = (page: Page, id: string, bytes: number[]) =>
  page.evaluate(
    ([i, b]) =>
      (window as unknown as { __midi: { send: (i: string, b: number[]) => void } }).__midi.send(
        i,
        b,
      ),
    [id, bytes] as const,
  );

const midiButton = (page: Page) => page.getByRole('button', { name: /^MIDI instrument/ });
const panel = (page: Page) => page.getByRole('dialog', { name: 'Play from your instrument' });

test.describe('MIDI instrument menu', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('connects, plays notes and names them in the key', async ({ page }) => {
    await fakeMidi(page);
    // The chords page has the transport, whose key starts at A minor.
    await page.goto('/chords');
    await midiButton(page).click();
    await expect(panel(page)).toBeVisible();
    await panel(page).getByRole('button', { name: 'Connect' }).click();
    await expect(midiButton(page)).toHaveAccessibleName('MIDI instrument: connected');
    await expect(panel(page).getByRole('button', { name: 'HiChord' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const held = page.getByTestId('midi-held');
    await expect(held).toHaveText('Play something…');
    // A minor triad: MIDI 57 is A2 in Live's numbering.
    for (const n of [57, 60, 64]) await send(page, 'in-0', [0x90, n, 100]);
    await expect(held).toHaveText('A2 C3 E3');
    await send(page, 'in-0', [0x80, 60, 0]);
    await expect(held).toHaveText('A2 E3');

    // A HiChord has its own speaker, so the site's sound starts off; the choice is remembered.
    const sound = panel(page).getByRole('button', { name: "Play through the site's synth" });
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await expect(panel(page)).toContainText('Remembered for HiChord');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await midiButton(page).click();
    await panel(page).getByRole('button', { name: 'Connect' }).click();
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    for (const n of [57, 64]) await send(page, 'in-0', [0x90, n, 100]);
    await expect(held).toHaveText('A2 E3');

    // Escape closes the panel and returns focus to the button.
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(midiButton(page)).toBeFocused();

    // Notes keep arriving with the panel closed; disconnecting clears them.
    await midiButton(page).click();
    await panel(page).getByRole('button', { name: 'Disconnect' }).click();
    await expect(midiButton(page)).toHaveAccessibleName('MIDI instrument: not connected');
    await expect(panel(page).getByRole('button', { name: 'Connect' })).toBeVisible();
  });

  test('listens to one instrument when several are plugged in, and notices one unplugged', async ({
    page,
  }) => {
    await fakeMidi(page, { names: ['HiChord', 'Keystation 49'] });
    await page.goto('/library');
    await midiButton(page).click();
    await panel(page).getByRole('button', { name: 'Connect' }).click();
    const all = panel(page).getByRole('button', { name: 'All instruments' });
    await expect(all).toHaveAttribute('aria-pressed', 'true');

    await panel(page).getByRole('button', { name: 'Keystation 49' }).click();
    const held = page.getByTestId('midi-held');
    await send(page, 'in-0', [0x90, 60, 100]);
    await expect(held).toHaveText('Play something…');
    await send(page, 'in-1', [0x90, 60, 100]);
    await expect(held).toHaveText('C3');

    // Unplugging the chosen one silences it and goes back to listening to all.
    await page.evaluate(() =>
      (window as unknown as { __midi: { unplug: (id: string) => void } }).__midi.unplug('in-1'),
    );
    await expect(held).toHaveText('Play something…');
    await expect(panel(page).getByRole('button', { name: 'Keystation 49' })).toHaveCount(0);
    await expect(panel(page).getByRole('button', { name: 'HiChord' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('explains a refused permission and offers to try again', async ({ page }) => {
    await fakeMidi(page, { deny: true });
    await page.goto('/library');
    await midiButton(page).click();
    await panel(page).getByRole('button', { name: 'Connect' }).click();
    await expect(panel(page)).toContainText('Your browser blocked MIDI');
    await expect(panel(page).getByRole('button', { name: 'Try again' })).toBeVisible();
  });

  test('is hidden in browsers without Web MIDI', async ({ page }) => {
    await page.addInitScript(() => {
      delete (Navigator.prototype as { requestMIDIAccess?: unknown }).requestMIDIAccess;
    });
    await page.goto('/library');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(midiButton(page)).toHaveCount(0);
  });
});

test.describe('Play page', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  const chord = (page: Page) => page.getByTestId('play-chord');
  const numeral = (page: Page) => page.getByTestId('play-numeral');
  const fit = (page: Page) => page.getByTestId('play-fit');
  const play = async (page: Page, notes: number[]) => {
    for (const n of notes) await send(page, 'in-0', [0x90, n, 100]);
  };
  const release = async (page: Page, notes: number[]) => {
    for (const n of notes) await send(page, 'in-0', [0x80, n, 0]);
  };

  test('names the chord you hold, its number in the key, and lights it in the key', async ({
    page,
  }) => {
    await fakeMidi(page);
    await page.goto('/play');
    // The connection shows clearly before and after: a status field beside the reader.
    const midiStatus = page.getByTestId('midi-status');
    await expect(midiStatus).toContainText('Not connected');
    await expect(page.getByText('Connect your instrument', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Connect instrument' }).click();
    await expect(midiStatus).toContainText('Connected');
    await expect(midiStatus).toHaveAttribute('data-state', 'on');
    await expect(page.getByRole('button', { name: 'Connect instrument' })).toHaveCount(0);
    await expect(chord(page)).toHaveText('Hold a chord…');

    // The transport starts in A minor.
    await play(page, [57, 60, 64, 67]);
    await expect(chord(page)).toHaveText('Am7');
    await expect(numeral(page)).toHaveText('i');
    await expect(fit(page)).toContainText('From A Minor');
    const keyChords = page.getByRole('region', { name: 'The chords of A Minor' });
    await expect(keyChords.locator('[data-lit]')).toHaveText(/Am/);
    await expect(
      page.getByRole('img', { name: /Full piano keyboard.*with A2 C3 E3 G3 held/ }),
    ).toBeVisible();

    // An inversion is named in words, with its slash spelling; a chord from outside the key
    // says so.
    await release(page, [57, 60, 64, 67]);
    await play(page, [62, 65, 70]);
    await expect(chord(page)).toHaveText('B♭');
    await expect(page.getByTestId('play-inversion')).toHaveText('1st inversion, written B♭/D');
    await expect(numeral(page)).toHaveText('♭II');
    await expect(fit(page)).toContainText('Borrowed');
    await expect(keyChords.locator('[data-lit]')).toHaveCount(0);

    // One note and two notes are named too.
    await release(page, [62, 65, 70]);
    await play(page, [60]);
    await expect(chord(page)).toHaveText('C3');
    await play(page, [67]);
    await expect(chord(page)).toHaveText('C5');
    await release(page, [67]);
    await play(page, [64]);
    await expect(chord(page)).toHaveText('Major 3rd');
  });

  test('follows the key in the transport', async ({ page }) => {
    await fakeMidi(page);
    await page.goto('/play');
    await page.getByRole('button', { name: 'Connect instrument' }).click();
    await play(page, [57, 60, 64]);
    await expect(numeral(page)).toHaveText('i');
    // Three keys up from A minor is C minor: measured from C, an A minor chord is vi.
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next key' }).click();
    await expect(numeral(page)).toHaveText('vi');
    // The page's own pickers set the same key: C Major, as a HiChord starts.
    await expect(page.locator('#play-key')).toHaveValue('0');
    await page.locator('#play-scale').selectOption({ label: 'Major' });
    // The transport follows, as it is the same setting.
    await expect(
      page.getByRole('combobox', { name: 'Scale' }).first().locator('option:checked'),
    ).toHaveText('Major');
    await expect(fit(page)).toContainText('From C Major');
    await expect(page.getByRole('region', { name: 'The chords of C Major' })).toBeVisible();
  });

  test("leaves out the HiChord's drums on channel 10", async ({ page }) => {
    await fakeMidi(page);
    await page.goto('/play');
    await page.getByRole('button', { name: 'Connect instrument' }).click();
    await play(page, [57, 60, 64]);
    // A kick and a snare on channel 10 while the chord is held.
    await send(page, 'in-0', [0x99, 36, 100]);
    await send(page, 'in-0', [0x99, 38, 100]);
    await expect(chord(page)).toHaveText('Am');
    await expect(page.getByTestId('play-inversion')).toHaveCount(0);
  });

  test('explains what to do in a browser without Web MIDI', async ({ page }) => {
    await page.addInitScript(() => {
      delete (Navigator.prototype as { requestMIDIAccess?: unknown }).requestMIDIAccess;
    });
    await page.goto('/play');
    await expect(page.getByText('Your browser cannot read MIDI instruments')).toBeVisible();
    await expect(page.getByTestId('midi-status')).toContainText('Not available');
  });
});

test.describe('Recording a take', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  const status = (page: Page) => page.getByTestId('take-status');

  test('needs an instrument before it records', async ({ page }) => {
    await fakeMidi(page);
    await page.goto('/play?view=takes');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('button', { name: 'Record' })).toBeDisabled();
    await expect(status(page)).toHaveText('Connect your instrument to record.');
    await expect(page.getByTestId('midi-status')).toContainText('Not connected');
  });

  test('records a bar, shows it, plays it back and downloads a .mid clip', async ({ page }) => {
    await fakeMidi(page);
    await page.goto('/play?view=takes');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await page.getByRole('button', { name: 'Connect instrument' }).click();
    const recorder = page.getByRole('region', { name: 'Record a take' });
    const settings = page.getByRole('region', { name: 'Take settings' });
    await settings.getByRole('radio', { name: '1 bar' }).click();
    await expect(settings.getByRole('radio', { name: '1 bar' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    // No count-in, so the take starts at once (a bar at the default 124 BPM is just under 2 s).
    await settings.getByRole('button', { name: 'Count-in' }).click();
    await expect(settings.getByRole('button', { name: 'Count-in' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await recorder.getByRole('button', { name: 'Record' }).click();
    await expect(status(page)).toHaveText('Recording…');
    await expect(recorder.getByRole('button', { name: 'Stop' })).toBeVisible();
    await send(page, 'in-0', [0x90, 60, 100]);
    // The roll fills in while recording, not only at the end.
    await expect(
      recorder.getByRole('img', { name: /Piano roll of the take: 1 note/ }),
    ).toBeVisible();
    await page.waitForTimeout(300);
    await send(page, 'in-0', [0x80, 60, 0]);
    await send(page, 'in-0', [0x90, 67, 90]);
    await page.waitForTimeout(200);
    await send(page, 'in-0', [0x80, 67, 0]);

    await expect(status(page)).toHaveText('2 notes, 1 bar at 124 BPM.', { timeout: 5000 });
    await expect(
      recorder.getByRole('img', {
        name: /Piano roll of the take: 2 notes over 1 bar, from C3 to G3/,
      }),
    ).toBeVisible();

    const play = recorder.getByRole('button', { name: 'Play take' });
    await play.click();
    await expect(status(page)).toHaveText('Playing the take…');
    await expect(status(page)).toHaveText('2 notes, 1 bar at 124 BPM.', { timeout: 5000 });

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      recorder.getByRole('button', { name: 'Download .mid' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('onebar-take-124bpm-1bar.mid');
    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const c of stream) chunks.push(c as Buffer);
    expect(Buffer.concat(chunks).subarray(0, 4).toString('latin1')).toBe('MThd');

    await recorder.getByRole('button', { name: 'Clear' }).click();
    await expect(recorder.getByRole('button', { name: 'Download .mid' })).toHaveCount(0);
  });

  test('Stop during the count-in keeps nothing', async ({ page }) => {
    await fakeMidi(page);
    await page.goto('/play?view=takes');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await page.getByRole('button', { name: 'Connect instrument' }).click();
    const recorder = page.getByRole('region', { name: 'Record a take' });
    await recorder.getByRole('button', { name: 'Record' }).click();
    await expect(status(page)).toHaveText('Count-in… start on the next bar.');
    await recorder.getByRole('button', { name: 'Stop' }).click();
    await expect(status(page)).toContainText('Records at 124 BPM');
    await expect(recorder.getByRole('button', { name: 'Download .mid' })).toHaveCount(0);
  });
});

test.describe('MIDI menu on a phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('stays in the control bar and its panel fits the screen', async ({ page }) => {
    await fakeMidi(page);
    await page.goto('/chords');
    // Pinned at the right of the bar, so it is in reach without scrolling the bar.
    await expect(midiButton(page)).toBeInViewport({ ratio: 1 });
    await midiButton(page).click();
    await panel(page).getByRole('button', { name: 'Connect' }).click();
    await expect(panel(page).getByRole('button', { name: 'HiChord' })).toBeVisible();
    const box = await panel(page).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
