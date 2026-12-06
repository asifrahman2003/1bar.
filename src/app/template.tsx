/**
 * @file src/app/template.tsx
 * @author Asifur Rahman
 * @description The App Router template that eases each new page in. Unlike a layout, a template
 * re-mounts on every route change, which is what lets each page animate on arrival.
 */

'use client';

import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { EASE_OUT } from '@/components/motion/Reveal';

// True until the first page has mounted. The first load is never animated, so
// the server HTML paints straight away; later page changes fade and lift in.
let firstLoad = true;

/** Re-mounts on every route change, so each new page eases in. */
export default function Template({ children }: { children: ReactNode }) {
  const [animateIn] = useState(() => !firstLoad);

  useEffect(() => {
    firstLoad = false;
  }, []);

  return (
    <motion.div
      initial={animateIn ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
