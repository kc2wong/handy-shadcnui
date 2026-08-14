import React from 'react';

import { Separator } from '@/components/shadcn/ui/separator';
import { cn } from '@/lib/utils';

interface HuiDividerProps {
  /** Optional label rendered centered on the divider line. */
  children?: React.ReactNode;
  /** Custom CSS class for the divider. */
  className?: string;
}

/** Thin horizontal rule used to separate page sections. Maps from FluentUI's `Divider`. */
const HuiDivider: React.FC<HuiDividerProps> = ({ children, className }) => {
  if (!children) {
    return <Separator className={className} />;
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
