/**
 * @file tests/e2e/arrange.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Arrangement page: its four views, the build and drop demo,
 * the automation shapes, the tension table, the snare roll, call and response, and the combined
 * example, including that only one thing plays at a time, that old section links open the right
 * view and that the charts fit at each width.
 */

import { expect, test } from '@playwright/test';

test('the arrange page has its four views', async ({ page }) => {
  await page.goto('/arrange');
  await expect(page.getByRole('heading', { level: 1, name: 'Arrange' })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'From an 8-bar loop to a full track' }),
  ).toBeVisible();
  const views = page.getByRole('navigation', { name: 'Arrange views' });
  for (const [name, heading] of [
    ['Tension and drops', 'Build and drop'],
    ['Automation', 'Shapes and what they are for'],
    ['Call and response', 'Put it all together'],
    ['Structure', 'Techniques'],
  ] as const) {
    await views.getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
  }
});

test('old section links open the matching view', async ({ page }) => {
  for (const [hash, view] of [
    ['sections', 'tension-and-drops'],
    ['tension', 'tension-and-drops'],
    ['automation', 'automation'],
    ['callresponse', 'call-and-response'],
  ] as const) {
    await page.goto(`/arrange#${hash}`);
    await expect(page).toHaveURL(new RegExp(`/arrange\\?view=${view}$`));
  }
});

test('the build and drop demo starts and stops', async ({ page }) => {
  await page.goto('/arrange?view=tension-and-drops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const panel = page.getByRole('region', { name: 'Build and drop' });
  const play = panel.getByRole('button', { name: 'Hear a build and drop' });
  await play.click();
  const stop = panel.getByRole('button', { name: 'Stop' });
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  await stop.click();
  await expect(play).toHaveAttribute('aria-pressed', 'false');
});

test('the three recipes are tabs in the guide', async ({ page }) => {
  await page.goto('/arrange?view=tension-and-drops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const guide = page.getByRole('complementary', { name: 'Guide' });
  await expect(guide.getByText('Remove the kick and bass.')).toBeVisible();
  await guide.getByRole('radio', { name: 'Build-up' }).click();
  await expect(guide.getByText('Start a snare roll.')).toBeVisible();
  await guide.getByRole('radio', { name: 'Drop' }).click();
  await expect(guide.getByText('Bring everything back on beat 1.')).toBeVisible();
});

test('the automation shapes are labelled drawings in three groups', async ({ page }) => {
  await page.goto('/arrange?view=automation');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.getByRole('heading', { name: 'Shapes and what they are for' })).toBeVisible();
  for (const name of ['Ramp', 'Late rush', 'Snap back', 'Steps', 'Wobble'])
    await expect(page.getByRole('img', { name: new RegExp(`^${name}:`) })).toBeAttached();
  const groups = { Builds: 5, 'Releases and throws': 6, Rhythmic: 5 };
  for (const [name, count] of Object.entries(groups)) {
    const list = page.getByRole('list', { name, exact: true });
    await expect(list.getByRole('listitem')).toHaveCount(count);
    await expect(list.getByRole('img')).toHaveCount(count);
  }
  await expect(page.getByRole('button', { name: /^Hear it: / })).toHaveCount(16);
});

test('a shape can be heard and stopped', async ({ page }) => {
  await page.goto('/arrange?view=automation');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const play = page.getByRole('button', { name: 'Hear it: Late rush' });
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await play.click();
  const stop = page.getByRole('button', { name: 'Stop: Late rush' });
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  // Only one shape plays at a time.
  await expect(page.getByRole('button', { name: /^Stop: / })).toHaveCount(1);
  await stop.click();
  await expect(play).toHaveAttribute('aria-pressed', 'false');
});

test('starting another shape stops the first, and a shape stops itself', async ({ page }) => {
  await page.goto('/arrange?view=automation');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  // 240 BPM would be shorter, but the default two bars are under five seconds anyway.
  await page.getByRole('button', { name: 'Hear it: Ramp' }).click();
  await page.getByRole('button', { name: 'Hear it: Gate' }).click();
  await expect(page.getByRole('button', { name: 'Hear it: Ramp' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page.getByRole('button', { name: 'Stop: Gate' })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Hear it: Gate' })).toHaveAttribute(
    'aria-pressed',
    'false',
    { timeout: 10_000 },
  );
});

test('the shape can drive the filter or the volume', async ({ page }) => {
  await page.goto('/arrange?view=automation');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const group = page.getByRole('radiogroup', { name: 'The shape moves' });
  const filter = group.getByRole('radio', { name: 'Filter cutoff' });
  const volume = group.getByRole('radio', { name: 'Volume' });
  await expect(filter).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('button', { name: 'Hear it: Wobble' }).click();
  await volume.click();
  await expect(volume).toHaveAttribute('aria-checked', 'true');
  await expect(filter).toHaveAttribute('aria-checked', 'false');
  // Changing the control stops the sound.
  await expect(page.getByRole('button', { name: /^Stop: / })).toHaveCount(0);
});

test('the automation guide has the lesson, the moves and the Live techniques', async ({ page }) => {
  await page.goto('/arrange?view=automation');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const guide = page.getByRole('complementary', { name: 'Guide' });
  // The lesson from the owner's notes opens first, unchanged.
  await expect(guide.getByRole('heading', { name: 'Draw automation in Live' })).toBeVisible();

  await guide.getByRole('radio', { name: 'Moves' }).click();
  await expect(guide.getByRole('heading', { name: 'Moves to try' })).toBeVisible();
  const moves = guide.getByRole('list', { name: 'Moves to try' });
  await expect(moves.getByRole('listitem')).toHaveCount(8);
  await expect(moves.getByRole('heading', { name: 'Throw on the last word' })).toBeVisible();

  await guide.getByRole('radio', { name: 'In Live' }).click();
  await expect(guide.getByRole('heading', { name: 'Automation techniques in Live' })).toBeVisible();
  for (const name of [
    'Automation Mode',
    'Curve a segment',
    'Draw Mode',
    'Re-Enable Automation',
    'Lock Envelopes',
    'Simplify an envelope',
  ])
    await expect(guide.getByRole('heading', { name, exact: true })).toBeAttached();
});

for (const width of [375, 390, 768, 1440]) {
  test(`arrange charts fit the page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const view of ['structure', 'tension-and-drops', 'automation', 'call-and-response']) {
      await page.goto(`/arrange?view=${view}`);
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, view).toBeLessThanOrEqual(0);
    }
  });
}

test('the tension table lists six techniques and plays one at a time', async ({ page }) => {
  await page.goto('/arrange?view=tension-and-drops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.getByRole('heading', { name: 'What creates tension' })).toBeVisible();
  const table = page.getByRole('table', { name: 'What creates tension' });
  await expect(table.locator('tbody tr')).toHaveCount(6);
  for (const name of ['Riser', 'Drum rolls', 'Brief silence'])
    await expect(table.getByRole('rowheader', { name })).toBeVisible();
  // Each technique has its own example, and only one plays at a time.
  await expect(table.getByRole('button', { name: /^Hear it: / })).toHaveCount(6);
  await table.getByRole('button', { name: 'Hear it: Riser' }).click();
  await expect(table.getByRole('button', { name: 'Stop: Riser' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await table.getByRole('button', { name: 'Hear it: Brief silence' }).click();
  await expect(table.getByRole('button', { name: 'Hear it: Riser' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await table.getByRole('button', { name: 'Stop: Brief silence' }).click();
  await expect(table.getByRole('button', { name: /^Stop: / })).toHaveCount(0);
});

test('the tension table becomes cards on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/arrange?view=tension-and-drops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.getByRole('table', { name: 'What creates tension' })).toBeHidden();
  await expect(
    page.getByRole('list', { name: 'What creates tension' }).getByRole('listitem'),
  ).toHaveCount(6);
});

test('the snare roll example plays, shows where the hits fall and stops', async ({ page }) => {
  await page.goto('/arrange?view=tension-and-drops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await page.getByRole('radio', { name: 'Snare roll' }).click();
  const panel = page.getByRole('region', { name: 'What a snare roll is' });
  await expect(
    panel.getByRole('img', { name: /Bar 1, 1\/4 notes: 4 hits\. Bar 2, 1\/8 notes: 8 hits\./ }),
  ).toBeVisible();
  const play = panel.getByRole('button', { name: 'Hear the roll' });
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await play.click();
  const stop = panel.getByRole('button', { name: 'Stop', exact: true });
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  await stop.click();
  await expect(panel.getByRole('button', { name: 'Hear the roll' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

test('the elastic feel and the transitions are tabs beside the tension table', async ({ page }) => {
  await page.goto('/arrange?view=tension-and-drops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await page.getByRole('radio', { name: 'Elastic feel' }).click();
  await expect(page.getByRole('region', { name: 'That elastic feel' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The sidechain pump' })).toBeVisible();
  await page.getByRole('radio', { name: 'Transitions' }).click();
  await expect(page.getByRole('table', { name: 'Transition effects' })).toBeVisible();
});

test('call and response switches between 4, 8 and 16 bars', async ({ page }) => {
  await page.goto('/arrange?view=call-and-response');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const sizes = page.getByRole('radiogroup', { name: 'Phrase length' });
  // It opens on four bars, as before.
  await expect(sizes.getByRole('radio', { name: '4 bars' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(
    page.getByRole('img', { name: /^4 bars\. Call: bars 1 to 2, .* Response: bars 3 to 4/ }),
  ).toBeVisible();

  await sizes.getByRole('radio', { name: '8 bars' }).click();
  await expect(
    page.getByRole('img', {
      name: /^8 bars\. Call: bars 1 to 4, .*bars 7 to 8, New ending\. Fill or gap: bar 8/,
    }),
  ).toBeVisible();

  await sizes.getByRole('radio', { name: '16 bars' }).click();
  await expect(sizes.getByRole('radio', { name: '16 bars' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(
    page.getByRole('img', {
      name: /^16 bars\. Call: bars 1 to 8, .*Inside: bars 1 to 4, Call; bars 5 to 8, Response/,
    }),
  ).toBeVisible();
  await expect(page.getByText('Each 8 bars is itself a 4-bar call')).toBeVisible();
});

test('a call and response phrase can be heard and stopped', async ({ page }) => {
  await page.goto('/arrange?view=call-and-response');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const play = page.getByRole('button', { name: 'Hear it: 4 bars' });
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await play.click();
  const stop = page.getByRole('button', { name: 'Stop: 4 bars' });
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  await stop.click();
  await expect(play).toHaveAttribute('aria-pressed', 'false');

  // Changing the length stops the sound, and the button follows the length.
  await play.click();
  await page.getByRole('radio', { name: '8 bars', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Hear it: 8 bars' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page.getByRole('button', { name: /^Stop: / })).toHaveCount(0);
});

test('the combined example shows every part and plays one thing at a time', async ({ page }) => {
  await page.goto('/arrange?view=call-and-response');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const panel = page.getByRole('region', { name: 'Put it all together' });
  await expect(
    panel.getByRole('img', { name: /^16 bars\. Lead: .*Answer: .*Bass: .*Drums: .*Fills: / }),
  ).toBeVisible();
  await expect(panel.getByRole('link', { name: 'What creates tension' })).toHaveAttribute(
    'href',
    '/arrange?view=tension-and-drops',
  );

  // How to build it in Live is a tab of the guide.
  const guide = page.getByRole('complementary', { name: 'Guide' });
  await guide.getByRole('radio', { name: 'In Live' }).click();
  await expect(guide.getByRole('heading', { name: 'How to do it in Live' })).toBeVisible();
  await expect(guide.getByText('Duplicate it.')).toBeVisible();

  await page.getByRole('button', { name: 'Hear it: 4 bars' }).click();
  await panel.getByRole('button', { name: 'Hear it: all the parts' }).click();
  await expect(panel.getByRole('button', { name: 'Stop: all the parts' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Hear it: 4 bars' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await panel.getByRole('button', { name: 'Stop: all the parts' }).click();
  await expect(page.getByRole('button', { name: /^Stop: / })).toHaveCount(0);
});

for (const width of [375, 390]) {
  test(`the 16-bar call and response chart fits a ${width}px phone`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/arrange?view=call-and-response');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await page.getByRole('radio', { name: '16 bars' }).click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
