/**
 * @file src/app/opengraph-image.tsx
 * @author Asifur Rahman
 * @description The link-preview image for the whole site, drawn as a 1200x630 PNG: the `1bar.`
 * wordmark, one bar of a house beat as coloured steps, and the tagline.
 */

import { ImageResponse } from 'next/og';
import { SITE } from '@/content/site';

// File-convention exports: Next.js finds this file by its name, generates the PNG and adds
// the og:image tags (with this alt text and size) to every page.
export const alt = `${SITE.wordmark} ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const AMBER = '#FFB32C';
const TRACKS = ['#F598B4', '#7CC4F5', '#7EE0B0', '#B79CF5', '#FF8A4C', '#F2E55C'];
// One bar of a house beat, as 16 steps per row.
const ROWS = [
  [0, 4, 8, 12],
  [4, 12],
  [2, 6, 10, 14],
  [0, 3, 6, 8, 11, 14],
];

export default function OpengraphImage() {
  // ImageResponse (Satori) supports a subset of CSS: only flex layout, so every element with
  // children sets display: flex, and colours are literal values, not CSS variables.
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#1A1A1A',
        color: '#EDEDED',
        padding: '72px 80px',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', fontSize: 132, fontWeight: 600 }}>
        <span style={{ letterSpacing: -4 }}>1bar</span>
        <span style={{ color: AMBER }}>.</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {ROWS.map((hits, r) => (
          <div key={r} style={{ display: 'flex', gap: 8 }}>
            {Array.from({ length: 16 }, (_, s) => (
              <div
                key={s}
                style={{
                  width: 56,
                  height: 26,
                  borderRadius: 4,
                  background: hits.includes(s) ? TRACKS[r] : s % 4 === 0 ? '#323232' : '#262626',
                  border: s === 0 ? `2px solid ${AMBER}` : '2px solid transparent',
                }}
              />
            ))}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 44, fontWeight: 500 }}>{SITE.tagline}</div>
        <div style={{ fontSize: 26, color: '#B0B0B0' }}>
          Chords, drums, arrangement and mixing for Ableton Live, playable in the browser.
        </div>
      </div>
    </div>,
    size,
  );
}
