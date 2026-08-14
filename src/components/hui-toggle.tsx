import * as React from 'react';

// 1. Import only shadcn toggle components and types
import { Toggle as ShadcnToggle } from '@/components/shadcn/ui/toggle';

type ShadcnToggleProps = React.ComponentPropsWithoutRef<typeof ShadcnToggle>;

// 2. Define a pure, independent prop type without any Fluent UI imports
// 'value' is omitted: the underlying base-ui Toggle narrows it to a string-only identifier
// used for toggle-group membership, which HuiToggle does not expose standalone.
type HuiToggleProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size' | 'value'> & {
  /** Whether the toggle is currently pressed. Controlled. */
  checked?: boolean;
  /** Initial pressed state for uncontrolled usage. Defaults to false. */
  defaultChecked?: boolean;
  /** Original Fluent UI prop: Button appearance style */
  appearance?: 'primary' | 'outline' | 'subtle' | 'transparent' | 'secondary';
  /** Original Fluent UI prop: Button size scale */
  size?: 'small' | 'medium' | 'large';
  /** Icon rendered alongside the label. */
  icon?: React.ReactNode;
  /** Side of the label the icon is rendered on. Defaults to 'before'. */
  iconPosition?: 'before' | 'after';
  /** React children nodes */
  children?: React.ReactNode;
};

// 3. Map original Fluent UI appearance values to shadcn toggle variants (a narrower set than Button's)
const mapVariant = (appearance: HuiToggleProps['appearance']): ShadcnToggleProps['variant'] => {
  switch (appearance) {
    case 'outline':
      return 'outline';
    default:
      return 'default';
  }
};

// 4. Map original Fluent UI size values to shadcn sizes
const mapSize = (size: HuiToggleProps['size']): ShadcnToggleProps['size'] => {
  switch (size) {
    case 'small':
      return 'sm';
    case 'large':
      return 'lg';
    case 'medium':
    default:
      return 'default';
  }
};

const HuiToggle: React.FC<HuiToggleProps> = ({
  children,
  checked,
  defaultChecked = false,
  appearance = 'secondary',
  size = 'medium',
  icon,
  iconPosition = 'before',
  ...rest
}) => {
  // 5. Render shadcn toggle, safely forwarding all remaining standard HTML props (e.g. onClick, type, className)
  return (
    <ShadcnToggle
      defaultPressed={defaultChecked}
      pressed={checked}
      size={mapSize(size)}
      variant={mapVariant(appearance)}
      {...rest}
    >
      {icon && iconPosition === 'before' && <span data-icon="inline-start">{icon}</span>}
      {children}
      {icon && iconPosition === 'after' && <span data-icon="inline-end">{icon}</span>}
    </ShadcnToggle>
  );
};

export { HuiToggle };
export type { HuiToggleProps };
