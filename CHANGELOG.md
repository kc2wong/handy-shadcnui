# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
