# buildwithzaza

Joshua Chimaobi Ugwu's personal site — portfolio, ventures, marketplace, and hire intake. Next.js 16 (App Router) + Tailwind v4 + Firebase + Cloudinary.

## Public portfolio

The Next.js App Router uses the root `app/` and `components/` directories. Shared data and Firebase code live in `src/lib/`. The older page trees under `src/` are excluded from the build.

- `app/globals.css` sets theme tokens and form styles. `app/studio.css` provides public layouts. `app/cinema.css` styles the opening, project chapters, and interior pages. The initial theme is dark.
- `components/three/` renders the Inset monogram from `public/film/inset.glb` in Three.js. The separate orange cap and the layers of the body move with scroll. The section illustrations use the matching outlines from `components/inset-profile.ts`. Drag to rotate, click or press Enter to spin. The matching poster in `public/film/` covers reduced motion, data saver, and unavailable WebGL. Rendering stops outside the viewport.
- `components/film.tsx` syncs the opening, chapter transitions, and closing landscape with native scrolling via GSAP ScrollTrigger. Each sticky chapter has a separate in-flow marker for resizing and keyboard navigation. The reduced motion layout presents each project without pinning.
- The homepage displays the first four featured projects and links to the full archive. The archive includes ZazaGuard and ZazaLens from `src/lib/data/tools.ts` unless Firestore supplies the same slugs. The ventures filter also recognizes the editor’s spotlight flag.
- Local cover images match named Cloudinary assets in `src/lib/data/covers.ts`. New uploads use optimized Cloudinary previews. Case studies keep the full-size originals linked.
- The editor’s bio and build log appear on About. The old August 2026 ESUT announcements are suppressed. Home and About open the in-site reader at `/resume`.
- The reader loads PDF.js or the Word viewer on demand. PDF supports text selection, thumbnails and zoom. DOCX uses an isolated frame. Legacy DOC and the DOCX fallback use a text preview. `/resume/file` streams the original upload from the profile’s Cloudinary account. The upload limit is 10 MB.
- `/admin` manages projects, products, testimonials, profile settings, messages and orders. Checkout still uses server-side Paystack verification.

## Setup

1. `npm install` (`.npmrc` handles the peer-deps issue)
2. Copy `.env.example` to `.env.local`, fill in Firebase + Cloudinary + Paystack values
3. Upload a résumé from `/admin/profile` to show the résumé links
4. `npm run dev` → http://localhost:3000

## Setting up admin access (do this before you can log in)

1. **Firebase Console → Authentication → Sign-in method** — enable both **Google** and **Email/Password** providers.
2. **Create your account** — easiest path: Authentication → Users → Add user, using `joshuaugwu89@gmail.com` (or whatever `NEXT_PUBLIC_ADMIN_EMAIL` is set to) and a password. Or just hit `/admin/login` and use "Continue with Google" with that same Google account — either method works, since both are checked against the same allowed email.
3. Go to `/admin/login`. Anyone who signs in with a *different* email — Google or password, doesn't matter — gets silently signed back out. Only `NEXT_PUBLIC_ADMIN_EMAIL` gets through.

## Seeding your data

```bash
node --env-file=.env.local scripts/seed-profile.mjs
node --env-file=.env.local scripts/seed-projects.mjs
```

See `scripts/README.md` for details. After running these, everything is editable from `/admin` — no more touching code to update a project description, swap a screenshot, or list something for sale.

## Firestore rules

`firestore.rules` matches `docs/firestore-schema.md`. Copy its contents into **Firebase Console → Firestore Database → Rules → paste → Publish** — manual, every time, no way around it. Firestore only — no Realtime Database or Storage rules needed (Cloudinary handles files).

## Gotchas carried over from your other builds

- **firebase-admin is pinned to `^13.0.0`** — v14 breaks with an `ERR_REQUIRE_ESM` conflict, same issue as AcadeGrade v2 and RollMark.
- **`FIREBASE_ADMIN_PRIVATE_KEY`** — `admin.ts` already handles Vercel's escaped-newline issue.
- **Firestore security rules need manual publish in the Firebase Console.**
- **Cloudinary** — always direct `fetch()` to `/auto/upload` with an unsigned preset. Never install the SDK.
- **`ssr: false` + `next/dynamic`**: only legal inside a Client Component — `hero-scene-loader.tsx` owns that boundary.
- **Paystack verification is server-side only** (`/api/paystack/verify`), must stay on the Node runtime.
- **Orders have no de-duplication on `paystackRef` yet.**
- **Admin route protection is client-side** (an auth check in `admin/layout.tsx`), not middleware. The actual security boundary is `firestore.rules` — `isAdmin()` gates every write regardless of what the UI does, so this is fine for a single-admin dashboard, but it's worth knowing the layout check alone isn't what's protecting the data.

## Release checks

Use Node 22.18+ or Node 24. Run `npm ci`, `npm run lint`, `node --test tests/*.test.mjs` and `npm run build` with the environment configured. Check the scene, keyboard navigation, both color themes, gallery, filters and responsive layout before deploying.
