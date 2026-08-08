import * as React from "react"
import { Eraser, Info } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/shadcn/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/ui/popover"

import { useIsMobile } from "@/hooks/use-mobile"

/**
 * Common layout and labeling properties shared across all input components.
 */
type FieldLayoutProps = {
  /** The text to display as the field label. Pass `null` to completely omit the label container. */
  label?: string | null
  /** Whether the field is mandatory (displays a red asterisk). */
  required?: boolean
  /** Supplemental information displayed in a tooltip. Triggers rendering of an info icon. */
  hint?: string
  /** Error message displayed in red below the input. */
  errorMessage?: string
  /** Informational message displayed in grey below the input (hidden if errorMessage is present). */
  infoMessage?: string
  /** If true, the message area (error/info) and its reserved space are not rendered. */
  noMessage?: boolean
  /** Additional message or component to display on the right side of the message container. */
  additionalMessage?: React.ReactNode
  /** Display eraser icon or not for clearing the content. Default is true */
  clearable?: boolean
} &
  /**
   * Layout direction:
   * - 'vertical' (default): Label above the input (stacks on mobile).
   * - 'horizontal': Label to the left of the input.
   */
  (
    | { layout?: "vertical"; labelWidth?: never }
    | {
        layout: "horizontal"
        labelWidth?: "quarter" | "third" | "half" | "auto"
      }
  )

const labelWidthClasses: Record<string, string> = {
  quarter: "w-1/4",
  third: "w-1/3",
  half: "w-1/2",
  auto: "w-auto",
}

/**
 * A Higher-Order Component that wraps an input component with consistent
 * labeling, validation messaging, and responsive layout logic.
 *
 * @param WrappedComponent The base input component to be enhanced.
 * @returns A component enhanced with standard field layout behaviors.
 */
const withInputField = <P extends { readOnly?: boolean; disabled?: boolean }>(
  WrappedComponent: React.ComponentType<P>
) => {
  const ComponentWithInputField = (
    props: P & FieldLayoutProps & { onClear?: () => void }
  ) => {
    const {
      label,
      required,
      hint,
      errorMessage,
      infoMessage,
      noMessage = false,
      layout = "vertical",
      labelWidth = "medium",
      additionalMessage,
      clearable = true,
      onClear,
      ...wrappedProps
    } = props

    const isMobile = useIsMobile()
    const inputId = React.useId()
    const isHorizontal = layout === "horizontal"

    const hasLabel = label !== null
    const labelText = label === undefined || label === "" ? "\u00A0" : label

    return (
      <Field
        orientation={isHorizontal && !isMobile ? "horizontal" : "vertical"}
        data-invalid={!!errorMessage || undefined}
      >
        {hasLabel && (
          <FieldLabel
            htmlFor={inputId}
            data-testid="label"
            className={cn(
              "flex !flex-none flex-row items-center gap-2 overflow-hidden",
              isHorizontal && !isMobile && labelWidthClasses[labelWidth]
            )}
          >
            <span className="min-w-0 shrink overflow-hidden text-ellipsis whitespace-nowrap">
              {labelText}
            </span>
            {required && <span className="text-destructive">*</span>}

            {hint && (
              <Popover>
                <PopoverTrigger
                  data-testid="info-label"
                  className="inline-flex shrink-0 cursor-pointer items-center text-muted-foreground"
                >
                  <Info className="h-3.5 w-3.5" />
                </PopoverTrigger>
                <PopoverContent className="w-auto max-w-xs px-3 py-1.5 text-xs">
                  {hint}
                </PopoverContent>
              </Popover>
            )}

            {clearable !== false &&
              onClear &&
              wrappedProps.readOnly !== true &&
              wrappedProps.disabled !== true && (
                <Eraser
                  data-testid="eraser-icon"
                  onClick={onClear}
                  className="h-4 w-4 shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
                />
              )}
          </FieldLabel>
        )}

        <FieldContent>
          <WrappedComponent {...(wrappedProps as P)} id={inputId} />
          {!noMessage && (
            <div className="flex flex-row items-center justify-between gap-4">
              {errorMessage ? (
                <FieldError className="pl-4">{errorMessage}</FieldError>
              ) : (
                <FieldDescription
                  className={cn(
                    "pl-4",
                    !infoMessage && "invisible",
                    infoMessage && "text-green-600"
                  )}
                >
                  {infoMessage ?? " "}
                </FieldDescription>
              )}
              {additionalMessage && (
                <FieldDescription className="shrink-0">
                  {additionalMessage}
                </FieldDescription>
              )}
            </div>
          )}
        </FieldContent>
      </Field>
    )
  }

  return ComponentWithInputField
}

export { withInputField }
export type { FieldLayoutProps }
