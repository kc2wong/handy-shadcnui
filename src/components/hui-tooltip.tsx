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

/**
 * Wraps arbitrary content with a small message shown on hover (a Tooltip) or on click (a Popover,
 * since Tooltip has no click-triggered mode — dismisses on outside click/Escape instead of blur).
 * If the wrapped element is itself disabled (disabled or aria-disabled), it's rendered as-is.
 */
const HuiTooltip: React.FC<HuiTooltipProps> = ({
  text,
  showOn = 'hover',
  dismissMs = 2000,
  position,
  children,
}) => {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (showOn !== 'click' || !open) {
      return;
    }
    const id = window.setTimeout(() => setOpen(false), dismissMs);
    return () => window.clearTimeout(id);
  }, [showOn, open, dismissMs]);

  const isDisabled =
    children.props.disabled === true ||
    children.props['aria-disabled'] === true ||
    children.props['aria-disabled'] === 'true';

  if (isDisabled) {
    return children;
  }

  if (showOn === 'click') {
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

export { HuiTooltip };
export type { HuiTooltipProps };
