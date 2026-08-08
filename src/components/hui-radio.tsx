import React from "react"

import { cn } from "@/lib/utils"
import { Label } from "@/components/shadcn/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group"

import { withInputField, type FieldLayoutProps } from "./with-input-field"

// Define a pure, independent prop type supported by both FluentUI and shadcn
interface HuiRadioProps {
  /** The value submitted when this option is selected. */
  value: string
  /** Label rendered next to the radio button. */
  label: string
  /** Map from FluentUI 'disabled': Disables interaction if true */
  disabled?: boolean
  /** Custom CSS class for the item + label wrapper. */
  className?: string
  /** Optional id override; auto-generated when omitted. */
  id?: string
}

/** A single radio option: pairs RadioGroupItem with its Label. Use inside a <HuiRadioGroup>. */
const HuiRadio: React.FC<HuiRadioProps> = ({
  value,
  label,
  disabled,
  className,
  id,
}) => {
  const generatedId = React.useId()
  const inputId = id ?? generatedId

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <RadioGroupItem id={inputId} value={value} disabled={disabled} />
      {label && <Label htmlFor={inputId}>{label}</Label>}
    </div>
  )
}

// horizontal-stacked is intentionally excluded from layout — not a supported variant here
type RadioListLayout = "vertical" | "horizontal"

// Define a pure, independent prop type supported by both FluentUI and shadcn
interface BaseRadioGroupProps {
  /** Controlled value of the currently selected option. */
  value?: string
  /** Uncontrolled initial value. */
  defaultValue?: string
  /** Name shared by the underlying radio inputs, used on form submission. */
  name?: string
  /** Map from FluentUI 'disabled': Disables the entire group. */
  disabled?: boolean
  /** Map from FluentUI 'required': Marks the group mandatory. */
  required?: boolean
  /** Fires with the newly selected value. */
  onChange?: (value: string) => void
  /** One or more <HuiRadio> options. */
  children?: React.ReactNode
  /** Custom CSS class for the radio group root. */
  className?: string
  /** Custom CSS styles for the radio group root. */
  style?: React.CSSProperties
  /** When true, change events are silently swallowed. Defaults to false. */
  readOnly?: boolean
}

/** Props for HuiRadioGroup. */
type HuiRadioGroupProps = BaseRadioGroupProps & FieldLayoutProps

const RawInputRadio: React.FC<
  BaseRadioGroupProps & {
    id?: string
    radioListLayout: RadioListLayout
  }
> = ({
  id,
  value,
  defaultValue,
  name,
  disabled,
  required,
  onChange,
  children,
  radioListLayout,
  className,
  style,
  readOnly = false,
}) => {
  const handleChange = (nextValue: string) => {
    if (!readOnly) {
      onChange?.(nextValue)
    }
  }

  return (
    <RadioGroup
      id={id}
      value={value}
      defaultValue={defaultValue}
      name={name}
      disabled={disabled}
      required={required}
      onValueChange={handleChange}
      className={cn(
        radioListLayout === "horizontal"
          ? "flex flex-row flex-wrap gap-4"
          : "flex flex-col gap-2",
        className
      )}
      style={style}
    >
      {children}
    </RadioGroup>
  )
}

const EnhancedInputRadio = withInputField(RawInputRadio)

const HuiRadioGroup: React.FC<HuiRadioGroupProps> = (props) => {
  const { layout = "vertical", labelWidth = "auto", ...rest } = props

  return layout === "vertical" ? (
    // no labelWidth for vertical
    <EnhancedInputRadio
      {...rest}
      layout="vertical"
      radioListLayout="horizontal"
    />
  ) : (
    <EnhancedInputRadio
      {...rest}
      layout="horizontal"
      radioListLayout="vertical"
      labelWidth={labelWidth}
    />
  )
}

export { HuiRadioGroup, HuiRadio }
export type { HuiRadioGroupProps, HuiRadioProps }
