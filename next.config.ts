/**
 * @file next.config.ts
 * @author Asifur Rahman
 * @description Next.js config: strict mode, MDX support for the notes, and a build-log line that
 * says whether the contact address is set.
 */

import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // .md/.mdx are listed so MDX files can be imported (src/content/notes/*.mdx).
  // No route is written in MDX; pages stay .tsx.
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
};

// Say in the build log whether the Contact page will have an address (never the address itself),
// so a deploy without NEXT_PUBLIC_CONTACT_EMAIL is easy to spot in Vercel's build logs.
console.log(
  `Contact form: ${process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ? 'address set' : 'NEXT_PUBLIC_CONTACT_EMAIL is NOT set, the form will be hidden'}`,
);

// No remark/rehype plugins: Turbopack needs serializable loader options.
const withMDX = createMDX({});

export default withMDX(nextConfig);
