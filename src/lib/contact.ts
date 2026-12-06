/**
 * @file src/lib/contact.ts
 * @author Asifur Rahman
 * @description The address the Contact page writes to.
 *
 * It is not in the code: set NEXT_PUBLIC_CONTACT_EMAIL in `.env.local` for local work and in the
 * Vercel project's environment variables for the live site. Next.js puts it into the page at
 * build time. Without it, the Contact page says so.
 */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? '';
