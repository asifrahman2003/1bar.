/**
 * @file src/content/legal.ts
 * @author Asifur Rahman
 * @description The About, Privacy and Terms pages. Written in plain language to match the rest of
 * the site.
 *
 * The privacy page describes what the code actually does: keep it in step when that changes
 * (new storage, a new service, accounts). A test checks that no other code uses browser storage.
 */

import { SITE } from './site';

export const LEGAL_UPDATED = '6 December 2026';

export interface InfoBlock {
  heading: string;
  /** Paragraphs. A paragraph is either plain text or a list of [bold lead, text] items. */
  body: readonly (string | readonly (readonly [lead: string, text: string])[])[];
  /** Links shown under the block. */
  links?: readonly { label: string; href: string }[];
  /**
   * Stack this card under the one before it, in the same column. Short cards stack, so every
   * column of the grid ends on the same line.
   */
  stack?: boolean;
}

export interface InfoPage {
  href: string;
  /** Short name for the footer and the tab title. */
  label: string;
  title: string;
  intro: string;
  tag: string;
  tagColor: string;
  blocks: readonly InfoBlock[];
}

export const ABOUT: InfoPage = {
  href: '/about',
  label: 'About',
  title: `About ${SITE.wordmark}`,
  tag: 'About',
  tagColor: 'var(--color-amber)',
  intro: `${SITE.wordmark} is a music-production companion for Ableton Live: music-theory shortcuts, playable charts, arrangement and mixing guides, and a notebook of studio notes. Everything that can make a sound does, right in the browser. ${SITE.tagline}`,
  blocks: [
    {
      heading: 'Why it exists',
      body: [
        'My production notes were spread across three notebooks, and finding a chord that fits or the right drum pattern took longer than making the music. This site puts them in one place, in the order you build a track, and makes every chart playable.',
      ],
    },
    {
      heading: 'Who made it',
      body: [
        `${SITE.wordmark} is designed and built by ${SITE.author}. It is a personal project and a portfolio piece, not a company.`,
      ],
      links: [{ label: `${SITE.author}\u2019s portfolio`, href: SITE.portfolio }],
    },
    {
      heading: 'Where the content comes from',
      body: [
        [
          ['My notes.', 'Cards and notes marked "My notes" come from my own notebooks.'],
          [
            'Study guides.',
            'Notes marked "Study guide" are ones I wrote up while learning things my notebooks do not cover yet, from manuals, tutorials and practice. Where I am not sure of something, the page says so.',
          ],
          [
            'Lessons I learned from.',
            "Some notebook pages follow Ableton's free Learning Music site, which is linked from the Home page and the footer.",
          ],
        ],
      ],
    },
    {
      heading: 'How it is built',
      body: [
        [
          ['Next.js and TypeScript,', 'with the music theory written as small, tested functions.'],
          [
            'Web Audio.',
            'Every sound is synthesised in your browser, so the site needs no audio files.',
          ],
          ['No AI.', 'Nothing on the site calls an AI model.'],
          [
            'Live 12 Standard and Suite.',
            'I use Suite. The steps work in Standard too: devices that need Suite are tagged SUITE, with a Standard alternative.',
          ],
        ],
      ],
    },
    {
      heading: 'Version',
      body: [
        `This is version ${SITE.version}, a ${SITE.stage}. Everything works end to end, but pages and wording still change. If something looks wrong, or you have an idea, please get in touch.`,
      ],
      links: [{ label: 'Send a suggestion or report a problem', href: '/contact' }],
    },
    {
      heading: 'Not affiliated with Ableton',
      body: [
        `Ableton and Live are trademarks of Ableton AG. ${SITE.wordmark} is an independent project and is not made, endorsed or supported by Ableton. Other product names on the site belong to their owners.`,
      ],
    },
  ],
};

export const PRIVACY: InfoPage = {
  href: '/privacy',
  label: 'Privacy policy',
  title: 'Privacy policy',
  tag: 'Legal',
  tagColor: 'var(--color-blue)',
  intro: `The short version: ${SITE.wordmark} has no accounts, no cookies and no ads, your audio never leaves your computer, and the site keeps nothing you write to it.`,
  blocks: [
    {
      heading: 'What stays in your browser',
      body: [
        [
          [
            'Your audio files.',
            'The Reference page analyses a file inside your browser. It is never uploaded.',
          ],
          [
            'MIDI downloads.',
            'The .mid files are made in your browser and saved straight to your computer.',
          ],
          [
            'Your MIDI instrument.',
            'If you connect one, your browser asks first. The notes you play are read inside the page to sound and name them. They are not recorded or sent anywhere.',
          ],
          [
            'Three small settings.',
            'Your Skim choice in My notes, the ticks on the mastering checklist, and whether the site plays sound for each MIDI instrument you connect (saved under the instrument’s name) are kept in your browser’s local storage, so they are there next time. They never leave your device. Clear them by clearing this site’s data in your browser.',
          ],
          [
            'Everything else',
            'you change (a chord loop, a drum pattern, the mixer) lives only in the open page and is gone when you close it.',
          ],
        ],
      ],
    },
    {
      heading: 'What is collected',
      body: [
        [
          [
            'Page views, without cookies.',
            'The site uses Vercel Web Analytics to count page views and see which pages are used. It does not set cookies and does not identify you, and the numbers are only seen in total.',
          ],
          [
            'Hosting.',
            'The site is hosted on Vercel. Like any web host, Vercel handles each request, including your IP address, to deliver the page and keep the service secure. See Vercel’s privacy policy for how they handle it.',
          ],
          [
            'Messages you send.',
            'The Contact page has no server behind it. It opens your own email app with the message filled in, so the site never sees or stores what you write. Your email reaches me like any other email.',
          ],
          ['Nothing else.', 'There are no sign-ups, no tracking pixels and no ads.'],
        ],
      ],
      links: [
        { label: 'Vercel\u2019s privacy policy', href: 'https://vercel.com/legal/privacy-policy' },
      ],
    },
    {
      heading: 'Links to other sites',
      body: [
        'The site links to other websites, such as sample stores, plugin makers and video lessons. They have their own privacy policies, which apply once you follow a link.',
      ],
    },
    {
      stack: true,
      heading: 'Changes',
      body: [
        'If the site starts collecting anything new, this page will say so before it does, and the date at the top will change.',
      ],
    },
  ],
};

export const TERMS: InfoPage = {
  href: '/terms',
  label: 'Terms',
  title: 'Terms of use',
  tag: 'Legal',
  tagColor: 'var(--color-violet)',
  intro: `${SITE.wordmark} is free to use. By using it, you agree to these terms. They are short and in plain language.`,
  blocks: [
    {
      heading: 'Using the site',
      body: [
        'You can use the site, its tools and the MIDI files it makes for your own music, including music you release. You do not need to credit the site.',
      ],
    },
    {
      stack: true,
      heading: 'Protect your hearing',
      body: [
        'The site plays sound. Start with your volume low, especially on headphones, and turn it up slowly.',
      ],
    },
    {
      stack: true,
      heading: 'Links to other sites',
      body: [
        'Links to other websites are there because they are useful. Those sites are not run by this one, and their own terms apply.',
      ],
    },
    {
      heading: 'Guidance, not guarantees',
      body: [
        [
          [
            'It is for learning.',
            'The guides describe common ways of working. They are not the only right way, and they may contain mistakes.',
          ],
          [
            'Check device details in Live.',
            'Ableton changes Live between versions. If a control or menu is not where a page says, trust Live and its manual.',
          ],
          [
            'No warranty.',
            'The site is provided as it is, without any warranty. It is a beta, and features may change or stop working.',
          ],
        ],
      ],
    },
    {
      stack: true,
      heading: 'Who owns what',
      body: [
        `The site and its content are made by ${SITE.author}. Ableton and Live are trademarks of Ableton AG, and other product names belong to their owners. ${SITE.wordmark} is not affiliated with Ableton.`,
      ],
    },
    {
      heading: 'Samples and other people’s music',
      body: [
        [
          [
            'Sample sources are links, not licences.',
            'The Library page points to stores and sites. Each one has its own licence. Read it before you release music.',
          ],
          [
            'Sampling records needs permission.',
            'A remix, an edit or a sample of a released song usually needs the rights holder’s permission before you release it. The pages about this are general information, not legal advice.',
          ],
          [
            'Reference tracks.',
            'Only analyse files you have the right to use. The analysis happens on your computer.',
          ],
        ],
      ],
    },
    {
      stack: true,
      heading: 'Changes',
      body: [
        'These terms may change as the site does. The date at the top shows when they last changed.',
      ],
    },
  ],
};

export const CONTACT: InfoPage = {
  href: '/contact',
  label: 'Contact',
  title: 'Contact',
  tag: 'Contact',
  tagColor: 'var(--color-green)',
  intro: `Found a problem, have an idea, or want to say what helped? Write below and it goes straight to the developer.`,
  blocks: [
    {
      heading: 'Useful to include',
      body: [
        [
          ['The page,', 'and what you were doing when it went wrong.'],
          ['Your browser and device,', 'for example Chrome on a Mac, or Safari on an iPhone.'],
          ['For music questions,', 'the key, the tempo or the device in Live, if it matters.'],
        ],
      ],
    },
    {
      heading: 'How it works',
      body: [
        'Send opens your email app with the message filled in. Nothing is sent until you press send there, and the site does not store what you write. If your email app does not open, copy the address and write from anywhere.',
      ],
    },
  ],
};

export const INFO_PAGES: readonly InfoPage[] = [ABOUT, CONTACT, PRIVACY, TERMS];

/**
 * The only files that use browser storage, as the privacy page describes them (the Skim choice,
 * the mastering checklist and the MIDI sound choice). A test fails if storage shows up anywhere else.
 */
export const FILES_USING_STORAGE = [
  'src/components/notes/skim.ts',
  'src/components/master/FinalChecklist.tsx',
  'src/lib/midiConnection.ts',
] as const;
