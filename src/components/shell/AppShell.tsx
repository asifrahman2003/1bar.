/**
 * @file src/components/shell/AppShell.tsx
 * @author Asifur Rahman
 * @description The frame around every app page, modelled on Live: the control bar on top, the
 * sidebar on the left (a bottom bar on phones), the page, and the loop dock under the pages that
 * set `dock: true` in src/content/site.ts. The grid itself lives in src/styles/v3.css (.v3-app).
 * Exports AppShell.
 */
'use client';

import { usePathname } from 'next/navigation';
import { Suspense, useState, type ReactNode } from 'react';
import { QueryBridge } from '@/hooks/useQuery';
import { navItemFor } from '@/content/site';
import { ControlBar } from './ControlBar';
import { Sidebar } from './Sidebar';
import { LoopDock } from './LoopDock';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showDock = navItemFor(pathname)?.dock ?? false;
  // Kept for the visit only: the layout stays mounted between pages, and nothing is stored.
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="v3-app" data-collapsed={collapsed}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-primary"
      >
        Skip to content
      </a>
      <ControlBar />
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <main id="main" className="v3-main">
        {/*
          The column the pages not yet split into views were written for. A page built from
          <Columns> fills the whole area instead (see .v3-page in v3.css).
          Pages read ?view= through useQueryParam, not useSearchParams, so they render on the
          server; only the bridge needs a Suspense boundary.
        */}
        <Suspense fallback={null}>
          <QueryBridge />
        </Suspense>
        <div className="v3-page">{children}</div>
      </main>
      {showDock ? <LoopDock /> : null}
    </div>
  );
}
