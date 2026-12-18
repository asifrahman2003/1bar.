/**
 * @file src/components/devices/DeviceMenus.tsx
 * @author Asifur Rahman
 * @description "Modes and menus" on a device page: a filter (All, Oscillator, Filter…) and the
 * device's menus as reference tables packed into balanced columns. Exports DeviceMenus.
 */
'use client';

import { useState } from 'react';
import { RefTable, RefTableGrid, Segmented, Select, type RefTableData } from '@/components/v3';

/** Short names for the filter: "Oscillator type" → "Oscillator". */
const short = (t: string) => t.replace(/ (type|loop mode|mode|wave|shape)$/i, '');
const rowCount = (t: RefTableData) => t.groups.reduce((n, g) => n + g.rows.length, 0);
const key = (t: RefTableData) => t.id ?? t.title;

export function DeviceMenus({ tables }: { tables: readonly RefTableData[] }) {
  const [only, setOnly] = useState('all');
  const total = tables.reduce((n, t) => n + rowCount(t), 0);
  const shown = only === 'all' ? tables : tables.filter((t) => key(t) === only);
  const items = [
    { value: 'all', label: `All ${total}` },
    ...tables.map((t) => ({ value: key(t), label: `${short(t.title)} ${rowCount(t)}` })),
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {tables.length > 1 && (
          <>
            {/* A row of segments fits a desktop; a phone gets the same choice as a menu. */}
            <Segmented
              label="Show menus"
              size="sm"
              value={only}
              onChange={setOnly}
              items={items}
              className="max-[1023px]:hidden"
            />
            <Select
              label="Show menus"
              value={only}
              onChange={setOnly}
              options={items}
              className="min-[1024px]:hidden"
            />
          </>
        )}
        <span className="text-[12.5px] text-pretty text-faint">
          <b className="font-semibold text-dim">Bold</b> words are the knob names you will see on
          the device.
        </span>
      </div>
      <div className="v3-scroll min-h-0 flex-1 pr-0.5">
        <RefTableGrid>
          {shown.map((t) => (
            <RefTable key={key(t)} table={t} />
          ))}
        </RefTableGrid>
      </div>
    </div>
  );
}
