import { Eye, EyeOff } from "lucide-react"
import React, { useState } from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/shadcn/ui/button"
import { Input } from "@/components/shadcn/ui/input"

import { withInputField, type FieldLayoutProps } from "./with-input-field"

type BaseInputTextProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "defaultValue" | "type" | "id" | "value" | "onChange"
> & {
  value: string | null
  onChange: (value: string | null) => void
  type?: "text" | "email" | "password"
  /** Content rendered inside the input, right-aligned (e.g. an icon button). Ignored when type is 'password'. */
  contentAfter?: React.ReactNode
  /** Custom CSS class for the input root. */
  className?: string
  /** Custom CSS styles for the input root. */
  style?: React.CSSProperties
}

const RawInputText: React.FC<
  BaseInputTextProps & {
    id?: string
  }
> = (props) => {
  const {
    type = "text",
    onChange,
    onKeyDown,
    className,
    style,
    contentAfter,
    ...rest
  } = props
  const [showPassword, setShowPassword] = useState(false)

  // If type is email, block typing '@' if already present
  const handleKeyDown =
    type === "email"
      ? (ev: React.KeyboardEvent<HTMLInputElement>) => {
          if (ev.key === "@" && props.value?.includes("@")) {
            ev.preventDefault()
          }
          onKeyDown?.(ev)
        }
      : onKeyDown

  const handleChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    onChange(ev.target.value)
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const inputType = type === "password" && showPassword ? "text" : type
  const hasValue = (props.value?.length ?? 0) > 0

  const trailingContent =
    type === "password"
      ? hasValue && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
            onClick={togglePasswordVisibility}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </Button>
        )
      : contentAfter

  return (
    <div className={cn("relative", className)} style={style}>
      <Input
        {...rest}
        className={cn(trailingContent && "pr-9")}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        type={inputType}
        value={props.value ?? ""}
      />
      {trailingContent && (
        <div className="absolute inset-y-0 right-1 flex items-center">
          {trailingContent}
        </div>
      )}
    </div>
  )
}

const EnhancedInputText = withInputField(RawInputText)

/** Props for HuiInputText. */
type HuiInputTextProps = BaseInputTextProps & FieldLayoutProps
/** Text input. password type adds a show/hide toggle; email type blocks a second '@' character. */
const HuiInputText: React.FC<HuiInputTextProps> = (props) => {
  const { value, onChange, ...rest } = props
  const onClear =
    value !== null && value !== "" ? () => onChange(null) : undefined

  return (
    <EnhancedInputText
      {...rest}
      onChange={onChange}
      onClear={onClear}
      value={value}
    />
  )
}

export { HuiInputText }
export type { HuiInputTextProps }
