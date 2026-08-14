import * as React from 'react';

import {
  Card as ShadcnCard,
  CardDescription,
  CardFooter as ShadcnCardFooter,
  CardHeader as ShadcnCardHeader,
  CardTitle,
} from '@/components/shadcn/ui/card';
import { cn } from '@/lib/utils';

type HuiCardProps = {
  /** Visual style of the card. Defaults to 'filled'. */
  appearance?: 'filled' | 'filled-alternative' | 'outline' | 'subtle';
  /** Layout direction of the card's content. Defaults to 'vertical'. */
  orientation?: 'horizontal' | 'vertical';
  /** Controls the card's border radius and inner spacing. Defaults to 'medium'. */
  size?: 'small' | 'medium' | 'large';
  /** Custom CSS class for the card root. */
  className?: string;
  /** Custom CSS styles for the card root. */
  style?: React.CSSProperties;
  /** HuiCardHeader / HuiCardPreview / HuiCardFooter and any other content. */
  children: React.ReactNode;
};

/** A pure content-display container for hosting a single topic's header, preview and footer. */
const HuiCard: React.FC<HuiCardProps> = ({
  appearance = 'filled',
  orientation = 'vertical',
  size = 'medium',
  className,
  style,
  children,
}) => {
  return (
    <ShadcnCard
      className={cn(
        orientation === 'horizontal' && 'flex-row',
        size === 'small' && '[--card-spacing:--spacing(2)]',
        size === 'large' && '[--card-spacing:--spacing(6)]',
        appearance === 'outline' && 'bg-transparent shadow-none ring-1 ring-border',
        appearance === 'subtle' && 'bg-transparent shadow-none ring-0',
        appearance === 'filled-alternative' && 'bg-muted',
        className
      )}
      style={style}
    >
      {children}
    </ShadcnCard>
  );
};

type HuiCardHeaderProps = {
  /** Image or avatar related to the card. */
  image?: React.ReactNode;
  /** Main header title. */
  header?: React.ReactNode;
  /** Short description related to the title. */
  description?: React.ReactNode;
  /** Content rendered at the far end of the header, e.g. an overflow menu button. */
  action?: React.ReactNode;
  /** Custom CSS class for the header. */
  className?: string;
  /** Custom CSS styles for the header. */
  style?: React.CSSProperties;
};

/** Renders an image, title, description and action at the top of a HuiCard. */
const HuiCardHeader: React.FC<HuiCardHeaderProps> = ({
  image,
  header,
  description,
  action,
  className,
  style,
}) => {
  return (
    <ShadcnCardHeader className={cn('flex items-start gap-3', className)} style={style}>
      {image && <div className="shrink-0">{image}</div>}
      <div className="flex flex-1 flex-col gap-1">
        {header && <CardTitle>{header}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
      </div>
      {action && <div className="shrink-0 self-start">{action}</div>}
    </ShadcnCardHeader>
  );
};

type HuiCardPreviewProps = {
  /** Small badge overlaid on the preview content. */
  logo?: React.ReactNode;
  /** The preview image or content itself. */
  children: React.ReactNode;
  /** Custom CSS class for the preview. */
  className?: string;
  /** Custom CSS styles for the preview. */
  style?: React.CSSProperties;
};

/** Renders an image preview of a document or article inside a HuiCard. */
const HuiCardPreview: React.FC<HuiCardPreviewProps> = ({ logo, children, className, style }) => {
  return (
    <div className={cn('relative overflow-hidden', className)} style={style}>
      {children}
      {logo && <div className="absolute top-2 right-2">{logo}</div>}
    </div>
  );
};

type HuiCardFooterProps = {
  /** Content rendered at the far end of the footer, e.g. a single icon button. */
  action?: React.ReactNode;
  /** Main footer content, e.g. action buttons. */
  children?: React.ReactNode;
  /** Custom CSS class for the footer. */
  className?: string;
  /** Custom CSS styles for the footer. */
  style?: React.CSSProperties;
};

/** Renders action buttons at the bottom of a HuiCard. */
const HuiCardFooter: React.FC<HuiCardFooterProps> = ({ action, children, className, style }) => {
  return (
    <ShadcnCardFooter className={cn('justify-between', className)} style={style}>
      <div className="flex items-center gap-2">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </ShadcnCardFooter>
  );
};

export { HuiCard, HuiCardHeader, HuiCardPreview, HuiCardFooter };
export type { HuiCardProps, HuiCardHeaderProps, HuiCardPreviewProps, HuiCardFooterProps };
