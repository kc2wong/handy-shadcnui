import * as React from 'react';

import {
  Drawer as ShadcnDrawer,
  DrawerContent,
  DrawerHeader as ShadcnDrawerHeader,
  DrawerTitle,
} from '@/components/shadcn/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

const sizeToPixels = (size: 'small' | 'medium' | 'large' | 'full'): string => {
  switch (size) {
    case 'medium':
      return '592px';
    case 'large':
      return '940px';
    case 'full':
      return '100vw';
    default:
      return '320px';
  }
};

type HuiDrawerCommonProps = {
  /** Position of the drawer. Ignored (always treated as 'bottom') on mobile viewports. Defaults to 'start'. */
  position?: 'start' | 'end' | 'bottom';
  /** Size of the drawer. Ignored when effectively positioned at the bottom. Defaults to 'small'. */
  size?: 'small' | 'medium' | 'large' | 'full';
  /** Controlled open state. */
  open: boolean;
  /** Fires when the drawer requests to be opened or closed, e.g. via Escape or backdrop click. */
  onOpenChange: (open: boolean) => void;
  /** Custom CSS class for the drawer root. */
  className?: string;
  /** Custom CSS styles for the drawer root. */
  style?: React.CSSProperties;
  /** HuiDrawerHeader / HuiDrawerBody and any other content. */
  children: React.ReactNode;
};

type HuiDrawerProps = HuiDrawerCommonProps &
  (
    | {
        /** Whether the drawer is dismissible ('overlay') or stacked with the page content ('inline'). Defaults to 'overlay'. */
        type?: 'overlay';
        /** Controls the modal behavior of an overlay drawer. Defaults to 'modal'. */
        modalType?: 'modal' | 'non-modal' | 'alert';
        separator?: never;
      }
    | {
        /** Whether the drawer is dismissible ('overlay') or stacked with the page content ('inline'). */
        type: 'inline';
        modalType?: never;
        /** Whether the drawer has a separator line. Defaults to false. */
        separator?: boolean;
      }
  );

/** Shared implementation — takes `isMobile` as a plain prop rather than calling useIsMobile()
 * itself, so HuiDrawerD/HuiDrawerM (below) can render a fixed layout without needing the hook
 * (and thus without needing HandyShadcnUiProvider) at all. */
const HuiDrawerCore: React.FC<HuiDrawerProps & { isMobile: boolean }> = ({
  type = 'overlay',
  position = 'start',
  size = 'small',
  open,
  onOpenChange,
  className,
  style,
  children,
  isMobile,
  ...rest
}) => {
  const effectivePosition = isMobile ? 'bottom' : position;

  if (type === 'inline') {
    const separator = rest.separator ?? false;
    if (!open) {
      return null;
    }
    return (
      <div
        className={cn(
          'flex h-full flex-col overflow-hidden bg-popover text-sm text-popover-foreground',
          separator && (effectivePosition === 'end' ? 'border-l' : 'border-r'),
          className
        )}
        style={{
          width: effectivePosition === 'bottom' ? undefined : sizeToPixels(size),
          ...style,
        }}
      >
        {children}
      </div>
    );
  }

  const modalType = rest.modalType ?? 'modal';
  const swipeDirection =
    effectivePosition === 'bottom' ? 'down' : effectivePosition === 'end' ? 'right' : 'left';
  const sizeVars =
    effectivePosition === 'bottom'
      ? undefined
      : ({ '--drawer-content-width': sizeToPixels(size) } as React.CSSProperties);

  return (
    <ShadcnDrawer
      modal={modalType !== 'non-modal'}
      onOpenChange={(next) => onOpenChange(next)}
      open={open}
      showSwipeHandle={effectivePosition === 'bottom'}
      swipeDirection={swipeDirection}
    >
      <DrawerContent className={className} style={{ ...sizeVars, ...style }}>
        {children}
      </DrawerContent>
    </ShadcnDrawer>
  );
};

/** Desktop layout — respects `position` (start/end/bottom) as configured. */
const HuiDrawerD: React.FC<HuiDrawerProps> = (props) => <HuiDrawerCore {...props} isMobile={false} />;

/** Mobile layout — always opens as a bottom sheet, regardless of `position`. */
const HuiDrawerM: React.FC<HuiDrawerProps> = (props) => <HuiDrawerCore {...props} isMobile={true} />;

/** Panel that hosts supplementary content or a management experience, dismissible or stacked
 * with the page. Picks HuiDrawerD or HuiDrawerM via useIsMobile() — use those directly instead
 * when the viewport is already known (e.g. rendering a fixed layout regardless of actual screen
 * size), which also skips the useIsMobile()/HandyShadcnUiProvider requirement entirely. */
const HuiDrawer: React.FC<HuiDrawerProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiDrawerM {...props} /> : <HuiDrawerD {...props} />;
};

type HuiDrawerHeaderProps = {
  /** Title displayed in the header. */
  title?: React.ReactNode;
  /** Content rendered at the far end of the header, e.g. a close button. */
  action?: React.ReactNode;
  /** Must match the `type` given to the enclosing HuiDrawer. DrawerTitle wraps a Dialog-context-
   * bound primitive that throws when rendered outside an 'overlay' HuiDrawer's Dialog.Root (e.g.
   * an 'inline' drawer used as a stacked side panel), so this needs to know which one it's in —
   * a plain prop rather than a context, since HuiDrawer itself no longer tracks its own mode
   * anywhere. Defaults to 'overlay'. */
  mode?: 'inline' | 'overlay';
  /** Custom CSS class for the header. */
  className?: string;
  /** Custom CSS styles for the header. */
  style?: React.CSSProperties;
};

/** Renders a title and action at the top of a HuiDrawer. */
const HuiDrawerHeader: React.FC<HuiDrawerHeaderProps> = ({
  title,
  action,
  mode = 'overlay',
  className,
  style,
}) => {
  const titleNode =
    mode === 'inline' ? (
      <h2 className="font-heading text-base font-medium text-foreground">{title}</h2>
    ) : (
      <DrawerTitle>{title}</DrawerTitle>
    );

  return (
    <ShadcnDrawerHeader
      className={cn('flex-row items-center justify-between gap-2', className)}
      style={style}
    >
      {title && titleNode}
      {action && <div className="shrink-0">{action}</div>}
    </ShadcnDrawerHeader>
  );
};

type HuiDrawerBodyProps = {
  /** Main content of the drawer. */
  children: React.ReactNode;
  /** Custom CSS class for the body. */
  className?: string;
  /** Custom CSS styles for the body. */
  style?: React.CSSProperties;
};

/** Renders the main content of a HuiDrawer. */
const HuiDrawerBody: React.FC<HuiDrawerBodyProps> = ({ children, className, style }) => {
  // The scroll container stays unpadded so the scrollbar (when one appears) sits flush
  // against the true edge instead of eating into horizontal padding on one side only.
  // min-h-0 lets this flex item actually shrink so overflow-auto can kick in — flex items
  // default to min-height: auto, which otherwise blocks scrolling inside a flex column.
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <div className={cn('p-4', className)} style={style}>
        {children}
      </div>
    </div>
  );
};

export { HuiDrawer, HuiDrawerD, HuiDrawerM, HuiDrawerHeader, HuiDrawerBody };
export type { HuiDrawerProps, HuiDrawerHeaderProps, HuiDrawerBodyProps };
