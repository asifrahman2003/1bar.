/**
 * @file src/app/(app)/layout.tsx
 * @author Asifur Rahman
 * @description The layout for every app page (Write, Build, Finish and Keep): the v3 app shell.
 * `(app)` is a route group, so it adds nothing to the URLs.
 */

import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
