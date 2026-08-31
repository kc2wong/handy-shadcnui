# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.2] - 2026-08-31

### Fixed

- `hui-table-core.tsx` imported `toggleVariants` from `src/components/shadcn/ui/toggle-variants.ts`
  — a genuine hand-written file (split out of shadcn's own `toggle.tsx` so this plain,
  side-effect-free className generator could be called directly from a Server Component), but one
  that lived inside the CLI-managed, gitignored `src/components/shadcn/ui/**` directory, so it was
  never actually committed to git — it only ever existed locally on the machine that wrote it.
  **The already-published 1.1.1 npm package itself is unaffected** (`build:lib`'s `preserveModules`
  output mirrors source structure 1:1, and the file existed locally when 1.1.1 was built, so
  `dist/components/shadcn/ui/toggle-variants.js` is genuinely present in the published tarball —
  confirmed by unpacking it directly from the registry). What broke is *reproducing* that build
  from the git source tree: the public demo's own CI (`yarn build` → `Cannot find module
  '@/components/shadcn/ui/toggle-variants'`), and any future fresh clone rebuilding/republishing
  this package would have hit the identical error. Moved the file to `src/lib/toggle-variants.ts`
  (hand-maintained, tracked in git, outside anything `shadcn:sync` touches) and `hui-table-core.tsx`'s
  import updated to match. Verified by actually reproducing CI's steps locally (`yarn shadcn:sync
  && yarn build`), not just `tsc`.

## [1.1.1] - 2026-08-31

### Fixed

- Removed a stray `"handy-shadcnui": "file:.yalc/handy-shadcnui"` entry from this package's own
  `dependencies`, published as part of 1.1.0 — a leftover from linking the package into its own
  demo app via yalc during local development (the demo actually imports every component via local
  paths, never the package name, so this served no purpose). It resolved to nothing for consumers
  installing 1.1.0 (`file:.yalc/handy-shadcnui` doesn't exist outside this repo's own working
  tree), so it never broke an install, but every consumer's lockfile carried a dangling,
  unresolvable dependency entry for it. No API changes in this release.

## [1.1.0] - 2026-08-31

### Added

- **Per-component subpath exports** (e.g. `handy-shadcnui/components/hui-text`), backed by a
  wildcard `package.json` `exports` map and a `preserveModules` library build (`dist/` now
  mirrors `src/`'s file layout instead of one bundled `dist/index.js`). Previously, importing even
  a side-effect-free component like `HuiText` from the single bundled entry point transitively
  evaluated every other component's module too, including several that call
  `React.createContext()` at module scope (`HuiAccordion`, the toast/dialog/spinner contexts,
  shadcn's drawer/carousel primitives) — which crashes when the importing file has no client
  ancestor. Subpath imports only evaluate the one file (and its real dependencies) requested, which
  is what makes the hook-free components below usable directly from a React Server Component. See
  the new **Server Components** section in the README for the full list and usage examples.
- `HuiTableCore` (+ `HuiColumn`, `HuiTableRow`, `HuiTableColumn`) — the hook-free half of
  `HuiTable`, split out so a Server Component can render it directly: static-mode columns/rows
  (pre-built `HuiTableRow`/`HuiTableColumn` children instead of a `data` array + `builder`
  functions), navigation-mode pagination/sort (built from `href`s instead of a callback), and
  hover-mode tooltips on the pagination nav buttons. `HuiTable` is now a thin wrapper around it
  that adds automatic callback-mode sort-state tracking for callers who don't want to manage it
  themselves.
- `HuiTag` — a small pill for displaying a single clickable or removable value (e.g. an active
  filter). `removeHref` renders the whole tag as a real anchor instead of taking an `onRemove`
  callback, so a Server Component can construct one directly; `onClick`/`onRemove` remain available
  for interactive, callback-driven usage.
- `HuiNavLinkButton` — a button-styled `<a href>` counterpart to `HuiButton`/`HuiIconButton`,
  carrying no event-handler props at all (its prop type strips every `on*` key), for
  server-renderable navigation controls like pagination, refresh, and view/edit links.
- `HuiBreadcrumb` accepts a plain `items` array (`label`/`href`, alongside the existing
  context-managed `action` callback via `useBreadcrumb()`), so it no longer strictly requires a
  `BreadcrumbProvider` ancestor — a Server Component can build and pass its own trail directly.
  With `items` provided and `collapsable={false}`, the whole component renders with zero hooks.
- Explicit desktop (`...D`) and mobile (`...M`) variant exports for `HuiDrawer`, `HuiInputDate`,
  `HuiInputDropdown`, `HuiInputGroup`, `HuiInputMultiLangText`, `HuiInputNumber`, `HuiRadioGroup`,
  `HuiInputText`, `HuiInputTextArea`, and `HuiInputTime` — use one directly when the viewport is
  already known (e.g. a layout that's intentionally fixed regardless of actual screen size), which
  also skips the `useIsMobile()`/`HandyShadcnUiProvider` requirement of the auto-picking default
  export entirely.
- `contentBefore` prop on `HuiInputDropdown`, for a leading icon inside the dropdown box (mirroring
  the same prop on `HuiInputText`).
- Vitest + React Testing Library coverage kept in sync with this round of changes, including new
  suites for `HuiTableCore` and `HuiTag`.

### Changed

- **BREAKING:** `HandyShadcnUiProvider`'s `mobileBreakpoint` default changed from `600` to `768`,
  matching Tailwind v4's own default `md` breakpoint (`--breakpoint-md: 48rem`). Every `Hui*`
  component's responsive markup is styled with `md:`-prefixed Tailwind classes, so this value and
  your app's actual `md` breakpoint need to agree — a mismatch means `useIsMobile()` (and anything
  driven by it, like `HuiInputDropdown`'s popup-vs-drawer choice) disagrees with what the CSS
  itself shows at a given width. Apps that don't override `--breakpoint-md`/Tailwind's `md` screen
  need no change; apps that do (or that were relying on the old 600px default to line up with a
  non-standard breakpoint) should pass their own `mobileBreakpoint` explicitly.
- **BREAKING:** `HuiTable`'s exported `PaginationProps` type is renamed `HuiPaginationProps` (now
  exported from `hui-table-core`, alongside a new `HuiPaginationNavProps` for navigation mode).
- **BREAKING:** `onChange` is no longer a required prop wherever a component also accepts
  `readOnly`/`disabled` — `HuiCheckbox`, `HuiInputDropdown`, and `HuiSwitch` now type it via the
  same `ConditionalOnChange` discriminated union `withInputField` already used internally: required
  only when neither flag is a literal `true`. A caller that always supplied `onChange` unconditionally
  is unaffected; one that relied on the old always-required type to catch a missing handler at a
  read-only call site will need to adjust.
- `useIsMobile()` no longer throws outside a `HandyShadcnUiProvider` ancestor — it logs a warning
  and returns `false` (desktop) instead, always calling its underlying `useMediaQuery` first so the
  hook is called unconditionally either way (Rules-of-Hooks-safe regardless of provider presence).
- `useIsMobile()` now passes `initializeWithValue: false` to its underlying `useMediaQuery`,
  fixing a real SSR hydration mismatch: any consumer that branches its *rendered output* on
  `isMobile` (e.g. `HuiInputDropdown`'s desktop `Select` vs. mobile drawer) previously mismatched
  between server and client markup on the very first render at a sub-breakpoint viewport width.
  Confirmed live against a Next.js consumer.
- `withInputField`'s horizontal/vertical field layout is now driven by CSS (`md:`-prefixed
  breakpoint classes layered on top of an always-applied vertical base) instead of branching on
  `useIsMobile()` — a field with `layout="horizontal"` now means "horizontal on desktop, vertical
  on mobile" at any viewport width without a client-side re-render.
- `package.json`'s `shadcn:sync` script now also installs shadcn's `badge` primitive (backs the new
  `HuiTag`).

### Fixed

- `HuiInputDropdown`'s mobile bottom-sheet variant now shows a checkmark at the end of each
  selected option, not just a background highlight, matching the desktop popup's own affordance.

## [1.0.2] - 2026-08-16

### Added

- Vitest + React Testing Library test suite covering every `Hui*` component, provider, and hook (182 tests)

### Fixed

- `withInputField`: an `errorMessage` no longer recolors the field label or shifts the layout of
  following fields; error, info, and additional messages now render at a consistent, smaller size
  regardless of which one is shown
- `withInputField`: an explicitly passed `id` is now respected instead of always being overwritten
  by a freshly generated one, fixing a broken label-to-input association in `HuiInputMultiLangText`
- CI: run `shadcn:sync` before building the demo app so the GitHub Pages build has the shadcn
  primitives it needs

## [1.0.1] - 2026-08-15

### Changed

- Switched project tooling from npm to yarn, matching `handy-fluentui`

### Added

- MIT license

## [1.0.0] - 2026-08-15

### Added

- Initial public release of `handy-shadcnui`: a Fluent UI-style `Hui*` component library built on
  shadcn/ui primitives, covering buttons, form inputs, dialog/spinner/toast, tables, tabs,
  breadcrumbs, and more
- Published to the public npm registry
