import * as React from "react"
// 1. Import only shadcn button components and types
import { Button as ShadcnButton } from "@/components/shadcn/ui/button"

type ShadcnButtonProps = React.ComponentPropsWithoutRef<typeof ShadcnButton>

// 2. Define a pure, independent prop type without any Fluent UI imports
type HuiButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "size"
> & {
  /** Original Fluent UI prop: Button appearance style */
  appearance?: "primary" | "outline" | "subtle" | "transparent" | "secondary"
  /** Original Fluent UI prop: Button size scale */
  size?: "small" | "medium" | "large"
  /** React children nodes */
  children?: React.ReactNode
}

const HuiButton: React.FC<HuiButtonProps> = ({
  children,
  appearance = "secondary", // Set Fluent UI default value as secondary
  size = "medium",
  ...rest
}) => {
  // 3. Map original Fluent UI appearance values to shadcn variants
  const mapVariant = (
    appearance: HuiButtonProps["appearance"]
  ): ShadcnButtonProps["variant"] => {
    switch (appearance) {
      case "primary":
        return "default"
      case "outline":
        return "outline"
      case "subtle":
      case "transparent":
        return "ghost"
      case "secondary":
      default:
        return "secondary"
    }
  }

  // 4. Map original Fluent UI size values to shadcn sizes
  const mapSize = (size: HuiButtonProps["size"]): ShadcnButtonProps["size"] => {
    switch (size) {
      case "small":
        return "sm"
      case "large":
        return "lg"
      case "medium":
      default:
        return "default"
    }
  }

  // 5. Render shadcn button, safely forwarding all remaining standard HTML props (e.g. onClick, type, className)
  return (
    <ShadcnButton
      variant={mapVariant(appearance)}
      size={mapSize(size)}
      {...rest}
    >
      {children}
    </ShadcnButton>
  )
}

export { HuiButton }
export type { HuiButtonProps }
