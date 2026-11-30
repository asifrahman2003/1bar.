import type { MDXComponents } from 'mdx/types';

// Required by @next/mdx in the App Router. Note-specific element styling lives
// in src/components/notes (passed via the `components` prop), so this stays empty.
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
