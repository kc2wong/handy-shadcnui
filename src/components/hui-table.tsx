import { useState } from 'react';

import type { LoggingLevel } from '@/contexts/handy-shadcn-ui-context';

import { HuiTableCore, type HuiTableProps, type SortDirection } from './hui-table-core';

// Split out of hui-table-core.tsx so HuiTableCore/HuiColumn/HuiTableRow/HuiTableColumn (no
// useState dependency of their own) can be imported without pulling in this file's useState call
// — Next's RSC/server module resolution requires a file to have no hooks at all to be safely
// importable from a genuine Server Component, and preserveModules splits the library's build
// output per source *file*, not per export, so this only helps if the useState-dependent code
// actually lives in its own file — this one, the only place in the whole table family that still
// calls a hook (the pagination bar's own mobile/desktop layout is pure CSS now — see
// hui-table-core.tsx's PaginationBar — so there's no useIsMobile() here to avoid pulling in either).

const defaultLogMessage = (message: string, level: LoggingLevel = 'info') => {
  // eslint-disable-next-line no-console -- intentional default logger, matches useLogger()'s own fallback
  console.log(`[${level.toUpperCase()}] ${message}`);
};

/** Data table — data mode (HuiColumn + `data`, builder/formatter per row) or static mode
 * (HuiTableRow/HuiTableColumn, no `data`, for a genuine Server Component). Supports sorting and
 * pagination, either callback- or navigation-driven depending on what's passed as `onPageOrSort`.
 * Renders HuiTableCore directly — the pagination bar's own mobile/desktop layout is pure CSS (see
 * hui-table-core.tsx's PaginationBar), so there's no viewport check to do here — and, unlike
 * HuiTableCore, whose sorted column is always controlled via `resolvedSort`/`onHeaderClick`,
 * tracks callback-mode sort state for you (nav mode ignores this tracking entirely, since it
 * derives the sorted column from each column's own `sorted` prop instead). Use HuiTableCore
 * directly when you don't need this automatic state tracking, or want to control sort state
 * yourself. */
const HuiTable = <T extends Record<string, unknown>>(props: HuiTableProps<T>) => {
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const warn = props.logMessage ?? defaultLogMessage;

  const handleHeaderClick = (field: string) => {
    const onPageOrSortCallback = typeof props.onPageOrSort === 'function' ? props.onPageOrSort : undefined;
    if (!onPageOrSortCallback) {
      warn('Sorting is not performed because onSort handler is not provided', 'warn');
    }
    const paginationPayload = props.pagination
      ? { offset: props.pagination.offset, pageSize: props.pagination.pageSize }
      : undefined;
    if (sortField === field) {
      // same column — toggle direction
      const next: SortDirection = sortDir === 'asc' ? 'desc' : 'asc';
      setSortDir(next);
      onPageOrSortCallback?.(paginationPayload, { field, direction: next });
    } else {
      // new column — always start asc
      setSortField(field);
      setSortDir('asc');
      onPageOrSortCallback?.(paginationPayload, { field, direction: 'asc' });
    }
  };

  const resolvedSort = sortField ? { field: sortField, direction: sortDir } : undefined;
  return <HuiTableCore {...props} onHeaderClick={handleHeaderClick} resolvedSort={resolvedSort} />;
};

export { HuiTable };
