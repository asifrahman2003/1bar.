/**
 * @file tests/e2e/home.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the home page: the sixteen pads, the hero beat, the process
 * stages and the lesson cards and links.
 */

import { expect, test } from '@playwright/test';

test.describe('home', () => {
  test('shows sixteen pads in the site key', async ({ page }) => {
    await page.goto('/');
    const pads = page.getByRole('group', { name: 'Pads in A Minor' });
    await expect(pads.getByRole('button')).toHaveCount(16);
    await expect(pads.getByText('TAP TO PLAY · A Minor')).toBeVisible();
    await pads.getByRole('button', { name: 'Play Am' }).click();
  });

  test('the hero plays and stops a beat', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Play a beat' }).click();
    const stop = page.getByRole('button', { name: 'Stop the beat' });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await stop.click();
    await expect(page.getByRole('button', { name: 'Play a beat' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('picking a process stage shows what to do in it', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /^1 Idea/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('heading', { name: 'Start from a reference' })).toBeVisible();
    await page.getByRole('button', { name: /^8 Mix/ }).click();
    await expect(page.getByRole('button', { name: /^8 Mix/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByText('STAGE 8 OF 9', { exact: false })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Mix for clarity' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open the mix template' })).toHaveAttribute(
      'href',
      '/mix',
    );
  });

  test('lesson links open in a new tab', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: /Song structure/ });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('each lesson card goes to its own chapter, three to a row on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const grid = page
      .getByRole('link', { name: /Getting started/ })
      .locator('xpath=ancestor::ul[1]');
    expect(
      await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
    ).toBe(3);
    for (const [title, url] of [
      ['Getting started', 'https://learningmusic.ableton.com/index.html'],
      ['Beats', 'https://learningmusic.ableton.com/make-beats/make-beats.html'],
      [
        'Notes and scales',
        'https://learningmusic.ableton.com/notes-and-scales/notes-and-scales.html',
      ],
      ['Chords', 'https://learningmusic.ableton.com/chords/chords.html'],
      ['Basslines', 'https://learningmusic.ableton.com/make-basslines/make-basslines.html'],
      ['Melodies', 'https://learningmusic.ableton.com/make-melodies/make-melodies.html'],
      ['Song structure', 'https://learningmusic.ableton.com/song-structure/song-structure.html'],
      ['Advanced topics', 'https://learningmusic.ableton.com/advanced-topics/advanced-topics.html'],
      ['Oscillators, filters, envelopes, LFOs', 'https://learningsynths.ableton.com/'],
    ] as const) {
      await expect(
        page.getByRole('link', { name: new RegExp(`^LEARNING (MUSIC|SYNTHS) ${title}`) }),
      ).toHaveAttribute('href', url);
    }
  });
});
