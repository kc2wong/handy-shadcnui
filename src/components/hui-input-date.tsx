import { CalendarIcon } from 'lucide-react';
import * as React from 'react';

import { Calendar } from '@/components/shadcn/ui/calendar';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/shadcn/ui/drawer';
import { Input } from '@/components/shadcn/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/ui/popover';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { withInputField, type FieldLayoutProps } from './with-input-field';

type BaseInputDateProps = {
  value: Date | null;
  onChange: (date: Date | null) => void;
  /** Custom date formatter. Defaults to Date.toLocaleDateString(). */
  formatter?: (date: Date | null) => string;
  placeholder?: string;
  /** Custom CSS class for the date picker root. */
  className?: string;
  /** Custom CSS styles for the date picker root. */
  style?: React.CSSProperties;
  /** When true, the calendar popup/drawer is suppressed and the field renders as plain read-only text. */
  readOnly?: boolean;
  disabled?: boolean;
};

const defaultFormatter = (date: Date | null) => (date ? date.toLocaleDateString() : '');

const RawInputDate: React.FC<
  BaseInputDateProps & {
    id?: string;
    drawerTitle?: string;
  }
> = (props) => {
  const {
    id,
    value,
    onChange,
    formatter = defaultFormatter,
    placeholder,
    className,
    style,
    readOnly,
    disabled,
    drawerTitle,
  } = props;
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(false);

  if (readOnly) {
    return (
      <Input
        className={className}
        id={id}
        placeholder={placeholder}
        readOnly
        style={style}
        value={formatter(value)}
      />
    );
  }

  const trigger = (
    <Input
      className="cursor-pointer pr-9"
      disabled={disabled}
      id={id}
      placeholder={placeholder}
      readOnly
      type="text"
      value={formatter(value)}
    />
  );

  const calendar = (
    <Calendar
      mode="single"
      onSelect={(date) => {
        onChange(date ?? null);
        setOpen(false);
      }}
      selected={value ?? undefined}
    />
  );

  const icon = (
    <CalendarIcon
      className={cn(
        'pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-muted-foreground',
        disabled && 'opacity-50'
      )}
    />
  );

  if (isMobile) {
    return (
      <div className={cn('relative', className)} style={style}>
        <Drawer onOpenChange={setOpen} open={open}>
          <DrawerTrigger render={trigger} />
          {icon}
          <DrawerContent className="[--drawer-height:26rem]">
            {drawerTitle && (
              <DrawerHeader>
                <DrawerTitle>{drawerTitle}</DrawerTitle>
              </DrawerHeader>
            )}
            <div className="flex flex-1 items-center justify-center overflow-y-auto p-4">
              {calendar}
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)} style={style}>
      <Popover onOpenChange={setOpen} open={open}>
        <PopoverTrigger render={trigger} />
        {icon}
        <PopoverContent align="start" className="w-auto p-0">
          {calendar}
        </PopoverContent>
      </Popover>
    </div>
  );
};

const EnhancedInputDate = withInputField(RawInputDate);

/** Props for HuiInputDate. */
type HuiInputDateProps = BaseInputDateProps & FieldLayoutProps;
/** Date picker. Renders a Popover + Calendar on desktop, a bottom Drawer + Calendar on mobile. */
const HuiInputDate: React.FC<HuiInputDateProps> = (props) => {
  const { value, onChange, ...rest } = props;
  const onClear =
    value !== null && !props.readOnly && !props.disabled ? () => onChange(null) : undefined;

  return (
    <EnhancedInputDate
      {...rest}
      drawerTitle={props.label ?? props.placeholder}
      onChange={onChange}
      onClear={onClear}
      value={value}
    />
  );
};

export { HuiInputDate };
export type { HuiInputDateProps };
