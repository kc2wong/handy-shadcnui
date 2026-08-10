import * as React from 'react';

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/shadcn/ui/breadcrumb';
import type { BreadcrumbItem as BreadcrumbItemData } from '@/contexts/breadcrumb-context';
import { useBreadcrumb } from '@/hooks/use-breadcrumb';
import { cn } from '@/lib/utils';

const renderCrumb = (
  item: BreadcrumbItemData,
  isLast: boolean,
  canCollapse: boolean,
  toggleCollapsed: () => void
) => {
  const label = item.label();

  if (isLast) {
    return (
      <BreadcrumbPage
        aria-disabled={canCollapse ? 'false' : 'true'}
        className={cn(
          'text-base font-medium whitespace-nowrap',
          canCollapse && 'cursor-pointer select-none'
        )}
        onClick={canCollapse ? toggleCollapsed : undefined}
        onKeyDown={
          canCollapse
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleCollapsed();
                }
              }
            : undefined
        }
        tabIndex={canCollapse ? 0 : undefined}
      >
        {label}
      </BreadcrumbPage>
    );
  }

  if (!item.action) {
    return <span className="whitespace-nowrap">{label}</span>;
  }

  return (
    <BreadcrumbLink
      className="whitespace-nowrap"
      render={<button onClick={item.action} type="button" />}
    >
      {label}
    </BreadcrumbLink>
  );
};

/**
 * Renders the current trail from useBreadcrumb(). The last item is shown as the current page
 * (larger, non-clickable navigation-wise); earlier items without an action are shown as
 * non-interactive labels. Once there are at least 3 items, clicking the last item toggles
 * between showing the full trail and a collapsed first > … > last view, driven by
 * useBreadcrumb()'s own isCollapsed/toggleCollapsed.
 */
const HuiBreadcrumb: React.FC = () => {
  const { items, isCollapsed, toggleCollapsed } = useBreadcrumb();
  const canCollapse = items.length >= 3;
  const showCollapsed = canCollapse && isCollapsed;

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        {showCollapsed ? (
          <>
            <BreadcrumbItem>
              {renderCrumb(items[0], false, canCollapse, toggleCollapsed)}
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis
                aria-hidden="false"
                aria-label="Expand breadcrumb"
                className="cursor-pointer"
                onClick={toggleCollapsed}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCollapsed();
                  }
                }}
                role="button"
                tabIndex={0}
              />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {renderCrumb(items[items.length - 1], true, canCollapse, toggleCollapsed)}
            </BreadcrumbItem>
          </>
        ) : (
          items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <React.Fragment key={index}>
                <BreadcrumbItem>
                  {renderCrumb(item, isLast, canCollapse, toggleCollapsed)}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </React.Fragment>
            );
          })
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export { HuiBreadcrumb };
