# Keian Luxandor website — structure rules

One **Next.js 16 (App Router) + TypeScript** app with plain CSS: the shop at `/` and the staff admin panel at `/admin/*`.
Do not switch to Vite, React Router or Tailwind. Backend (Spring Boot) is in `../../backend`, database in `../../database`.

## Folders (`src/`)

```
app/          routes only — one folder per web address; page.tsx sets the address + title and shows one …Page component
  (shop)/       shop frame (layout.tsx) and every shop address; (auth)/ = login, register
  admin/        admin frame (layout.tsx, admin.css) and every /admin address
  globals.css · tokens.css (ALL colours) · fonts.css
components/   one folder per area: home catalog product search wishlist cart checkout orders payments
              account auth contact info common layout providers · admin/ (admin only) · ui/ (shared)
              Screens are named …Page.tsx (HomePage, RingsPage, OrdersPage …) and live in their area folder.
config/       site settings and content: site, navigation, footer, home, categories, company, infoPages, ringGuide, i18n (languages)
lib/          non-visual code: api/ (backend calls; api/admin/ for admin), types/, catalog/, shop/,
              validators/, mock/ (demo data), admin/ (admin helpers), hooks/, formatPrice, storage, text
test/         setup.ts + every test (unit, component, e2e)
```

`src/pages/` must not exist: Next.js would treat it as a second router.

## Rules

1. Every address = one folder in `app/` with a tiny `page.tsx` that shows one `…Page` component from `components/`.
2. Never mix shop and admin: shop code must not import `components/admin`, `lib/admin`, `lib/api/admin`,
   `lib/types/admin` or `lib/mock/admin`, and admin code must not import shop components.
   Anything both need goes in `components/ui`, `lib/` or `config/`.
3. Colours only from `app/tokens.css` (CSS variables) — no hex colours in components or their CSS; in TypeScript use
   `'var(--metal-yellow-gold)'`-style values. Fonts: Jost everywhere, Ibarra Real Nova only in the main menu — nothing else.
4. Types in `lib/types/`, backend calls in `lib/api/`, settings and content in `config/`, demo data in `lib/mock/`.
5. Imports use `@/` (= `src/`); same-folder imports use `./`.
6. A style is written in ONE place: the CSS file next to its component (`Header.tsx` ↔ `Header.css`), shared styles in `globals.css`.
   No second file that changes the same thing, no `body .x` to win over another file. First line of each file: `/* STYLE OF: … */`.
7. New file, new class name or moved file: add it to `WHERE-TO-CHANGE.md` (a test checks the paths).
8. Before saving: `npm run build` (zero TypeScript errors), `npm run lint`, `npm test`.
