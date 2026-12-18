/**
 * @file src/components/info/ContactForm.tsx
 * @author Asifur Rahman
 * @description The contact form on the Contact page, with the email card and the page's side cards
 * stacked in the column beside it. Exports ContactForm and the mailtoLink helper.
 *
 * There is no backend: Send builds a mailto: link and opens the visitor's email app, so the site
 * never receives or stores a message.
 */
'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { OptionButton } from '@/components/ui/OptionButton';
import { SITE } from '@/content/site';
import { CONTACT_EMAIL } from '@/lib/contact';

const KINDS = ['Suggestion', 'Problem', 'Update or idea', 'Something else'] as const;
type Kind = (typeof KINDS)[number];

/** A mailto: link with the subject and body filled in. */
export function mailtoLink(to: string, kind: Kind, page: string, message: string): string {
  const subject = `${SITE.wordmark} ${kind.toLowerCase()}${page ? `: ${page}` : ''}`;
  const body = [
    message.trim(),
    '',
    page ? `Page: ${page}` : '',
    `Version: ${SITE.version} ${SITE.stage}`,
  ]
    .filter((line, i, all) => line !== '' || (i > 0 && all[i - 1] !== ''))
    .join('\n');
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * The contact form. There is no server: Send opens the visitor's email app with everything
 * filled in, so the site never receives or stores the message (see the Privacy page).
 */
export function ContactForm({
  side,
}: {
  /**
   * Cards for the column beside the form, under the email card (such as "Useful to include"
   * and "How it works").
   */
  side?: ReactNode;
}) {
  if (!CONTACT_EMAIL) {
    return (
      <div className="flex flex-col gap-2">
        <p className="m-0 rounded-[4px] border border-line bg-panel p-5 text-[15px] text-dim">
          The contact address is not set up yet. Set NEXT_PUBLIC_CONTACT_EMAIL and rebuild the site.
        </p>
        {side}
      </div>
    );
  }
  return <Form side={side} />;
}

/** The form itself, rendered only once a contact address is configured. */
function Form({ side }: { side?: ReactNode }) {
  const id = useId();
  const [kind, setKind] = useState<Kind>('Suggestion');
  const [page, setPage] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);

  // A real submit, so the browser checks `required` first. The link is rebuilt on each render
  // and kept on the form as data-mailto.
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.location.href = e.currentTarget.getAttribute('data-mailto') ?? '';
    setOpened(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on screen to copy by hand.
    }
  };

  const field =
    'w-full rounded-[4px] border border-line bg-well px-3 py-2.5 text-[15px] text-ink placeholder:text-faint focus:border-amber';

  return (
    // From 900px the form is as tall as the column beside it: the message box takes the extra
    // height, so the form never ends above the cards with an empty block under it.
    <div className="grid items-start gap-2 min-[900px]:grid-cols-[minmax(0,1fr)_clamp(300px,36%,420px)] min-[900px]:items-stretch">
      <form
        onSubmit={send}
        data-mailto={mailtoLink(CONTACT_EMAIL, kind, page.trim(), message)}
        aria-label="Contact form"
        className="flex flex-col gap-4 rounded-[4px] border border-line bg-panel p-5"
        style={{ borderTop: '3px solid var(--color-green)' }}
      >
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="label mb-2">What is it about?</legend>
          <div className="flex flex-wrap gap-1">
            {KINDS.map((k) => (
              <OptionButton
                key={k}
                on={kind === k}
                color="var(--color-green)"
                onClick={() => setKind(k)}
              >
                {k}
              </OptionButton>
            ))}
          </div>
        </fieldset>
        <label className="flex flex-col gap-2" htmlFor={`${id}-page`}>
          <span className="label">Which page? (optional)</span>
          <input
            id={`${id}-page`}
            className={field}
            value={page}
            onChange={(e) => setPage(e.target.value)}
            placeholder="For example: Drums, or Notes: Synth basics"
            autoComplete="off"
          />
        </label>
        <label className="flex flex-1 flex-col gap-2" htmlFor={`${id}-message`}>
          <span className="label">Your message</span>
          <textarea
            id={`${id}-message`}
            className={`${field} min-h-36 flex-1 resize-y`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            placeholder="What happened, or what would you like to see?"
          />
        </label>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {opened ? (
            <span role="status" className="text-[14px] text-dim">
              Your email app should open. Press send there.
            </span>
          ) : null}
          <button type="submit" className="btn-primary">
            Send
          </button>
        </div>
      </form>
      <div className="flex min-w-0 flex-col gap-2">
        <aside
          aria-label="Email"
          className="flex flex-col gap-3 rounded-[4px] border border-line bg-inset p-5"
        >
          <span className="label">Or write directly</span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-mono text-[14px] break-all text-amber underline-offset-2 hover:underline"
          >
            {CONTACT_EMAIL}
          </a>
          <button type="button" className="opt opt-ghost self-start" onClick={copy}>
            {copied ? 'Copied' : 'Copy address'}
          </button>
        </aside>
        {side}
      </div>
    </div>
  );
}
