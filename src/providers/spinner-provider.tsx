// import { makeStyles, Spinner } from "@fluentui/react-components"
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Spinner } from '@/components/shadcn/ui/spinner';
import { HuiSpinnerContext, type SpinnerContextConfig } from '@/contexts/spinner-context';
import { cn } from '@/lib/utils';

// Define the Tailwind class string directly (Replacing useStyles)
const overlayClass = 'fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]';
const spinnerClass = 'flex items-center gap-2';

type SpinnerProviderProps = {
  config?: SpinnerContextConfig;
  children: ReactNode;
};

const SpinnerProvider = ({ children, config }: SpinnerProviderProps) => {
  // const styles = useStyles()
  const { initialDelay, label } = config ?? {};

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Counter instead of boolean to correctly handle concurrent show/hide calls.
  const [count, setCount] = useState(0);
  const [loadingLabel, setLoadingLabel] = useState<string | undefined>();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const show = useCallback(
    (text?: string) => {
      setLoadingLabel(text || label?.loading);
      // Only show spinner if loading > 300ms:
      timerRef.current = setTimeout(() => {
        setCount((c) => c + 1);
        timerRef.current = null; // sentinel: null means the timer has fired, not that it was cancelled
      }, initialDelay ?? 300);
    },
    [initialDelay, label?.loading]
  );

  const hide = useCallback(() => {
    if (timerRef.current !== null) {
      // cancel incrementing count if loading is done before initialDelay
      clearTimeout(timerRef.current);
      timerRef.current = null;
    } else {
      setCount((c) => Math.max(0, c - 1));
    }
    setLoadingLabel(undefined);
  }, []);

  const value = useMemo(() => ({ show, hide }), [show, hide]);

  const spinner = <Spinner className="size-8" />;
  return (
    <HuiSpinnerContext.Provider value={value}>
      {children}
      {count > 0 && (
        <div className={cn(overlayClass)}>
          {loadingLabel ? (
            <div className={cn(spinnerClass)}>
              {spinner}
              {loadingLabel}
            </div>
          ) : (
            spinner
          )}
        </div>
      )}
    </HuiSpinnerContext.Provider>
  );
};

export { SpinnerProvider };
export type { SpinnerProviderProps };
