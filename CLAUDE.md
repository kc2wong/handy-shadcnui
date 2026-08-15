# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev         # Start Vite dev server
npm run build       # Type-check (tsc -b) then production build
npm run typecheck   # Type-check only, no emit
npm run lint        # ESLint over the whole repo
npm run format      # Prettier --write on **/*.{ts,tsx}
npm run preview     # Preview the production build
```

There is no test runner configured in this repo (no test script, no test files). Don't assume Jest/Vitest exists — check `package.json` before adding test tooling.

Both `package-lock.json` and `yarn.lock` are present; check which is current before adding dependencies.

## What this project is

`handy-shadcnui` is a component library that re-implements a **Fluent UI–style API surface** on top of **shadcn/ui** primitives. Every public component is prefixed `Hui*` (Handy UI) and deliberately mirrors Fluent UI's prop names/shapes (e.g. `appearance="primary"`, imperative `useDialog()/useSpinner()/useToast()` handles) while internally rendering shadcn components. This is a migration/compatibility shim, not a shadcn wrapper for its own sake — when adding a new `Hui*` component, check what the equivalent Fluent UI component's API looks like and match it, then map its props onto the underlying shadcn primitive.

Component files use a `hui-<name>.tsx` naming convention (e.g. `hui-button.tsx`, `hui-input-text.tsx`, `hui-input-radio.tsx`); the exported component and its props type share the `Hui` prefix (`HuiButton`, `HuiInputTextProps`, ...). Follow this for new components: file `hui-xxx.tsx`, component `HuiXxx`, props `HuiXxxProps`.

Raw shadcn primitives added via the shadcn CLI live under `src/components/shadcn/ui/` (see `components.json`: `ui` alias → `@/components/shadcn/ui`, style `base-nova`, base color `neutral`). Add new shadcn primitives with:

```bash
npx shadcn@latest add <component>
```

`Hui*` components in `src/components/` consume those primitives — never import from `shadcn/ui` directly in app code; go through the `Hui*` wrapper.

## Path aliases

`@/*` → `src/*` (configured in both `vite.config.ts` and `tsconfig.app.json`). Always import via `@/...`, not relative paths across directories.

## Architecture

### Context / Provider / Hook triad

Cross-cutting concerns (dialog, spinner, toast, and the top-level `HandyShadcnUiContext`) follow a consistent three-file pattern:

- `src/contexts/*-context.ts` — `createContext` + the context's TypeScript types only, no logic.
- `src/providers/*-provider.tsx` — owns state, renders the `Context.Provider`, and renders the actual UI (e.g. `DialogProvider` renders both the provider and the `HuiDialog` it manages).
- `src/hooks/use-*.ts` — thin `useContext(XContext)` wrapper; this is the only way consumers should read the context.

When adding a new global capability, replicate this triad rather than reaching for `useContext` directly in components.

### Provider nesting

`main.tsx` renders `<App>` directly — no external wrapper. `App` renders `HandyShadcnUiProvider` (`src/providers/handy-shadcn-ui-provider.tsx`), which is the umbrella provider for theme, mobile breakpoint, timezone, and logging, and nests `SpinnerProvider > DialogProvider > ToastProvider` around `children`. Order matters: outer providers' values are usable by inner ones. `HandyShadcnUiProvider`'s `component` prop (`{ spinner?: SpinnerContextConfig; toast?: ToastContextConfig }`) forwards config down to `SpinnerProvider`/`ToastProvider`.

Theme (`ThemeType = "light" | "dark" | "custom"`) lives directly in `HandyShadcnUiContext`/`HandyShadcnUiProvider`, not a separate file — this mirrors `handy-fluentui`'s sibling project, where `HandyFluentUiProvider` is likewise the theme owner. It applies the theme by toggling a `light`/`dark`/`custom` class on `<html>` (define `.custom`'s token overrides in `index.css` the same way `.dark` does — none exist yet), configurable via `HandyShadcnUiProvider`'s `theme` prop (`ThemeConfig`: `defaultTheme`, `storageKey`, `disableTransitionOnChange`, `disableThemeToggleShortcut`). Extras beyond the fluentui reference: a global `d` keydown shortcut to toggle dark/light (skipped when focus is in an editable element, or disabled entirely via `disableThemeToggleShortcut` — intentional app behavior, not a bug if it fires unexpectedly during manual testing) and cross-tab sync via the `storage` event. There is no persistent `"system"` theme value — `defaultTheme` (when unset and nothing is in localStorage) resolves the OS color-scheme preference once at mount via `getSystemTheme()`, rather than staying live-synced to it. `hooks/use-theme.ts` is the standard triad-pattern wrapper around `HandyShadcnUiContext`.

### Field input components

Form-style `Hui*` inputs (`HuiInputText`, `HuiInputRadio`, and future field components) are built by wrapping a "raw" presentational component with the `withInputField` HOC (`src/components/with-input-field.tsx`). The HOC owns label, required-asterisk, hint tooltip, error/info message row, clearable-eraser icon, and horizontal/vertical/mobile-responsive layout (`useIsMobile` from `@/hooks/use-mobile`, driven by `HandyShadcnUiContext.mobileBreakpoint`). The pattern is:

```
RawXxx (presentational, controlled value/onChange)
  -> EnhancedXxx = withInputField(RawXxx)
  -> HuiXxx (thin public component, wires onClear, exposes FieldLayoutProps)
```

Follow this same split for new field-style inputs instead of duplicating label/error/layout logic.

### Imperative UI handles

Dialog, spinner, and toast are all invoked imperatively rather than by mounting JSX:

```tsx
const dialog = useDialog()
dialog.openDialog({ title, content, primaryButton, secondaryButton?, tertiaryButton? })

const spinner = useSpinner()
spinner.show("Loading...") / spinner.hide()

const toast = useToast()
toast.success(message) / toast.error(message, dismissLabel?)
```

`DialogProvider` tracks dialog visibility via `openTime`/`closeTime` timestamps (not a boolean) specifically to avoid stale-closure races on rapid open→close→open sequences — preserve that approach if you touch it.

## Styling

Tailwind v4 (CSS-first config, no `tailwind.config.js` — see `@theme inline` block in `src/index.css`). Design tokens are OKLCH CSS variables under `:root` / `.dark`. `cn()` (`src/lib/utils.ts`, `clsx` + `tailwind-merge`) is the standard way to merge conditional classes; Prettier's `tailwindFunctions` in `.prettierrc` is configured for both `cn` and `cva`, so use those names for any new class-merging helpers to keep class sorting working.

## Code style

- No semicolons, double quotes, 2-space indent, print width 80 (enforced by Prettier — run `npm run format` rather than hand-formatting).
- `verbatimModuleSyntax` + `noUnusedLocals`/`noUnusedParameters` are on in `tsconfig.app.json` — use `import type { ... }` for type-only imports and remove unused bindings, or `tsc -b` will fail.
