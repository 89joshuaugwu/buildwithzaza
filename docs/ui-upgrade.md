# UI/UX upgrade — November 2026

## Plan (what was analysed and decided)

The site was functional but visually inconsistent: an off-brand purple palette, Inter-only type with weights up to 850, a dozen ad-hoc radii, infinite decorative loops on project covers, 10–11px labels, unlabeled form fields, and the public nav rendering on top of the admin workspace. Several states were missing (shop/admin loading and errors, a real 404, form success focus).

The upgrade keeps every data flow, Firestore read/write, API route and auth check exactly as it was, and replaces the presentation layer:

1. **One design-token system** (`app/globals.css`) built from the brand kit.
2. **New shell**: header, mobile menu, footer, page transitions, skip link — public only; admin gets its own shell.
3. **Public pages** redesigned with purposeful motion and text animation.
4. **Admin** redesigned as a proper workspace with loading/empty/error states.
5. **Audit** against the VectorLab UX skills, fix hard-rule fails, verify the build.

## Design system

| Token | Value |
| --- | --- |
| Brand (indigo) | `#4431F0` light · `#8E85FF` dark (contrast-safe on ink) |
| Accent (amber) | `#FBB91F` — fills only, always with ink text |
| Ink / paper | `#0C1016` / `#F7F7F2` (from the OG image) |
| Fonts | Outfit (display, matches the logo's geometric wordmark) + Inter (body). Weights 400/500/600 only |
| Type floor | 12px for meta only; body 16px, secondary 14px |
| Radii | `rounded-sm` 10px (controls) · `rounded-md` 16px (cards) · `rounded-lg` 24px (feature panels) · full for avatars/dots |
| Spacing | Tailwind 4px scale used in 8pt steps |
| Motion | 100/150/200/300ms; ease-out enter, ease-in exit; transform/opacity only |

Component classes: `.btn` (+ `-primary`, `-secondary`, `-brand`, `-accent`, `-ghost`, `-danger`, `-sm`), `.icon-btn`, `.field`, `.label`, `.field-help`, `.field-error`, `.alert`, `.card`, `.card-interactive`, `.chip`, `.skeleton`, `.eyebrow`, `.display-xl/lg/md`, `.lead`, `.container-page`, `.section`. They live in `@layer components`, so Tailwind utilities still override them.

## What changed

**Shell**
- `components/site-chrome.tsx` renders the public header/footer on every route except `/admin`, plus a skip link.
- Header: brand mark from the logo kit (an uploaded logo from Site settings still wins), pill nav with animated active indicator and `aria-current`, hides while scrolling down and returns on scroll up, reading-progress bar, full-screen mobile menu with focus on open, Escape to close, scroll lock.
- Footer: brand, three link groups, outsized wordmark, back-to-top.
- `app/template.tsx` gives every route a 300ms fade-up entrance.
- Favicons, Apple touch icon, web manifest, Open Graph/Twitter image and per-page titles from the brand kit.

**Motion & text animation**
- Headlines rise word by word (`components/split-heading.tsx`, pure CSS, zero JS).
- Hero has a rotating word ("products / platforms / tools / ventures"), pauses when the tab is hidden.
- Stats count up once in view, from the real project list (no hard-coded numbers).
- Scroll reveals with 60ms stagger; project filter uses a shared-layout pill and animated grid reflow.
- Everything is static under `prefers-reduced-motion` (headlines, reveals, marquee, rotating word, count-up, header hide).

**Public pages**
- Home: new hero with "Right now" card driven by the existing profile fields, honest stats strip, selected work, monochrome stack marquee, ventures, a "How I work" process section, real-only testimonials, CTA.
- Work: sticky filter bar with counts, labelled search with clear button, empty state with reset.
- Case study: metadata panel, numbered challenge/approach/result, gallery, "Next project" link, per-project metadata.
- About, Ventures, Privacy (sticky table of contents), Shop (skeleton, error with retry, empty, accessible checkout dialog with focus trap and Escape).
- Contact and Start a project: linked labels, inline validation that clears as you type, email checked on blur, radio-card project types, real checkboxes for contact preferences, success state that takes focus.
- Real 404 (`app/not-found.tsx`), error boundary (`app/error.tsx`) and route loading skeletons.

**Admin**
- Own shell: sticky sidebar with signed-in account, mobile top bar with slide-in drawer, theme toggle.
- Overview with greeting, live counts, error/retry and quick actions.
- Projects/Testimonials/Products lists with thumbnails, skeletons, empty and error states.
- Inbox: unread markers, relative dates, expandable rows as real buttons, reply-by-email, `tel:` and WhatsApp links, named delete confirmations.
- Orders: stats + table with caption and loading rows.
- Forms: every label linked to its input, card layout, sticky save bar; uploads are keyboard-reachable with drag-and-drop for images.
- Site settings split into Brand, About you, Right-now steps; save errors are shown instead of failing silently.
- Login: split-screen brand panel, Google mark, password visibility toggle.

## Not changed

- `firestore.rules` — **no rule changes were needed**. If you ever do change them, they still need a manual publish in Firebase Console.
- API routes, Firebase/Cloudinary/Paystack logic, data shapes, seed scripts.
- `tsconfig.json` now excludes the stale `src/app`, `src/components` and `.backup-working-tree` copies (Next.js already ignored them; TypeScript was still type-checking them and failing on the new admin nav props).

## Known follow-ups

- `npm run lint` crashes with a circular-config error in `eslint.config.mjs` (pre-existing, unrelated to this change).
- The stale `src/app`, `src/components` and `.backup-working-tree` folders can be deleted when you're ready.
