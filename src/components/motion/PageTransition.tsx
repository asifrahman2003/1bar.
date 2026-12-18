/**
 * @file src/components/motion/PageTransition.tsx
 * @author Asifur Rahman
 * @description Eases each new page in. Rendered by the route groups' `template.tsx` files, which
 * re-mount on every route change, so the page animates on arrival while the shell around it (the
 * control bar and sidebar, or the info pages' header) stays put. Exports PageTransition.
 */
'use client';

import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { EASE_OUT } from './Reveal';

// True until the first page has mounted. The first load is never animated, so the server HTML
// paints straight away; later page changes fade and lift in. Module scope, so moving between the
// two route groups counts as a later change too.
let firstLoad = true;

export function PageTransition({ children }: { children: ReactNode }) {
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
