import React from 'react';

import { Separator } from '@/components/shadcn/ui/separator';
import { cn } from '@/lib/utils';

interface HuiDividerProps {
  /** Optional label rendered centered on the divider line. Forces horizontal — a labeled
   * divider on a vertical rule doesn't make sense, so `vertical` is ignored when set. */
  children?: React.ReactNode;
  /** Custom CSS class for the divider. */
  className?: string;
  /** Renders a vertical rule instead of horizontal. Ignored when children are given. */
  vertical?: boolean;
}

/** Thin horizontal (or vertical) rule used to separate page sections. Maps from FluentUI's `Divider`. */
const HuiDivider: React.FC<HuiDividerProps> = ({ children, className, vertical = false }) => {
  if (!children) {
    return <Separator className={className} orientation={vertical ? 'vertical' : 'horizontal'} />;
  }

  return (
    <div className={cn('flex w-full items-center gap-3', className)}>
      <Separator className="flex-1" />
      <span className="shrink-0 text-sm text-muted-foreground">{children}</span>
      <Separator className="flex-1" />
    </div>
  );
};

export { HuiDivider };
export type { HuiDividerProps };
