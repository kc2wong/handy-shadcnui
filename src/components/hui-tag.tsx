import { BadgeX } from 'lucide-react';
import * as React from 'react';

import { Badge } from '@/components/shadcn/ui/badge';
import { cn } from '@/lib/utils';

type HuiTagSize = 'small' | 'medium' | 'large';

type HuiTagBaseProps = {
  /** Text displayed on the tag. */
  label: string;
  /** Visual size of the tag. Defaults to 'medium' (Badge's own built-in sizing). The remove
   * icon's own size stays fixed across all three — Badge's CSS pins direct svg children to
   * size-3 via an important rule with higher selector specificity than an override applied
   * to the icon itself would have, so it isn't varied here rather than risk it silently
   * not taking effect. */
  size?: HuiTagSize;
  /** Custom CSS class for the tag. */
  className?: string;
};

const sizeClasses: Record<HuiTagSize, string> = {
  small: 'h-4 gap-0.5 px-1.5 py-0 text-[10px]',
  medium: 'h-6 gap-1.5 px-2.5 py-1 text-sm',
  large: 'h-8 gap-2 px-3 py-1.5 text-base',
};

/**
 * onClick, onRemove, and removeHref are mutually exclusive: onClick makes the whole tag
 * clickable; onRemove renders a trailing "x" that fires the callback instead of the tag itself
 * being clickable; removeHref renders the whole tag as a real anchor navigating to that href —
 * a plain string, not a function, so a Server Component can construct it directly (see
 * HuiNavLinkButton for the same rationale). Provide none of the three for a plain,
 * non-interactive tag.
 */
type HuiTagProps = HuiTagBaseProps &
  (
    | { onClick?: () => void; onRemove?: never; removeHref?: never }
    | { onClick?: never; onRemove?: () => void; removeHref?: never }
    | { onClick?: never; onRemove?: never; removeHref: string }
  );

/** Small pill used to display a single clickable or removable value, e.g. an active filter. */
const HuiTag: React.FC<HuiTagProps> = ({ label, onClick, onRemove, removeHref, size = 'medium', className }) => {
  if (removeHref) {
    return (
      <Badge
        aria-label={`Remove ${label}`}
        className={cn(sizeClasses[size], className)}
        render={<a href={removeHref} />}
        variant="secondary"
      >
        {label}
        <BadgeX aria-hidden="true" data-icon="inline-end" />
      </Badge>
    );
  }

  if (onRemove) {
    return (
      <Badge className={cn(sizeClasses[size], className)} variant="secondary">
        {label}
        {/* Badge's own CSS sets [&>svg]:pointer-events-none on direct svg children (it assumes
            decorative-only icons) and [&>svg]:size-3! (Tailwind v4's suffixed "!" important
            modifier). Being a direct child still picks up that automatic sizing, but the
            pointer-events-none must be overridden the same way — a plain pointer-events-auto
            utility isn't guaranteed to win on source order alone. */}
        <BadgeX
          aria-label={`Remove ${label}`}
          className="pointer-events-auto! cursor-pointer hover:text-destructive"
          data-icon="inline-end"
          onClick={onRemove}
          role="button"
        />
      </Badge>
    );
  }

  return (
    <Badge
      className={cn(sizeClasses[size], onClick && 'cursor-pointer', className)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      variant="secondary"
    >
      {label}
    </Badge>
  );
};

export { HuiTag };
export type { HuiTagProps, HuiTagSize };
