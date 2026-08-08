// import { ToastIntent, ToastPosition, ToastProps } from '@fluentui/react-components';
import { createContext } from "react"

type ToastIntent = "info" | "success" | "error" | "warning"
type ToastPosition =
  "top-end" | "top-start" | "bottom-end" | "bottom-start" | "top" | "bottom"

/** Toast display configuration passed to HandyFluentUiProvider via toastConfig. */
type ToastContextConfig = {
  /** Auto-dismiss delay in milliseconds. */
  dismissTimeout?: number
  position?: ToastPosition
  /** Fully custom toast factory. When provided, built-in toast rendering is bypassed entirely. */
  toastCreator?: (message: string, intent: ToastIntent) => void
}

/** Imperative toast handle. Prefer the useToast hook which provides intent-specific helpers. */
type ToastContextType = {
  show: (
    intent: ToastIntent,
    message: string,
    dismissLabel?: string,
    intentLabel?: string
  ) => void
}

const HuiToastContext = createContext<ToastContextType>({
  show: () => {},
})

export { HuiToastContext }
export type { ToastIntent, ToastPosition, ToastContextConfig }
