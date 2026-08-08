import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/shadcn/ui/dialog"
import { Button as ShadcnButton } from "@/components/shadcn/ui/button"

import React, { useCallback, useState, type ReactNode } from "react"

import {
  HuiDialogContext,
  type ConfirmationDialogProps,
} from "@/contexts/dialog-context"

// 2. Define pure, independent custom interfaces to completely remove FluentUI imports
export interface HuiDialogButtonConfig {
  label: string
  icon?: React.ReactNode
  disabled?: boolean
  cta?: boolean
  action?: () => void
}

export interface HuiDialogProps {
  title: string
  content: React.ReactNode
  buttons: HuiDialogButtonConfig[]
  visible: boolean
  onOpenChange?: (open: boolean) => void // Highly recommended for shadcn to control open state safely
}

export const HuiDialog: React.FC<HuiDialogProps> = ({
  title,
  content,
  buttons,
  visible,
  onOpenChange,
}) => {
  return (
    // 3. Map FluentUI "open" state to shadcn "open"
    <Dialog open={visible} onOpenChange={onOpenChange}>
      {/* 
        Note: shadcn/ui encapsulates the overlay and center structure inside DialogContent.
        The "sm:max-w-[425px]" class or custom variants mimic the alert/modal dimensions.
      */}
      <DialogContent className="sm:max-w-sm" showCloseButton={false}>
        {/* 4. Map DialogTitle to DialogHeader + DialogTitle */}
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {/* 5. Map DialogContent body */}
        <div className="py-4 text-sm text-muted-foreground">{content}</div>

        {/* 6. Map DialogActions to DialogFooter */}
        <DialogFooter className="flex flex-row justify-end gap-2">
          {buttons.map((b, index) => {
            // Replicate the highlight logic: primary variant if cta is true and multiple buttons exist
            const variant =
              buttons.length > 1 && (b.cta ?? false) ? "default" : "secondary"

            return (
              <ShadcnButton
                key={index}
                variant={variant}
                disabled={b.disabled}
                onClick={b.action}
                className="flex items-center gap-2"
              >
                {/* Safe rendering for shadcn icons inside buttons */}
                {b.icon && <span className="flex shrink-0">{b.icon}</span>}
                {b.label}
              </ShadcnButton>
            )
          })}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type DialogState = {
  dialogProps?: ConfirmationDialogProps
  openTime: number
  closeTime: number
}

const createDialog = (
  {
    title,
    content,
    primaryButton,
    secondaryButton,
    tertiaryButton,
  }: ConfirmationDialogProps,
  closeDialog: () => void
) => {
  const buttons: HuiDialogButtonConfig[] = [{ ...primaryButton, cta: true }]
  if (secondaryButton) {
    buttons.push({ ...secondaryButton, cta: false })
  }
  if (tertiaryButton) {
    buttons.push({ ...tertiaryButton, cta: false })
  }

  return (
    <HuiDialog
      // Reverse so the primary (CTA) button ends up on the right visually,
      // while secondary/tertiary remain in descending priority order to the left.
      buttons={buttons.reverse().map(({ action, ...others }) => {
        return {
          ...others,
          action: () => {
            closeDialog()
            if (action) {
              action()
            }
          },
        }
      })}
      content={content}
      title={title}
      visible={true}
      onOpenChange={(open) => {
        if (!open) {
          closeDialog()
        }
      }}
    ></HuiDialog>
  )
}

const DialogProvider = ({ children }: { children: ReactNode }) => {
  const [dialogState, setDialogState] = useState<DialogState>({
    dialogProps: undefined,
    openTime: 0,
    closeTime: 0,
  })

  const openDialog = useCallback((dialogProps: ConfirmationDialogProps) => {
    console.log(`[DialogProvider] dialogProps: ${JSON.stringify(dialogProps)}`)
    setDialogState((s) => ({ ...s, dialogProps, openTime: Date.now() }))
  }, [])

  // Timestamps instead of a boolean flag so that rapid open→close→open sequences
  // always reflect the latest intent without stale-closure races.
  const dialog =
    dialogState.dialogProps && dialogState.openTime > dialogState.closeTime ? (
      createDialog(dialogState.dialogProps, () =>
        setDialogState((s) => ({ ...s, closeTime: Date.now() }))
      )
    ) : (
      <></>
    )

  return (
    <HuiDialogContext.Provider value={{ openDialog }}>
      {children}
      {dialog}
    </HuiDialogContext.Provider>
  )
}

export { DialogProvider }
