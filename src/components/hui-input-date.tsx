import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/shadcn/ui/input"
import { Calendar } from "@/components/shadcn/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/ui/popover"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/shadcn/ui/drawer"

import { useIsMobile } from "@/hooks/use-mobile"

import { withInputField, type FieldLayoutProps } from "./with-input-field"

type BaseInputDateProps = {
  value: Date | null
  onChange: (date: Date | null) => void
  /** Custom date formatter. Defaults to Date.toLocaleDateString(). */
  formatter?: (date: Date | null) => string
  placeholder?: string
  /** Custom CSS class for the date picker root. */
  className?: string
  /** Custom CSS styles for the date picker root. */
  style?: React.CSSProperties
  /** When true, the calendar popup/drawer is suppressed and the field renders as plain read-only text. */
  readOnly?: boolean
  disabled?: boolean
}

const defaultFormatter = (date: Date | null) =>
  date ? date.toLocaleDateString() : ""

const RawInputDate: React.FC<
  BaseInputDateProps & {
    id?: string
    drawerTitle?: string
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
  } = props
  const isMobile = useIsMobile()
  const [open, setOpen] = React.useState(false)

  if (readOnly) {
    return (
      <Input
        id={id}
        readOnly
        value={formatter(value)}
        placeholder={placeholder}
        className={className}
        style={style}
      />
    )
  }

  const trigger = (
    <Input
      id={id}
      type="text"
      readOnly
      disabled={disabled}
      value={formatter(value)}
      placeholder={placeholder}
      className="cursor-pointer pr-9"
    />
  )

  const calendar = (
    <Calendar
      mode="single"
      selected={value ?? undefined}
      onSelect={(date) => {
        onChange(date ?? null)
        setOpen(false)
      }}
    />
  )

  const icon = (
    <CalendarIcon
      className={cn(
        "pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-muted-foreground",
        disabled && "opacity-50"
      )}
    />
  )

  if (isMobile) {
    return (
      <div className={cn("relative", className)} style={style}>
        <Drawer open={open} onOpenChange={setOpen}>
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
    )
  }

  return (
    <div className={cn("relative", className)} style={style}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={trigger} />
        {icon}
        <PopoverContent className="w-auto p-0" align="start">
          {calendar}
        </PopoverContent>
      </Popover>
    </div>
  )
}

const EnhancedInputDate = withInputField(RawInputDate)

/** Props for HuiInputDate. */
type HuiInputDateProps = BaseInputDateProps & FieldLayoutProps
/** Date picker. Renders a Popover + Calendar on desktop, a bottom Drawer + Calendar on mobile. */
const HuiInputDate: React.FC<HuiInputDateProps> = (props) => {
  const { value, onChange, ...rest } = props
  const onClear =
    value !== null && !props.readOnly && !props.disabled
      ? () => onChange(null)
      : undefined

  return (
    <EnhancedInputDate
      {...rest}
      drawerTitle={props.label ?? props.placeholder}
      onChange={onChange}
      onClear={onClear}
      value={value}
    />
  )
}

export { HuiInputDate }
export type { HuiInputDateProps }
