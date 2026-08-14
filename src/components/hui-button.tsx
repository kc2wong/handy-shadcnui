import * as React from 'react';

// 1. Import only shadcn button components and types
import { Button as ShadcnButton } from '@/components/shadcn/ui/button';

type ShadcnButtonProps = React.ComponentPropsWithoutRef<typeof ShadcnButton>;

// 2. Define a pure, independent prop type without any Fluent UI imports
type HuiButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'> & {
  /** Original Fluent UI prop: Button appearance style */
  appearance?: 'primary' | 'outline' | 'subtle' | 'transparent' | 'secondary';
  /** Original Fluent UI prop: Button size scale */
  size?: 'small' | 'medium' | 'large';
  /** Icon rendered alongside the button label. */
  icon?: React.ReactNode;
  /** Side of the label the icon is rendered on. Defaults to 'before'. */
  iconPosition?: 'before' | 'after';
  /** React children nodes */
  children?: React.ReactNode;
};

const HuiButton: React.FC<HuiButtonProps> = ({
  children,
  appearance = 'secondary', // Set Fluent UI default value as secondary
  size = 'medium',
  icon,
  iconPosition = 'before',
  ...rest
}) => {
  // An icon with no children renders as a square icon-only button, matching Fluent UI's Button.
  const iconOnly = !!icon && !children;

  // 3. Map original Fluent UI appearance values to shadcn variants
  const mapVariant = (appearance: HuiButtonProps['appearance']): ShadcnButtonProps['variant'] => {
    switch (appearance) {
      case 'primary':
        return 'default';
      case 'outline':
        return 'outline';
      case 'subtle':
      case 'transparent':
        return 'ghost';
      case 'secondary':
      default:
        return 'secondary';
    }
  };

  // 4. Map original Fluent UI size values to shadcn sizes
  const mapSize = (size: HuiButtonProps['size']): ShadcnButtonProps['size'] => {
    switch (size) {
      case 'small':
        return iconOnly ? 'icon-sm' : 'sm';
      case 'large':
        return iconOnly ? 'icon-lg' : 'lg';
      case 'medium':
      default:
        return iconOnly ? 'icon' : 'default';
    }
  };

  // 5. Render shadcn button, safely forwarding all remaining standard HTML props (e.g. onClick, type, className)
  return (
    <ShadcnButton size={mapSize(size)} variant={mapVariant(appearance)} {...rest}>
      {icon && iconPosition === 'before' && <span data-icon="inline-start">{icon}</span>}
      {children}
      {icon && iconPosition === 'after' && <span data-icon="inline-end">{icon}</span>}
    </ShadcnButton>
  );
};

/** Props for HuiIconButton. */
type HuiIconButtonProps = Omit<HuiButtonProps, 'children' | 'icon' | 'iconPosition'> & {
  /** Icon rendered inside the button. HuiIconButton always renders icon-only. */
  icon: React.ReactNode;
  /** Accessible name. Required since the button has no visible label. */
  'aria-label': string;
};

/** A square, icon-only button. Thin wrapper around HuiButton with no children, so it always renders in HuiButton's icon-only mode. Defaults to a subtle appearance, matching common toolbar/close-button usage. */
const HuiIconButton: React.FC<HuiIconButtonProps> = ({ appearance = 'subtle', icon, ...rest }) => {
  return <HuiButton appearance={appearance} icon={icon} {...rest} />;
};

export { HuiButton, HuiIconButton };
export type { HuiButtonProps, HuiIconButtonProps };
