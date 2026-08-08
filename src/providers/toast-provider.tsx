import { type ReactNode, useCallback, useMemo } from "react"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"

import {
  toast,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider as BaseToastProvider,
  ToastTitle,
  ToastViewport,
  useToastManager,
} from "@/components/shadcn/ui/toast"
import {
  HuiToastContext,
  type ToastContextConfig,
  type ToastIntent,
  type ToastPosition,
} from "@/contexts/toast-context"
import { cn } from "@/lib/utils"

type ToastProviderProps = {
  config?: ToastContextConfig
  children: ReactNode
}

function renderToastIcon(type: string | undefined) {
  let icon: React.ReactNode = null

  if (type === "success") {
    icon = <CircleCheckIcon aria-hidden="true" />
  } else if (type === "info") {
    icon = <InfoIcon aria-hidden="true" />
  } else if (type === "warning") {
    icon = <TriangleAlertIcon aria-hidden="true" />
  } else if (type === "error") {
    icon = <OctagonXIcon className="text-destructive" aria-hidden="true" />
  } else if (type === "loading") {
    icon = <Loader2Icon className="animate-spin" aria-hidden="true" />
  }

  if (!icon) return null

  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function HuiToastList({ position = "top" }: { position?: ToastPosition }) {
  const { toasts } = useToastManager()
  const isTop = position.startsWith("top")

  return toasts.map((toastItem) => {
    const hasAction = Boolean(toastItem.actionProps)
    const hideClose = Boolean(toastItem.data?.hideClose)

    return (
      <Toast
        key={toastItem.id}
        toast={toastItem}
        className={cn(
          isTop && [
            "!top-0 !bottom-auto !origin-top",
            "[--offset-y:calc(var(--toast-offset-y)+calc(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))]",
            "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))))_scale(var(--scale))]",
            "data-starting-style:[transform:translateY(-150%)]",
            "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(-150%)]",
          ]
        )}
      >
        <ToastContent>
          {renderToastIcon(toastItem.type)}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <ToastTitle />
            <ToastDescription />
          </div>
          {hasAction && <ToastAction />}
          {!hasAction && !hideClose && <ToastClose />}
        </ToastContent>
      </Toast>
    )
  })
}

const viewportPositionClasses: Record<ToastPosition, string> = {
  "top-start":
    "!top-4 !bottom-auto !left-4 !right-auto sm:!left-4 sm:!right-auto sm:!top-4 sm:!bottom-auto",
  top: "!top-4 !bottom-auto !left-1/2 !-translate-x-1/2 !right-auto sm:!left-1/2 sm:!-translate-x-1/2 sm:!right-auto sm:!top-4 sm:!bottom-auto",
  "top-end":
    "!top-4 !bottom-auto !left-auto !right-4 sm:!right-4 sm:!left-auto sm:!top-4 sm:!bottom-auto",
  "bottom-start":
    "!bottom-4 !top-auto !left-4 !right-auto sm:!left-4 sm:!right-auto sm:!bottom-4 sm:!top-auto",
  bottom:
    "!bottom-4 !top-auto !left-1/2 !-translate-x-1/2 !right-auto sm:!left-1/2 sm:!-translate-x-1/2 sm:!right-auto sm:!bottom-4 sm:!top-auto",
  "bottom-end":
    "!bottom-4 !top-auto !left-auto !right-4 sm:!right-4 sm:!left-auto sm:!bottom-4 sm:!top-auto",
}

function HuiToaster({ position = "top" }: { position?: ToastPosition }) {
  return (
    <BaseToastProvider toastManager={toast}>
      <ToastPortal>
        <ToastViewport className={viewportPositionClasses[position]}>
          <HuiToastList position={position} />
        </ToastViewport>
      </ToastPortal>
    </BaseToastProvider>
  )
}

const ToastProvider = ({ config, children }: ToastProviderProps) => {
  const { dismissTimeout, position = "top", toastCreator } = config ?? {}

  const show = useCallback(
    (
      intent: ToastIntent,
      message: string,
      dismissLabel?: string,
      intentLabel?: string
    ) => {
      if (toastCreator) {
        toastCreator(message, intent)
        return
      }

      const resolvedLabel =
        intentLabel ?? intent.charAt(0).toUpperCase() + intent.slice(1)

      const toastId = `hui-toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

      const actionProps = dismissLabel
        ? {
            children: dismissLabel,
            onClick: () => toast.close(toastId),
          }
        : undefined

      if (intent === "error") {
        if (dismissTimeout && dismissTimeout > 0) {
          // Show without dismiss button / close icon initially; reveal it after dismissTimeout so
          // the user has time to read before being prompted to close.
          toast.add({
            id: toastId,
            title: resolvedLabel,
            description: message,
            type: intent,
            timeout: 0,
            data: { hideClose: true },
          })
          setTimeout(() => {
            toast.update(toastId, {
              actionProps,
              data: { hideClose: false },
            })
          }, dismissTimeout)
        } else {
          // No timeout configured — dismiss action or close button visible immediately.
          toast.add({
            id: toastId,
            title: resolvedLabel,
            description: message,
            type: intent,
            timeout: 0,
            actionProps,
          })
        }
      } else {
        toast.add({
          id: toastId,
          title: resolvedLabel,
          description: message,
          type: intent,
          timeout: dismissTimeout ?? 5000,
          actionProps,
        })
      }
    },
    [dismissTimeout, toastCreator]
  )

  const value = useMemo(() => ({ show }), [show])

  return (
    <HuiToastContext.Provider value={value}>
      {children}
      {/* Custom toaster configured with position and custom toast rendering */}
      <HuiToaster position={position} />
    </HuiToastContext.Provider>
  )
}

export { ToastProvider }
export type { ToastProviderProps }
