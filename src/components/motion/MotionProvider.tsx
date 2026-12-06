/**
 * @file src/components/motion/MotionProvider.tsx
 * @author Asifur Rahman
 * @description Wraps the app in Motion's MotionConfig so every Motion animation respects the
 * visitor's reduced-motion setting. Exports MotionProvider.
 */
'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Every Motion animation follows the visitor's reduced-motion setting. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
