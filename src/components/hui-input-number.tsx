import * as React from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/shadcn/ui/input"

import { withInputField, type FieldLayoutProps } from "./with-input-field"

/**
 * Base number input props. Providing step switches the field into spin-button mode: direct
 * typing is disabled and up/down controls increment/decrement by step, clamped to min/max.
 * formatter applies only when the field is not focused.
 */
type BaseInputNumberProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "defaultValue" | "type" | "value" | "onChange" | "id" | "min" | "max"
> & {
  value: number | null
  onChange: (value: number | null) => void
  /** When false, the minus key is blocked. Defaults to true. */
  allowNegative?: boolean
  /** Formats the display value when unfocused. */
  formatter?: (value: number) => string
  /** Custom CSS class for the number input root. */
  className?: string
  /** Custom CSS styles for the number input root. */
  style?: React.CSSProperties
} & (
    | {
        step?: undefined
        /** Number of decimal places allowed. Defaults to 0. */
        precision?: number
        min?: number
        max?: number
      }
    | {
        /** Enables spin-button mode with this increment. precision is fixed at 0 when step is set. */
        step: number
        precision?: 0
        min?: number
        max?: number
      }
  )

const RawInputNumber: React.FC<BaseInputNumberProps & { id?: string }> = (
  props
) => {
  const {
    value,
    onChange,
    precision = 0,
    allowNegative = true,
    formatter,
    onFocus,
    onBlur,
    step,
    min,
    max,
    className,
    style,
    disabled,
    readOnly,
    ...rest
  } = props

  const [isFocused, setIsFocused] = React.useState(false)
  const [inputValue, setInputValue] = React.useState<string>(
    value !== null ? value.toString() : ""
  )
  // Tracks the last `value` synced into `inputValue`, so an external value change while
  // unfocused is picked up during render (avoids the extra render pass a useEffect would add).
  const [syncedValue, setSyncedValue] = React.useState(value)

  if (!isFocused && value !== syncedValue) {
    setSyncedValue(value)
    setInputValue(value !== null ? value.toString() : "")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const key = e.key
    if (
      [
        "Backspace",
        "Delete",
        "ArrowLeft",
        "ArrowRight",
        "Tab",
        "Enter",
        "Escape",
      ].includes(key)
    ) {
      return
    }
    if (key === "-") {
      if (
        !allowNegative ||
        e.currentTarget.selectionStart !== 0 ||
        inputValue.includes("-")
      ) {
        e.preventDefault()
      }
      return
    }
    if (key === ".") {
      if (precision <= 0 || inputValue.includes(".")) {
        e.preventDefault()
      }
      return
    }
    if (/^[0-9]$/.test(key)) {
      const dotIndex = inputValue.indexOf(".")
      if (dotIndex !== -1) {
        const decimalPart = inputValue.split(".")[1] || ""
        if (
          e.currentTarget.selectionStart! > dotIndex &&
          decimalPart.length >= precision
        ) {
          e.preventDefault()
        }
      }
      return
    }
    e.preventDefault()
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (val === "" || val === "-" || val === ".") {
      setInputValue(val)
      onChange(null)
      return
    }
    const numberValue = parseFloat(val)
    if (!isNaN(numberValue)) {
      setInputValue(val)
      onChange(numberValue)
    }
  }

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true)
    onFocus?.(e)
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false)
    if (inputValue === "-" || inputValue === ".") {
      setInputValue("")
      onChange(null)
    } else if (inputValue.endsWith(".")) {
      setInputValue(inputValue.slice(0, -1))
    }
    onBlur?.(e)
  }

  if (step) {
    const displayValue =
      !isFocused && value !== null
        ? formatter
          ? formatter(value)
          : value.toString()
        : inputValue

    const interactive = !disabled && !readOnly

    const handleStep = (direction: 1 | -1) => {
      if (!interactive) return
      const next = (value ?? 0) + direction * step
      if (direction > 0 && max !== undefined && next > max) return
      if (direction < 0 && min !== undefined && next < min) return
      onChange(next)
    }

    const arrowClass = (enabled: boolean) =>
      cn(
        "h-3 w-3 text-muted-foreground",
        enabled ? "cursor-pointer hover:text-foreground" : "opacity-50"
      )

    return (
      <div className={cn("relative", className)} style={style}>
        <Input
          {...rest}
          className="pr-8"
          disabled={disabled}
          onKeyDown={(e) => {
            if (e.key !== "Tab") e.preventDefault()
          }}
          readOnly
          type="text"
          value={displayValue}
        />
        <div className="absolute inset-y-0 right-1 flex flex-col items-center justify-center">
          <ChevronUp
            className={arrowClass(interactive)}
            onClick={() => handleStep(1)}
            onMouseDown={(e) => e.preventDefault()}
          />
          <ChevronDown
            className={arrowClass(interactive)}
            onClick={() => handleStep(-1)}
            onMouseDown={(e) => e.preventDefault()}
          />
        </div>
      </div>
    )
  }

  const displayValue =
    !isFocused && value !== null
      ? formatter
        ? formatter(value)
        : value.toString()
      : inputValue

  return (
    <Input
      {...rest}
      className={className}
      disabled={disabled}
      onBlur={handleBlur}
      onChange={handleChange}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      readOnly={readOnly}
      style={style}
      type="text"
      value={displayValue}
    />
  )
}

const EnhancedInputNumber = withInputField(RawInputNumber)

/** Props for HuiInputNumber. */
type HuiInputNumberProps = BaseInputNumberProps & FieldLayoutProps
/** Number input with keystroke filtering. Set step to enable spin-button mode (up/down controls, typing disabled). */
const HuiInputNumber: React.FC<HuiInputNumberProps> = (props) => {
  const { value, onChange, ...rest } = props
  const onClear = value !== null ? () => onChange(null) : undefined

  return (
    <EnhancedInputNumber
      {...rest}
      onChange={onChange}
      onClear={onClear}
      value={value}
    />
  )
}

export { HuiInputNumber }
export type { HuiInputNumberProps }
