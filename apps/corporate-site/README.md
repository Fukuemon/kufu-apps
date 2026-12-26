# corporate-site

`apps/corporate-site` is the Astro consumer app for the shared `@kufu/ui` design foundation.

## Design Foundation

This app consumes design tokens, fonts, and shared components from `@kufu/ui`, and runs its own
Tailwind v4 entry. Design system rules (tokens, components, brand identity) are in
[packages/ui/DESIGN.md](../../packages/ui/DESIGN.md).

Component styles live in the `.module.css` file next to each component.

`src/styles/` is split by role; `globals.css` is an import-only entry:

```css
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
@import "@kufu/ui/theme.css"; /* tokens, shared CSS, and @theme: token -> utility mapping */
@import "./base.css"; /* :root custom props + element-level base styles */
@import "./components.css"; /* reveal-on-scroll styles for [data-reveal] */
@import "./animations.css"; /* site-specific @keyframes */
```

Fonts are loaded via `?url` preload in `BaseLayout.astro` (not imported here).
Motion timing uses the tokens from `@kufu/ui` (`--kufu-motion-*` / `--kufu-ease*`);
do not hard-code durations/easings.

The `@theme` (token → utility) mapping lives once in `@kufu/ui/theme.css`, which also
loads the element reset and shared styles from `packages/ui/src/styles/`. The entry does
not import Tailwind's preflight.
This app keeps a local CSS entry so it can define document-level base styles.
Tailwind's Vite plugin discovers Astro pages,
components, and Storybook stories through Vite's module graph; no app-local
`@source` directive is needed — `@kufu/ui/theme.css` points `@source` at its own
component sources so every consumer generates the classes `@kufu/ui` uses.

Tailwind v4 is applied with `@tailwindcss/vite` in `astro.config.mjs`.
`@storybook-astro/framework` auto-loads the Astro Vite plugin for Storybook;
there is no PostCSS config for Tailwind.
`vite.resolve.tsconfigPaths: true` is set because Vite 8 currently rejects the
resolver options that `@tailwindcss/vite` spreads unless that field is present.
Keep Astro-local markup and UI composition in `apps/corporate-site`.

## Components

Component design rules are defined in [../../context/codebase.md](../../context/codebase.md#app-の中の層) and [../../context/conventions.md](../../context/conventions.md#naming). The site design is in [DesignDoc.md](DesignDoc.md).

- Route entries live in `src/pages/`.
- Shared components live in `src/shared/ui/`; layouts, header, footer and the contact band live in `src/layouts/`.
- Each screen lives in `src/features/<screen id>/` and exposes its screen component through `index.ts`.
- The home screen (`site-home`) has one directory per section (`src/features/site-home/<section>/`), arranged by `SiteHome.astro`.
- Presentation components use `<Component>.astro` (no `Presentation` suffix) and are the primary app-local Storybook target.
- Screen copy lives in `content.ts` next to the screen (per section for `site-home`), business facts in `src/domain/`, and collection data in `src/infrastructure/`. A `<Feature>Section.astro` assembles them into presentation.
- Use a `.module.css` file next to the component to style components in `src/shared/ui/`, `src/layouts/`, `src/features/contact-info/`, and the `hero/`, `business/`, `company/`, and `consultation/` directories of `src/features/site-home/`.
- Use Tailwind utilities backed by `@kufu/ui` tokens (`text-text`, `bg-surface-subtle`, `font-mono`, …) to style the product components in `src/features/product-list/` and `src/features/site-home/products-category/`. Do not use raw hex values or arbitrary color values. Avoid scoped `<style>` blocks.

Root Storybook entry:

```bash
pnpm storybook:corporate
```
