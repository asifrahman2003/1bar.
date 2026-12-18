/**
 * @file src/app/(site)/template.tsx
 * @author Asifur Rahman
 * @description The template for the (site) route group: eases each new page in. It sits inside the
 * group's layout, not the root one, so the frame around the page does not re-mount on every
 * route change.
 */

import type { ReactNode } from 'react';
import { PageTransition } from '@/components/motion/PageTransition';

export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
