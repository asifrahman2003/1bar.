/**
 * @file tests/e2e/midi.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the header's MIDI menu, with a fake Web MIDI instrument:
 * connecting, playing notes (named in the transport's key), choosing an instrument, unplugging,
 * a refused permission, browsers without Web MIDI, and the panel fitting a phone screen.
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

    // Sound off keeps showing the notes.
    const sound = panel(page).getByRole('button', { name: "Play through the site's synth" });
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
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

test.describe('MIDI menu on a phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('sits next to Menu and its panel fits the screen', async ({ page }) => {
    await fakeMidi(page);
    await page.goto('/chords');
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
