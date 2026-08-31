import * as React from 'react';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/shadcn/ui/tooltip';

/** An element exposing a disabled state either natively (disabled) or via ARIA (aria-disabled). */
type DisableableElement = React.ReactElement<{
  disabled?: boolean;
  'aria-disabled'?: boolean | 'true' | 'false';
}>;

/** Props for HuiTooltip. */
type HuiTooltipProps = {
  /** Text shown in the tooltip/popover. */
  text: string;
  /** Whether the message shows on hover or on click of the wrapped content. Defaults to 'hover'. */
  showOn?: 'hover' | 'click';
  /**
   * When showOn is 'click', milliseconds of inactivity before the message auto-dismisses even if
   * the user never clicks elsewhere. Defaults to 2000.
   */
  dismissMs?: number;
  /** Which side of the wrapped content the message appears on. Defaults to the underlying primitive's own placement. */
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** A single element. When it is disabled, no hover/click affordance is added and the message never shows. */
  children: DisableableElement;
};

const isDisabledElement = (children: DisableableElement): boolean =>
  children.props.disabled === true ||
  children.props['aria-disabled'] === true ||
  children.props['aria-disabled'] === 'true';

/** Hover mode (the default) — no hooks at all, since the underlying Tooltip primitive manages
 * its own open state internally. Split out from the click-mode variant below specifically so
 * this stays callable from a Server Component even though HuiTooltip as a whole can't be (click
 * mode owns real useState/useEffect) — e.g. hui-table-core.tsx's PaginationBar always uses hover
 * mode for its nav buttons' tooltips, regardless of the table's own nav/callback mode. */
const HuiTooltipHover: React.FC<Omit<HuiTooltipProps, 'dismissMs' | 'showOn'>> = ({
  text,
  position,
  children,
}) => {
  if (isDisabledElement(children)) {
    return children;
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={<span className="inline-flex cursor-help items-center">{children}</span>}
      />
      <TooltipContent side={position}>{text}</TooltipContent>
    </Tooltip>
  );
};

/** Click mode — owns real state (open/setOpen, auto-dismiss timer), so this is the one piece of
 * HuiTooltip that genuinely needs a client boundary wherever it's actually rendered. */
const HuiTooltipClick: React.FC<Omit<HuiTooltipProps, 'showOn'>> = ({
  text,
  dismissMs = 2000,
  position,
  children,
}) => {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      return;
    }
    const id = window.setTimeout(() => setOpen(false), dismissMs);
    return () => window.clearTimeout(id);
  }, [open, dismissMs]);

  if (isDisabledElement(children)) {
    return children;
  }

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        nativeButton={false}
        render={
          // Stop a parent <label> (e.g. a field's own label) from forwarding this click to its
          // associated control — that shifts focus away and closes the popover immediately.
          <span
            className="inline-flex cursor-pointer items-center"
            onClick={(e) => e.preventDefault()}
          >
            {children}
          </span>
        }
      />
      <PopoverContent className="w-auto max-w-xs px-3 py-1.5 text-xs" side={position}>
        {text}
      </PopoverContent>
    </Popover>
  );
};

/** Wraps arbitrary content with a small message shown on hover (a Tooltip) or on click (a
 * Popover, since Tooltip has no click-triggered mode — dismisses on outside click/Escape instead
 * of blur). If the wrapped element is itself disabled (disabled or aria-disabled), it's rendered
 * as-is. No hooks of its own — just picks between HuiTooltipHover (no hooks either) and
 * HuiTooltipClick (owns useState/useEffect) based on `showOn`. */
const HuiTooltip: React.FC<HuiTooltipProps> = (props) =>
  props.showOn === 'click' ? <HuiTooltipClick {...props} /> : <HuiTooltipHover {...props} />;

export { HuiTooltip };
export type { HuiTooltipProps };
