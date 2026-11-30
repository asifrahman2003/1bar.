import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // .md/.mdx are listed so MDX files can be imported (src/content/notes/*.mdx).
  // No route is written in MDX; pages stay .tsx.
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
};

// No remark/rehype plugins: Turbopack needs serializable loader options.
const withMDX = createMDX({});

export default withMDX(nextConfig);
