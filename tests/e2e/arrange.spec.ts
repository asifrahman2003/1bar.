import { expect, test } from '@playwright/test';

test('the arrange page has its four sections', async ({ page }) => {
  await page.goto('/arrange');
  await expect(
    page.getByRole('heading', { level: 1, name: 'From an 8-bar loop to a full track' }),
  ).toBeVisible();
  for (const name of [
    'How to build a breakdown, a build-up and a drop',
    'Automation: make things move',
    'Call and response',
  ])
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
});

test('the build and drop demo starts and stops', async ({ page }) => {
  await page.goto('/arrange');
  const panel = page.getByRole('region', { name: 'Build and drop' });
  const play = panel.getByRole('button', { name: 'Hear a build and drop' });
  await play.click();
  const stop = panel.getByRole('button', { name: 'Stop' });
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  await stop.click();
  await expect(play).toHaveAttribute('aria-pressed', 'false');
});

test('the five automation shapes are labelled drawings', async ({ page }) => {
  await page.goto('/arrange');
  for (const name of ['Ramp', 'Late rush', 'Snap back', 'Steps', 'Wobble'])
    await expect(page.getByRole('img', { name: new RegExp(`^${name}:`) })).toBeVisible();
});

for (const width of [375, 768, 1440]) {
  test(`arrange charts fit the page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/arrange');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('the tension table lists six techniques and marks the ones in the demo', async ({ page }) => {
  await page.goto('/arrange');
  await expect(page.getByRole('heading', { name: 'What creates tension' })).toBeVisible();
  const table = page.getByRole('table', { name: 'What creates tension' });
  await expect(table.locator('tbody tr')).toHaveCount(6);
  for (const name of ['Riser', 'Drum rolls', 'Brief silence'])
    await expect(table.getByRole('rowheader', { name })).toBeVisible();
  await expect(table.getByText('Hear it in the demo above', { exact: false })).toHaveCount(4);
});

test('the tension table becomes cards on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/arrange');
  await expect(page.getByRole('table', { name: 'What creates tension' })).toBeHidden();
  await expect(
    page.getByRole('list', { name: 'What creates tension' }).getByRole('listitem'),
  ).toHaveCount(6);
});
