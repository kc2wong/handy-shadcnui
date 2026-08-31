import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { CalendarIcon, X } from 'lucide-react';
import * as React from 'react';

import { Calendar } from '@/components/shadcn/ui/calendar';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/shadcn/ui/input-group';
import { Popover, PopoverTrigger } from '@/components/shadcn/ui/popover';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { HuiIconButton } from './hui-button';
import { HuiDrawerM, HuiDrawerHeader, HuiDrawerBody } from './hui-drawer';
import {
  inputAppearanceClass,
  withInputField,
  type ConditionalOnChange,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

type BaseInputDateProps = {
  value: Date | null;
  /** Custom date formatter. Defaults to Date.toLocaleDateString(). */
  formatter?: (date: Date | null) => string;
  placeholder?: string;
  /** Content rendered inside the input, left-aligned (e.g. an icon). */
  contentBefore?: React.ReactNode;
  /** Visual style of the input box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Custom CSS class for the date picker root. */
  className?: string;
  /** Custom CSS styles for the date picker root. */
  style?: React.CSSProperties;
} & ConditionalOnChange<(date: Date | null) => void>;

const defaultFormatter = (date: Date | null) => (date ? date.toLocaleDateString() : '');

/**
 * Local variant of shadcn's PopoverContent (src/components/shadcn/ui/popover.tsx) that accepts a
 * fixed `anchor` instead of always positioning against whichever trigger was clicked — that file
 * is CLI-managed, so this composition lives here instead of hand-editing it. Mirrors
 * PopoverContent's own markup/classes exactly, just with align="start" and anchor hardcoded.
 */
const AnchoredPopoverContent: React.FC<{
  anchor: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
  className?: string;
}> = ({ anchor, children, className }) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Positioner
      align="start"
      anchor={anchor}
      className="isolate z-50"
      side="bottom"
      sideOffset={4}
    >
      <PopoverPrimitive.Popup
        className={cn(
          'z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
          className
        )}
        data-slot="popover-content"
      >
        {children}
      </PopoverPrimitive.Popup>
    </PopoverPrimitive.Positioner>
  </PopoverPrimitive.Portal>
);

const RawInputDate: React.FC<
  BaseInputDateProps & {
    id?: string;
    drawerTitle?: string;
    isMobile?: boolean;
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
    drawerTitle,
    contentBefore,
    appearance,
    isMobile = false,
  } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;
  const [open, setOpen] = React.useState(false);
  // Popover's default per-trigger anchoring would align to whichever of the two triggers
  // (textbox or icon) was clicked; pin it to the whole group instead for a consistent position.
  const groupRef = React.useRef<HTMLDivElement>(null);

  // With two triggers (textbox + icon), clicking either one while already open would normally
  // toggle it closed again — but only the *other* trigger's click actually reads as "closing" to
  // the user, so it feels inconsistent. Keep it open on any trigger click; only real dismissal
  // (outside click, Escape, swipe, selecting a date) should close it.
  const handleOpenChange = (next: boolean, { reason }: { reason: string }) => {
    if (next || reason !== 'trigger-press') {
      setOpen(next);
    }
  };

  if (readOnly) {
    return (
      <InputGroup className={cn(inputAppearanceClass(appearance), className)} style={style}>
        {contentBefore && <InputGroupAddon>{contentBefore}</InputGroupAddon>}
        <InputGroupInput id={id} placeholder={placeholder} readOnly value={formatter(value)} />
      </InputGroup>
    );
  }

  const trigger = (
    <InputGroupInput
      className="cursor-pointer"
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
        // readOnly already returns early above, before this ever renders — disabled doesn't,
        // since the calendar itself has no notion of "disabled".
        if (disabled) {
          return;
        }
        onChange?.(date ?? null);
        setOpen(false);
      }}
      selected={value ?? undefined}
    />
  );

  const icon = (
    <InputGroupAddon align="inline-end" className="cursor-pointer">
      <CalendarIcon className={cn('h-4 w-4', disabled && 'opacity-50')} />
    </InputGroupAddon>
  );

  if (isMobile) {
    return (
      <InputGroup className={cn(inputAppearanceClass(appearance), className)} style={style}>
        {contentBefore && <InputGroupAddon>{contentBefore}</InputGroupAddon>}
        <InputGroupInput
          className="cursor-pointer"
          disabled={disabled}
          id={id}
          onClick={() => setOpen(true)}
          placeholder={placeholder}
          readOnly
          type="text"
          value={formatter(value)}
        />
        <InputGroupAddon
          align="inline-end"
          className="cursor-pointer"
          onClick={disabled ? undefined : () => setOpen(true)}
        >
          <CalendarIcon className={cn('h-4 w-4', disabled && 'opacity-50')} />
        </InputGroupAddon>
        <HuiDrawerM
          onOpenChange={setOpen}
          open={open}
          position="bottom"
          style={{ '--drawer-content-height': '50vh' } as React.CSSProperties}
        >
          {drawerTitle && (
            <HuiDrawerHeader
              action={
                <HuiIconButton
                  aria-label="Close"
                  className="-mr-2"
                  icon={<X className="h-4 w-4" />}
                  onClick={() => setOpen(false)}
                />
              }
              className="px-6"
              title={drawerTitle}
            />
          )}
          <HuiDrawerBody className="flex flex-col items-center px-6 py-4">{calendar}</HuiDrawerBody>
        </HuiDrawerM>
      </InputGroup>
    );
  }

  return (
    <InputGroup
      ref={groupRef}
      className={cn(inputAppearanceClass(appearance), className)}
      style={style}
    >
      {contentBefore && <InputGroupAddon>{contentBefore}</InputGroupAddon>}
      <Popover onOpenChange={handleOpenChange} open={open}>
        <PopoverTrigger nativeButton={false} render={trigger} />
        <PopoverTrigger disabled={disabled} nativeButton={false} render={icon} />
        <AnchoredPopoverContent anchor={groupRef} className="w-auto p-0">
          {calendar}
        </AnchoredPopoverContent>
      </Popover>
    </InputGroup>
  );
};

const EnhancedInputDate = withInputField(RawInputDate);

/** Props for HuiInputDate. */
type HuiInputDateProps = BaseInputDateProps & FieldLayoutProps;

const HuiInputDateCore: React.FC<HuiInputDateProps & { isMobile: boolean }> = ({
  isMobile,
  ...props
}) => {
  const { value, onChange } = props;
  const onClear =
    value !== null && !props.readOnly && !props.disabled ? () => onChange?.(null) : undefined;

  return (
    <EnhancedInputDate
      {...props}
      drawerTitle={props.label ?? props.placeholder}
      isMobile={isMobile}
      onClear={onClear}
    />
  );
};

/** Desktop layout — a Popover + Calendar. */
const HuiInputDateD: React.FC<HuiInputDateProps> = (props) => (
  <HuiInputDateCore {...props} isMobile={false} />
);

/** Mobile layout — a bottom Drawer + Calendar. */
const HuiInputDateM: React.FC<HuiInputDateProps> = (props) => (
  <HuiInputDateCore {...props} isMobile={true} />
);

/** Date picker. Renders a Popover + Calendar on desktop, a bottom Drawer + Calendar on mobile.
 * Picks HuiInputDateD or HuiInputDateM via useIsMobile() — use those directly instead when the
 * viewport is already known, which also skips the useIsMobile()/HandyShadcnUiProvider
 * requirement entirely. */
const HuiInputDate: React.FC<HuiInputDateProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiInputDateM {...props} /> : <HuiInputDateD {...props} />;
};

export { HuiInputDate, HuiInputDateD, HuiInputDateM };
export type { HuiInputDateProps };
