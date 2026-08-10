import React from 'react';

import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

/** Props for HuiButtonPanel. */
type HuiButtonPanelProps = {
  className?: string;
  /** Horizontal alignment of buttons. Defaults to `'right'`. */
  alignItems?: 'left' | 'right';
  children: React.ReactNode;
};

/** Flex row of action buttons that collapses to a full-width column on mobile. */
const HuiButtonPanel: React.FC<HuiButtonPanelProps> = ({
  className,
  alignItems = 'right',
  children,
}) => {
  const isMobile = useIsMobile();

  return (
    <div
      className={cn(
        // Base styles (styles.root)
        // Note: "gap-4" is typically 1rem (16px), which is equivalent to standard medium spacing tokens.
        'flex gap-4',

        // Responsive direction logic (isMobile ? styles.column : styles.row)
        // [&_button]: also stretches buttons wrapped in HuiTooltip's own (inline-flex) span,
        // since align-items:stretch alone only stretches that wrapper, not the button inside it.
        isMobile ? 'flex-col items-stretch [&_button]:w-full [&>*]:w-full' : 'flex-row',

        // Alignment logic (alignItems === 'left' ? styles.left : styles.right)
        alignItems === 'left' ? 'justify-start' : 'justify-end',

        // Forward external className
        className
      )}
    >
      {children}
    </div>
  );
};

export { HuiButtonPanel };
export type { HuiButtonPanelProps };
