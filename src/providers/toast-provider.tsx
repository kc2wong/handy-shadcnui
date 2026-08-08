import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react';
import { type ReactNode, useCallback, useMemo } from 'react';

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
} from '@/components/shadcn/ui/toast';
import {
  HuiToastContext,
  type ToastContextConfig,
  type ToastIntent,
  type ToastPosition,
} from '@/contexts/toast-context';
import { cn } from '@/lib/utils';

type ToastProviderProps = {
  config?: ToastContextConfig;
  children: ReactNode;
};

function renderToastIcon(type: string | undefined) {
  let icon: React.ReactNode = null;

  if (type === 'success') {
    icon = <CircleCheckIcon aria-hidden="true" />;
  } else if (type === 'info') {
    icon = <InfoIcon aria-hidden="true" />;
  } else if (type === 'warning') {
    icon = <TriangleAlertIcon aria-hidden="true" />;
  } else if (type === 'error') {
    icon = <OctagonXIcon aria-hidden="true" className="text-destructive" />;
  } else if (type === 'loading') {
    icon = <Loader2Icon aria-hidden="true" className="animate-spin" />;
  }

  if (!icon) {
    return null;
  }

  return (
    <span
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
      data-slot="toast-icon"
    >
      {icon}
    </span>
  );
}

function HuiToastList({ position = 'top' }: { position?: ToastPosition }) {
  const { toasts } = useToastManager();
  const isTop = position.startsWith('top');

  return toasts.map((toastItem) => {
    const hasAction = Boolean(toastItem.actionProps);
    const hideClose = Boolean(toastItem.data?.hideClose);

    return (
      <Toast
        key={toastItem.id}
        className={cn(
          isTop && [
            '!top-0 !bottom-auto !origin-top',
            '[--offset-y:calc(var(--toast-offset-y)+calc(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))]',
            '[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))))_scale(var(--scale))]',
            'data-starting-style:[transform:translateY(-150%)]',
            '[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(-150%)]',
          ]
        )}
        toast={toastItem}
      >
        <ToastContent>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              {renderToastIcon(toastItem.type)}
              <ToastTitle />
            </div>
            <ToastDescription />
          </div>
          {hasAction && <ToastAction />}
          {!hasAction && !hideClose && <ToastClose />}
        </ToastContent>
      </Toast>
    );
  });
}

// Below `sm:`, left/right is intentionally left untouched so the viewport keeps the base
// ToastViewport's `inset-x-4` (both edges anchored, safe width). Overriding left/right below
// `sm:` leaves only one edge anchored with no explicit width, which collapses the toast box
// (shrink-to-fit against a `w-auto` parent whose child is `w-full` never resolves to non-zero).
const viewportPositionClasses: Record<ToastPosition, string> = {
  'top-start': '!top-4 !bottom-auto sm:!left-4 sm:!right-auto',
  top: '!top-4 !bottom-auto sm:!left-1/2 sm:!-translate-x-1/2 sm:!right-auto',
  'top-end': '!top-4 !bottom-auto sm:!right-4 sm:!left-auto',
  'bottom-start': '!bottom-4 !top-auto sm:!left-4 sm:!right-auto',
  bottom: '!bottom-4 !top-auto sm:!left-1/2 sm:!-translate-x-1/2 sm:!right-auto',
  'bottom-end': '!bottom-4 !top-auto sm:!right-4 sm:!left-auto',
};

function HuiToaster({ position = 'top' }: { position?: ToastPosition }) {
  return (
    <BaseToastProvider toastManager={toast}>
      <ToastPortal>
        <ToastViewport className={viewportPositionClasses[position]}>
          <HuiToastList position={position} />
        </ToastViewport>
      </ToastPortal>
    </BaseToastProvider>
  );
}

const ToastProvider = ({ config, children }: ToastProviderProps) => {
  const { dismissTimeout, position = 'top', toastCreator } = config ?? {};

  const show = useCallback(
    (intent: ToastIntent, message: string, dismissLabel?: string, intentLabel?: string) => {
      if (toastCreator) {
        toastCreator(message, intent);
        return;
      }

      const resolvedLabel = intentLabel ?? intent.charAt(0).toUpperCase() + intent.slice(1);

      const toastId = `hui-toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

      const actionProps = dismissLabel
        ? {
            children: dismissLabel,
            onClick: () => toast.close(toastId),
          }
        : undefined;

      if (intent === 'error') {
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
          });
          setTimeout(() => {
            toast.update(toastId, {
              actionProps,
              data: { hideClose: false },
            });
          }, dismissTimeout);
        } else {
          // No timeout configured — dismiss action or close button visible immediately.
          toast.add({
            id: toastId,
            title: resolvedLabel,
            description: message,
            type: intent,
            timeout: 0,
            actionProps,
          });
        }
      } else {
        toast.add({
          id: toastId,
          title: resolvedLabel,
          description: message,
          type: intent,
          timeout: dismissTimeout ?? 5000,
          actionProps,
        });
      }
    },
    [dismissTimeout, toastCreator]
  );

  const value = useMemo(() => ({ show }), [show]);

  return (
    <HuiToastContext.Provider value={value}>
      {children}
      {/* Custom toaster configured with position and custom toast rendering */}
      <HuiToaster position={position} />
    </HuiToastContext.Provider>
  );
};

export { ToastProvider };
export type { ToastProviderProps };
