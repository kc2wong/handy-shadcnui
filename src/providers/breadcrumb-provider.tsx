import { useState, type ReactNode } from 'react';

import { HuiBreadcrumbContext, type BreadcrumbItem } from '@/contexts/breadcrumb-context';

/**
 * Provides state management for the global breadcrumb trail.
 * Consumed via useBreadcrumb() hook.
 */
const BreadcrumbProvider = ({ children }: { children: ReactNode }) => {
  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItem[]>([]);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <HuiBreadcrumbContext.Provider
      value={{
        items: breadcrumbItems,
        setItems: setBreadcrumbItems,
        isCollapsed,
        setIsCollapsed,
      }}
    >
      {children}
    </HuiBreadcrumbContext.Provider>
  );
};

export { BreadcrumbProvider };
