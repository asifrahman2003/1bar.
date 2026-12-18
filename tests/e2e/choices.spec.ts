/**
 * @file tests/e2e/choices.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for long option lists: they become dropdowns on a phone and stay
 * buttons on desktop (the drum styles as a browser list), drum styles are grouped by family, and the play button sits right-most in its
 * panel.
 */

import { expect, test } from '@playwright/test';

test.describe('long option lists on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the drum style is a dropdown, and picking one loads the pattern', async ({ page }) => {
    await page.goto('/drums');
    const style = page.getByRole('combobox', { name: 'Drum style' });
    await expect(style).toBeVisible();
    await expect(style).toHaveValue('0');
    // The chips are not shown (or in the accessibility tree) on a phone.
    await expect(page.getByRole('button', { name: 'Tech house' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Drum style' })).toBeHidden();
    await style.selectOption({ label: 'Trap' });
    const seq = page.getByRole('region', { name: 'Sequencer' });
    await expect(seq).toContainText('Trap');
    await expect(seq).toContainText('Half-time: one snare on beat 3');
    await expect(page.getByRole('banner').getByRole('group', { name: 'Tempo' })).toContainText(
      '140',
    );
  });

  test('other long lists are dropdowns too', async ({ page }) => {
    await page.goto('/bass');
    // The bass patterns are a v3 browser list (one row each); the chord loops are a dropdown.
    const loop = page.getByRole('combobox', { name: 'Chord loop' });
    await expect(loop).toBeVisible();
    await loop.selectOption({ label: 'Two-chord vamp' });
    await expect(loop.locator('option:checked')).toHaveText('Two-chord vamp');

    await page.goto('/library');
    const finds = page.getByRole('combobox', { name: /looking for/i });
    await expect(finds).toBeVisible();
    // An action list: it goes back to its prompt so the same one can be picked again.
    await finds.selectOption({ index: 1 });
    await expect(finds).toHaveValue('');

    // The Mix page's EQ tracks are a v3 browser list (one row each), like the bass patterns.
    await page.goto('/mix?view=eq-by-track');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('list', { name: 'EQ tracks' })).toBeVisible();
  });
});

test('desktop keeps the chips', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/drums');
  await expect(page.getByRole('combobox', { name: 'Drum style' })).toHaveCount(0);
  const group = page.getByRole('group', { name: 'Drum style' });
  await group.getByRole('button', { name: 'Trap' }).click();
  await expect(group.getByRole('button', { name: 'Trap' })).toHaveAttribute('aria-pressed', 'true');
});

test.describe('drum styles are grouped by family', () => {
  const FAMILIES = {
    'House and techno': ['House', 'Tech house', 'Deep house', 'Afro house', 'Techno', 'Trance'],
    'Garage and breaks': ['Speed garage', 'UK garage', 'Breakbeat', 'Drum and bass', 'Jersey club'],
    'Slow and half-time': ['Dubstep', 'Trap', 'Dembow', 'Boom bap'],
  } as const;

  test('desktop shows one labelled list per family in the Styles browser', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/drums');
    const styles = page.getByRole('group', { name: 'Drum style' });
    const tops: number[] = [];
    for (const [family, names] of Object.entries(FAMILIES)) {
      const group = styles.getByRole('group', { name: family });
      await expect(group.getByRole('button')).toHaveText([...names]);
      await expect(styles.getByText(family, { exact: true })).toBeVisible();
      // One row per style, top to bottom in the family's order.
      const ys = await group
        .getByRole('button')
        .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
      expect(ys, family).toEqual([...ys].sort((a, b) => a - b));
      expect(new Set(ys).size, family).toBe(names.length);
      tops.push(ys[0]!);
    }
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    expect(new Set(tops).size).toBe(3);
    // Picking a style in another family still loads it.
    // Trance: its tempo goes to the transport and its off-beat open hats to the grid.
    await styles.getByRole('button', { name: 'Trance' }).click();
    await expect(page.getByRole('banner').getByRole('group', { name: 'Tempo' })).toContainText(
      '138',
    );
    await expect(page.getByRole('region', { name: 'Sequencer' })).toContainText(
      'open hat on every off-beat',
    );
    await styles.getByRole('button', { name: 'Dembow' }).click();
    await expect(styles.getByRole('button', { name: 'Dembow' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(styles.getByRole('button', { name: 'House', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('the phone dropdown has the same families', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/drums');
    const style = page.getByRole('combobox', { name: 'Drum style' });
    const groups = await style
      .locator('optgroup')
      .evaluateAll((els) =>
        els.map((el) => [
          el.getAttribute('label'),
          [...el.querySelectorAll('option')].map((o) => o.textContent),
        ]),
      );
    expect(groups).toEqual(Object.entries(FAMILIES).map(([k, v]) => [k, [...v]]));
    await style.selectOption({ label: 'UK garage' });
    await expect(style).toHaveValue('7');
  });
});

test.describe('the play button is the right-most control of its panel', () => {
  const PLAY = [
    ['/chords?view=builder', 'Play loop'],
    ['/drums', 'Play beat'],
    ['/bass', 'Play bassline'],
    ['/mix', 'Play the demo loop'],
  ] as const;
  for (const width of [390, 1024, 1440]) {
    test(`at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const [route, name] of PLAY) {
        await page.goto(route);
        const buttons = page.locator('main').getByRole('button', { name, exact: true });
        await expect(buttons.first()).toBeVisible();
        const gaps = await buttons.evaluateAll((els) =>
          els.map((el) => {
            const panel = el.closest('section')!;
            const style = getComputedStyle(panel.lastElementChild ?? panel);
            const inner =
              panel.getBoundingClientRect().right - parseFloat(style.paddingRight || '0');
            return Math.round(inner - el.getBoundingClientRect().right);
          }),
        );
        // Flush with the right edge of the panel's content, give or take a border.
        for (const gap of gaps) {
          expect(gap, `${name} on ${route}`).toBeGreaterThanOrEqual(-1);
          expect(gap, `${name} on ${route}`).toBeLessThanOrEqual(2);
        }
      }
    });
  }
});
