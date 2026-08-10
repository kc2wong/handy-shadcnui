import React from 'react';

import { Separator } from '@/components/shadcn/ui/separator';

interface HuiDividerProps {
  /** Custom CSS class for the divider. */
  className?: string;
}

/** Thin horizontal rule used to separate page sections. Maps from FluentUI's `Divider`. */
const HuiDivider: React.FC<HuiDividerProps> = ({ className }) => {
  return <Separator className={className} />;
};

export { HuiDivider };
export type { HuiDividerProps };
