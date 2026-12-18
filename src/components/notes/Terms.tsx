/**
 * @file src/components/notes/Terms.tsx
 * @author Asifur Rahman
 * @description `<Terms>` for the notes: wraps a plain Markdown list of "**Term.** What it means"
 * items and shows it as a v3 term table. Exports `Terms`, a server component.
 *
 * The Markdown inside stays a normal list, so the note source reads the same and the search
 * index still finds every bold lead. Here the lead becomes the term: "Cutoff (Freq, Frequency)."
 * gives the term "Cutoff" with "Freq, Frequency" under it, and a leading ★ becomes a tag.
 */

import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { TermTable, type RefNodeRow } from '@/components/v3';

type WithChildren = ReactElement<{ children?: ReactNode }>;

const isElement = (n: ReactNode): n is WithChildren => isValidElement(n);

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((c) =>
      typeof c === 'string' || typeof c === 'number'
        ? String(c)
        : isElement(c)
          ? textOf(c.props.children)
          : '',
    )
    .join('');
}

/** "★ Cutoff (Freq, Frequency)." → term, variants and tags. */
function parseLead(lead: string, starTag: string): Pick<RefNodeRow, 'term' | 'variants' | 'tags'> {
  let term = lead.trim().replace(/[.:]$/, '');
  const tags: string[] = [];
  if (term.startsWith('★')) {
    term = term.slice(1).trim();
    tags.push(starTag);
  }
  const alias = /^(.+?) \((.+)\)$/.exec(term);
  return {
    term: alias?.[1] ?? term,
    variants: alias?.[2],
    tags: tags.length ? tags : undefined,
  };
}

/** One list item: the bold lead, then everything after it. */
function rowOf(item: ReactNode, starTag: string, label: string): RefNodeRow {
  const parts = isElement(item) ? Children.toArray(item.props.children) : [];
  const [lead, ...rest] = parts;
  if (!isElement(lead)) {
    throw new Error(`<Terms label="${label}">: every item must start with a **bold term**.`);
  }
  if (typeof rest[0] === 'string') rest[0] = rest[0].replace(/^\s+/, '');
  return { ...parseLead(textOf(lead.props.children), starTag), text: rest };
}

export function Terms({
  label,
  columns,
  starTag = 'Use first',
  children,
}: {
  /** Names the table for screen readers; usually the section heading. */
  label: string;
  columns?: readonly [string, string];
  /** The tag a leading ★ becomes. */
  starTag?: string;
  /** One Markdown list. */
  children?: ReactNode;
}) {
  const list = Children.toArray(children).find(isElement);
  if (!list) throw new Error(`<Terms label="${label}"> needs a Markdown list inside it.`);
  const rows = Children.toArray(list.props.children)
    .filter(isElement)
    .map((item) => rowOf(item, starTag, label));
  return <TermTable label={label} rows={rows} columns={columns} />;
}
