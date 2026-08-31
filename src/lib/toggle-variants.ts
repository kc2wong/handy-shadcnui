import { cva } from 'class-variance-authority';

// Mirrors shadcn's own toggle.tsx `toggleVariants` (which has a top-level "use client", needed
// for the stateful TogglePrimitive it wraps) as a standalone, side-effect-free className
// generator — so it can be *called* directly from a Server Component, e.g. hui-table-core.tsx's
// nav-mode page-size links, which style a plain <a> to look like a toggle button without
// rendering the actual <Toggle/> component. Next's RSC runtime forbids invoking any export of a
// "use client" file as a function from server code (only rendering it as JSX, or passing it as a
// prop, is allowed), even for an export like this one with no real client-only behavior of its
// own — bundler/ESM module loading taints every export of a file by that file's own directive,
// not by what each individual export actually does.
//
// Lives in src/lib/ (hand-maintained, tracked in git), not src/components/shadcn/ui/ (CLI-managed
// and gitignored — see that directory's own note): hui-table-core.tsx needs this to exist in a
// fresh checkout without ever running `shadcn:sync` first, and a copy inside the CLI-managed
// directory would never be committed at all, silently breaking every consumer of this package
// (confirmed live — this exact split living inside shadcn/ui/ instead of here is what broke the
// public demo's CI build after 1.1.0/1.1.1: `shadcn/ui/toggle-variants.ts` only ever existed on
// the machine that wrote it). Keep this file's cva() config in sync by hand if shadcn's own
// toggle.tsx template ever changes upstream.
const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted data-[state=on]:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: 'border border-input bg-transparent hover:bg-muted',
      },
      size: {
        default:
          'h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export { toggleVariants };
