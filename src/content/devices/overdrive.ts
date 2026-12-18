/**
 * @file src/content/devices/overdrive.ts
 * @author Asifur Rahman
 * @description The device guide for Overdrive: hotspots on the Live 12 Reference Manual's figure of
 * Overdrive, with text checked against the Live 12 manual, section 30.27.
 */

import type { DeviceGuide } from './types';

export const OVERDRIVE: DeviceGuide = {
  slug: 'overdrive',
  name: 'Overdrive',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'A guitar-pedal style distortion with a band-pass filter in front. It can be pushed very hard and still keep its dynamics.',
  note: 'saturation-and-distortion',
  manualSection: '30.27',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#overdrive',
  images: [
    {
      id: 'overdrive/device',
      label: 'Device',
      alt: 'Overdrive in Live 12: an X-Y display of the band-pass filter, frequency and width fields below it, Drive and Tone knobs, and Dynamics and Dry/Wet sliders.',
      source: 'manual',
      hotspots: [
        {
          id: 'xy',
          x: 14,
          y: 44,
          w: 202,
          h: 124,
          name: 'X-Y display',
          does: 'The band-pass filter before the distortion. Drag sideways for frequency, up and down for width.',
          kind: 'section',
        },
        {
          id: 'freq',
          x: 12,
          y: 170,
          w: 100,
          h: 32,
          name: 'Frequency',
          does: 'The centre of the filter band that goes into the distortion.',
          start: 'Around 1 to 2 kHz for a mid-heavy, pedal-like bite.',
        },
        {
          id: 'width',
          x: 116,
          y: 170,
          w: 100,
          h: 32,
          name: 'Width',
          does: 'How wide the filter band is. Wide keeps more lows and highs.',
        },
        {
          id: 'drive',
          x: 16,
          y: 204,
          w: 96,
          h: 100,
          name: 'Drive',
          does: 'How much distortion. Even 0% still distorts a little.',
          start: '30 to 50% for crunch, 100% for full fuzz.',
        },
        {
          id: 'tone',
          x: 118,
          y: 204,
          w: 96,
          h: 100,
          name: 'Tone',
          does: 'An EQ after the distortion. Higher is brighter.',
          start: 'Turn it down if the distortion fizzes.',
        },
        {
          id: 'dynamics',
          x: 12,
          y: 306,
          w: 206,
          h: 32,
          name: 'Dynamics',
          does: 'Low values compress more as you add drive; high values keep more of the dynamics.',
        },
        {
          id: 'drywet',
          x: 12,
          y: 338,
          w: 206,
          h: 34,
          name: 'Dry/Wet',
          does: 'Balance between distorted and clean signal.',
          start: 'Under 50% on bass to keep the clean low end.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Pedal-style drive and fuzz that stays punchy: gritty basses, biting leads, guitars and crunchy drums.',
    goodOn: ['Bass synths', 'Leads', 'Guitars', 'Drum loops'],
    startHere: [
      'Drive 40%, Tone 50%, Dynamics 50%, Dry/Wet 100% on a lead.',
      'Frequency around 800 Hz with a narrow width for a honky, mid-range snarl.',
      'Dry/Wet 30 to 50% on a bass to add grit but keep the sub clean.',
    ],
    watchOut:
      'More drive makes it louder and fools your ears. Compare at the same level with the device off.',
    pairsWith: ['Cabinet', 'Amp', 'EQ Eight', 'Auto Filter'],
  },
  tryThis: [
    'Put Overdrive on a bass, Drive at 100%, then drag the X-Y dot from left to right: the grit moves from low growl to thin buzz.',
    'Turn Dynamics from 0% to 100% at full drive: the sound goes from squashed and flat to punchier.',
    'Follow Overdrive with Cabinet: the fizz softens into a speaker-like tone.',
  ],
  mistakes: [
    'Distorting the whole low end of a bass: blend with Dry/Wet, or band-pass the drive away from the sub.',
    'Expecting Drive at 0% to be clean: it still adds some distortion, so bypass the device to compare.',
  ],
};
