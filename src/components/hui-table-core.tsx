import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import * as React from 'react';

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/shadcn/ui/pagination';
import { Separator } from '@/components/shadcn/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/shadcn/ui/table';
import { Toggle } from '@/components/shadcn/ui/toggle';
import { toggleVariants } from '@/components/shadcn/ui/toggle-variants';
import type { LoggingLevel } from '@/contexts/handy-shadcn-ui-context';
import { template } from '@/lib/string-util';
import { cn } from '@/lib/utils';

import { HuiTooltip } from './hui-tooltip';

// ── Types ────────────────────────────────────────────────────────────────────

type SortDirection = 'asc' | 'desc';

type WidthProps = Pick<React.CSSProperties, 'width' | 'minWidth' | 'maxWidth'>;

type ColumnPropsBase = {
  /** Dot-notation path into the row object, e.g. `"country.name"`. Also doubles as the join key
   * between a `columns` entry and a HuiTableRow's matching HuiTableColumn cell in static mode. */
  field: string;
  header: string;
  style?: React.CSSProperties;
  /** Styles applied specifically to the header cell. */
  headerStyle?: React.CSSProperties;
  /** When true, long header text is truncated with ellipsis. Defaults to false. */
  headerEllipsis?: boolean;
  sortable?: boolean;
  /**
   * Navigation-mode sort state for this column — set to the current direction on whichever
   * column is presently sorted (undefined on every other column). Only meaningful when the
   * table is in navigation-mode sort (`onPageOrSort`, given as a HuiPaginationNavProps object);
   * ignored in callback mode, which tracks sort state internally instead.
   */
  sorted?: SortDirection;
  align?: 'left' | 'center' | 'right';
};

/** Column that renders a formatted string. Mutually exclusive with builder. */
type ColumnWithFormatter<T> = ColumnPropsBase & {
  formatter: (value: unknown, row: T) => string;
  builder?: never;
};

/** Column that renders an arbitrary ReactNode. Mutually exclusive with formatter. */
type ColumnWithBuilder<T> = ColumnPropsBase & {
  builder: (value: unknown, row: T) => React.ReactNode;
  formatter?: never;
};

/** Column with default plain-string rendering. */
type ColumnWithNeither = ColumnPropsBase & {
  formatter?: never;
  builder?: never;
};

/** Column definition union. Use formatter for text cells, builder for rich content, neither for plain string cast. */
type HuiColumnProps<T = Record<string, unknown>> =
  ColumnWithFormatter<T> | ColumnWithBuilder<T> | ColumnWithNeither;

/** Column header/layout metadata for static mode (HuiTableRow/HuiTableColumn children) — plain
 * data, no render function. Cell content for each row comes from that row's own HuiTableColumn
 * instead — see HuiTableRow's doc comment for the full rationale. */
type HuiTableColumnDef = ColumnPropsBase;

/** Label overrides for HuiTable pagination text. All fields are optional; built-in English defaults are used for any omitted field. */
type HuiTableLabel = {
  /** Label before the page-size toggle group. Default: 'Rows :' */
  pageSize?: string;
  /** Text shown when there are no rows. Default: 'No data' */
  noData?: string;
  /** Template for the page-range display. Tokens: {{from}} {{to}} {{total}}. Default: '{{from}} to {{to}} of {{total}}' */
  pageRange?: string;
  paginationBar?: {
    next?: string;
    /** Template for fast-forward button. Token: {{n}}. */
    nextN?: string;
    previous?: string;
    /** Template for fast-backward button. Token: {{n}}. */
    previousN?: string;
  };
};

/** Pagination state. offset is zero-based. */
type HuiPaginationProps = {
  offset: number;
  pageSize: number;
  /** Pages to jump when the fast-forward (<</>>) buttons are clicked. Defaults to 5. */
  fastForwardPage?: number;
  totalRecord: number;
  pageSizeOption: number[];
  /** Position of the pagination bar. Defaults to 'bottom'. */
  position?: 'top' | 'bottom';
};

/** Overrides the query param key names HuiPaginationNavProps reads/writes. Defaults: 'offset' / 'pageSize' / 'sortBy' / 'sortDirection'. */
type HuiTableNavParamNames = {
  offset?: string;
  pageSize?: string;
  sortBy?: string;
  sortDirection?: string;
};

/**
 * Navigation-mode pagination (and, automatically, sorting): passing one of these as
 * `onPageOrSort` (instead of a callback function) switches every pagination control (including
 * page-size), and every `sortable` column's header, to render as a real `<a href>` link instead
 * of calling back into component state — for a genuine Server Component composing HuiTable (or
 * any consumer that wants pagination/sort to live in the URL), where even a callback *function*
 * can't cross the boundary as a prop, let alone be invoked by one.
 *
 * Deliberately plain data, not functions — `basePath` (already locale-prefixed if relevant, no
 * query string) plus `searchParams` (the full current query params, whatever the page received)
 * are enough for HuiTable to build every link itself via `URLSearchParams`, preserving every
 * param the caller doesn't know or care about and overriding only offset/pageSize (pagination)
 * or sortBy/sortDirection/offset (sorting, which always resets to page 1). Which column is
 * currently sorted, and in which direction, is read from that column's own `sorted` prop (see
 * ColumnPropsBase) rather than tracked here — HuiTable doesn't need to know the field, just how
 * to link to a *new* one.
 */
type HuiPaginationNavProps = HuiPaginationProps & {
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
  paramNames?: HuiTableNavParamNames;
};

// ── Column (data mode) ──────────────────────────────────────────────────────
// Pure config carrier — renders nothing itself.

/** Config-carrier component that declares a table column. Must be a direct child of HuiTable. Renders nothing. */
const HuiColumn: React.FC<HuiColumnProps> = () => null;

/** A JSX element created by HuiColumn — the only element type HuiTable (data mode) accepts as a child. */
type HuiColumnElement<T = Record<string, unknown>> = React.ReactElement<HuiColumnProps<T>, typeof HuiColumn>;

/** A HuiTable child slot — a HuiColumn, or a falsy value from conditional rendering (e.g. `{isTeacher && <HuiColumn .../>}`). */
type HuiColumnChild<T = Record<string, unknown>> = HuiColumnElement<T> | false | null | undefined;

// ── Row/Column (static mode) ────────────────────────────────────────────────
// Pure config carriers — render nothing themselves. For a genuine Server Component: no `data`
// array, no builder/formatter functions anywhere. `columns` (plain data, see HuiTableColumnDef)
// declares headers/layout/sortable once; each HuiTableRow's HuiTableColumn children hold that
// row's already-rendered cell content. A ReactNode is legal to pass from a Server Component into
// a Client Component's children — it's specifically *function* props (like HuiColumnProps'
// builder) that aren't — so this whole tree can be constructed entirely server-side.

/** A single pre-rendered cell, matched to a `columns` entry by `field` (position within the row doesn't matter, and a row may omit a field's cell — it renders blank). Must be a direct child of HuiTableRow. Renders nothing. */
type HuiTableColumnProps = {
  field: string;
  align?: 'left' | 'center' | 'right';
  children?: React.ReactNode;
};
const HuiTableColumn: React.FC<HuiTableColumnProps> = () => null;
type HuiTableColumnElement = React.ReactElement<HuiTableColumnProps, typeof HuiTableColumn>;
type HuiTableColumnChild = HuiTableColumnElement | false | null | undefined;

/** A single pre-rendered row of a static-mode HuiTable. Must be a direct child of HuiTable. Renders nothing. */
type HuiTableRowProps = {
  children: HuiTableColumnChild | HuiTableColumnChild[];
};
const HuiTableRow: React.FC<HuiTableRowProps> = () => null;
type HuiTableRowElement = React.ReactElement<HuiTableRowProps, typeof HuiTableRow>;
type HuiTableRowChild = HuiTableRowElement | false | null | undefined;

// ── Helpers ──────────────────────────────────────────────────────────────────

// Literal class names (not built from a template string) so Tailwind's static scanner —
// which only recognizes complete class-name tokens in source text — can see and generate them.
// Each size is shorter below md, matching TableHead/TableCell's own max-md: reduction
// (shadcn/ui/table.tsx) — mobile screens are already cramped and scroll horizontally for wide
// tables, so a denser row height trades a little breathing room for more rows visible without
// scrolling vertically too.
const ROW_HEIGHT_CLASS = {
  small: 'h-8 max-md:h-7',
  medium: 'h-12 max-md:h-10',
  large: 'h-16 max-md:h-12',
} as const satisfies Record<NonNullable<HuiTableProps<never>['rowHeight']>, string>;

const getField = (obj: Record<string, unknown>, path: string): unknown => {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc !== null && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
};

// Every child is expected to be a HuiColumn (see its doc comment); filtering by
// React.isValidElement alone — rather than checking child.type against HuiColumn — also keeps
// this working when the children are constructed by a Server Component, where child.type is an
// unresolved client reference rather than the real HuiColumn function. Static mode's
// getRowDefs/getCellDefs below use the same trick, for the same reason.
const getColumnDefs = <T,>(children: HuiColumnChild<T> | HuiColumnChild<T>[]): HuiColumnProps<T>[] => {
  return React.Children.toArray(children)
    .filter((child): child is React.ReactElement<HuiColumnProps<T>> => React.isValidElement(child))
    .map((child) => child.props as HuiColumnProps<T>);
};

const getCellDefs = (children: HuiTableColumnChild | HuiTableColumnChild[]): HuiTableColumnProps[] => {
  return React.Children.toArray(children)
    .filter((child): child is React.ReactElement<HuiTableColumnProps> => React.isValidElement(child))
    .map((child) => child.props as HuiTableColumnProps);
};

const getRowDefs = (children: HuiTableRowChild | HuiTableRowChild[]): HuiTableColumnProps[][] => {
  return React.Children.toArray(children)
    .filter((child): child is React.ReactElement<HuiTableRowProps> => React.isValidElement(child))
    .map((child) => getCellDefs(child.props.children));
};

const renderCellContent = <T,>(col: HuiColumnProps<T>, row: T): React.ReactNode => {
  const value = getField(row as Record<string, unknown>, col.field);

  if (col.builder) {
    return col.builder(value, row);
  }
  if (col.formatter) {
    return col.formatter(value, row);
  }
  return value != null ? String(value) : '';
};

/** Widths are applied as a real column width (table-layout: fixed) rather than a flex-basis. */
const getCellStyle = (col: ColumnPropsBase): React.CSSProperties => {
  const w = col.style?.width;
  if (w != null) {
    return {
      ...col.style,
      boxSizing: 'border-box',
      overflow: 'hidden',
      width: w,
    };
  }
  return col.style ?? {};
};

/** `onPageOrSort` is nav mode when given as a HuiPaginationNavProps object instead of a function. */
const isPaginationNav = (
  onPageOrSort: HuiTableProps<never>['onPageOrSort']
): onPageOrSort is HuiPaginationNavProps => typeof onPageOrSort === 'object' && onPageOrSort !== null;

const DEFAULT_PARAM_NAMES: Required<HuiTableNavParamNames> = {
  offset: 'offset',
  pageSize: 'pageSize',
  sortBy: 'sortBy',
  sortDirection: 'sortDirection',
};

/** Clones `searchParams` (preserving repeated/array values), applies `overrides` (deleting a key
 * entirely when its override value is undefined), and returns the resulting `basePath?query`. */
const buildNavHref = (
  basePath: string,
  searchParams: Record<string, string | string[] | undefined>,
  overrides: Record<string, string | undefined>
): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value === undefined) {
      continue;
    }
    if (Array.isArray(value)) {
      for (const v of value) {
        params.append(key, v);
      }
    } else {
      params.append(key, value);
    }
  }
  for (const [key, value] of Object.entries(overrides)) {
    params.delete(key);
    if (value !== undefined) {
      params.set(key, value);
    }
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
};

// ── Pagination ───────────────────────────────────────────────────────────────

type PaginationBarProps = {
  pagination: HuiPaginationProps;
  /** Present only in navigation mode — switches every control to a real <a href> link. */
  hrefForPage?: (offset: number, pageSize: number) => string;
  visibleCount: number;
  /** Only called in callback mode (no hrefForPage) — ignored in nav mode. */
  onPageChange: (offset: number, pageSize: number) => void;
  langLabel?: HuiTableLabel;
};

/**
 * Icon-only nav link used for prev/next and fast-forward/fast-backward alike, for a consistent
 * compact toolbar look. Pass `href` for real-link (nav-mode) navigation, or `onClick` for the
 * original callback-driven behavior — never both.
 */
const NavLink: React.FC<{
  disabled: boolean;
  href?: string;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}> = ({ disabled, href, icon, label, onClick }) => (
  <HuiTooltip text={label}>
    <PaginationLink
      aria-disabled={disabled}
      aria-label={label}
      className={cn(disabled && 'pointer-events-none opacity-50')}
      href={href ?? '#'}
      onClick={
        onClick &&
        ((e) => {
          e.preventDefault();
          if (!disabled) {
            onClick();
          }
        })
      }
      size="icon"
      tabIndex={disabled ? -1 : undefined}
    >
      {icon}
    </PaginationLink>
  </HuiTooltip>
);

const PaginationBar: React.FC<PaginationBarProps> = ({ pagination, hrefForPage, visibleCount, onPageChange, langLabel }) => {
  const { offset, pageSize, fastForwardPage = 5, pageSizeOption, totalRecord } = pagination;
  const isNav = !!hrefForPage;
  const paginationBarLabel = langLabel?.paginationBar;

  const from = totalRecord === 0 ? 0 : offset + 1;
  const to = totalRecord === 0 ? 0 : offset + visibleCount;
  const hasPrev = offset > 0;
  const hasNext = offset + pageSize < totalRecord;

  const pageRange =
    totalRecord === 0
      ? langLabel?.noData || 'No data'
      : langLabel?.pageRange
        ? template(langLabel.pageRange, { from, to, total: totalRecord })
        : `${from} to ${to} of ${totalRecord}`;
  const pageSizeLabel = langLabel?.pageSize ?? 'Rows :';

  const nextLabel = paginationBarLabel?.next ?? 'Next page';
  const nextNLabel = paginationBarLabel?.nextN
    ? template(paginationBarLabel.nextN, { n: fastForwardPage })
    : `Next ${fastForwardPage} pages`;
  const prevLabel = paginationBarLabel?.previous ?? 'Previous page';
  const prevNLabel = paginationBarLabel?.previousN
    ? template(paginationBarLabel.previousN, { n: fastForwardPage })
    : `Previous ${fastForwardPage} pages`;

  const lastPageOffset = Math.max(0, Math.ceil(totalRecord / pageSize) - 1) * pageSize;
  const skipBackOffset = Math.max(0, offset - fastForwardPage * pageSize);
  const skipForwardOffset = Math.min(lastPageOffset, offset + fastForwardPage * pageSize);
  const prevOffset = Math.max(0, offset - pageSize);
  const nextOffset = offset + pageSize;

  // Page-size changes always return to page 1 — the current offset rarely lands on a valid page
  // under a different page size (e.g. offset=90/pageSize=10 is page 10, but page 2 of 50).
  const hrefForSize = (size: number) => hrefForPage?.(0, size);
  const hrefForOffset = (nextOffset: number) => hrefForPage?.(nextOffset, pageSize);

  return (
    <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:justify-end sm:gap-2">
      {/* Page size — icon-style toggle buttons, on the left of the navigation controls. */}
      <div className="flex items-center justify-center gap-2 sm:justify-start">
        <span className="text-sm whitespace-nowrap">{pageSizeLabel}</span>
        <div className="flex items-center gap-1 rounded-lg border-input p-0.5">
          {pageSizeOption.map((size) =>
            isNav ? (
              <a
                key={size}
                aria-label={String(size)}
                aria-pressed={size === pageSize}
                className={cn(toggleVariants({ size: 'sm' }), 'text-xs')}
                href={hrefForSize(size)}
              >
                {size}
              </a>
            ) : (
              <Toggle
                key={size}
                aria-label={String(size)}
                className="text-xs"
                onPressedChange={(pressed) => pressed && onPageChange(0, size)}
                pressed={size === pageSize}
                size="sm"
              >
                {size}
              </Toggle>
            )
          )}
        </div>
      </div>
      <Separator className="hidden sm:block" orientation="vertical" />
      {/* Navigation */}
      <div className="flex items-center justify-center gap-2 sm:justify-start">
        <Pagination className="mx-0 w-auto justify-start">
          <PaginationContent>
            <PaginationItem>
              <NavLink
                disabled={!hasPrev}
                href={hrefForOffset(skipBackOffset)}
                icon={<ChevronsLeft className="h-4 w-4" />}
                label={prevNLabel}
                onClick={isNav ? undefined : () => onPageChange(skipBackOffset, pageSize)}
              />
            </PaginationItem>
            <PaginationItem>
              <NavLink
                disabled={!hasPrev}
                href={hrefForOffset(prevOffset)}
                icon={<ChevronLeft className="h-4 w-4" />}
                label={prevLabel}
                onClick={isNav ? undefined : () => onPageChange(prevOffset, pageSize)}
              />
            </PaginationItem>
            <PaginationItem>
              <span className="min-w-[90px] px-2 text-center text-sm tabular-nums">{pageRange}</span>
            </PaginationItem>
            <PaginationItem>
              <NavLink
                disabled={!hasNext}
                href={hrefForOffset(nextOffset)}
                icon={<ChevronRight className="h-4 w-4" />}
                label={nextLabel}
                onClick={isNav ? undefined : () => onPageChange(nextOffset, pageSize)}
              />
            </PaginationItem>
            <PaginationItem>
              <NavLink
                disabled={!hasNext}
                href={hrefForOffset(skipForwardOffset)}
                icon={<ChevronsRight className="h-4 w-4" />}
                label={nextNLabel}
                onClick={isNav ? undefined : () => onPageChange(skipForwardOffset, pageSize)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
};

// ── Table ────────────────────────────────────────────────────────────────────

type HuiTableCommonProps = {
  /** Pagination state. Required whenever `onPageOrSort` is a plain callback function (callback
   * mode) — ignored when `onPageOrSort` is a HuiPaginationNavProps object instead (navigation
   * mode), since that object already carries its own offset/pageSize/totalRecord/pageSizeOption. */
  pagination?: HuiPaginationProps;
  /**
   * Either a callback fired when the user changes page or clicks a sortable column header
   * (callback mode — matches the original HuiTable; without this, callback-mode sort state is
   * local-only and a warning is logged), or a HuiPaginationNavProps object (navigation mode):
   * providing one switches every pagination control, including page-size, and every `sortable`
   * column's header, to real `<a href>` links built from that object's basePath/searchParams —
   * see HuiPaginationNavProps' own doc comment.
   */
  onPageOrSort?:
    | ((page?: { offset: number; pageSize: number }, sort?: { field: string; direction: SortDirection }) => void)
    | HuiPaginationNavProps;
  /**
   * Minimum width of the scrollable table area. The table always expands to fill the parent
   * container; a horizontal scrollbar appears when the parent is narrower than this value.
   * Both `width` and `minWidth` are treated as the minimum — the table always fills available space.
   */
  width?: WidthProps;
  /**
   * Fixed row height, applied to both data rows and filler rows (the blank rows padding a
   * short page up to `pagination.pageSize`). Without this, row height is left to each row's
   * own content, so a filler row can render shorter than a row whose columns render
   * badges/buttons/etc — set this whenever that mismatch matters, picking whichever size
   * comfortably fits the tallest cell content in your columns.
   */
  rowHeight?: 'small' | 'medium' | 'large' | undefined;
  /** Label overrides for pagination text. */
  langLabel?: HuiTableLabel;
  /** Diagnostics hook for HuiTable's uncontrolled-mode warnings (see hui-table.tsx) — not read by
   * HuiTableCore/HuiTableD/HuiTableM here, just part of the shared prop type so it can pass
   * through unchanged when HuiTable delegates to them. Kept as a plain prop (not useLogger())
   * so this file never depends on HandyShadcnUiContext — the config-carrier exports here
   * (HuiColumn/HuiTableRow/HuiTableColumn) would otherwise drag in that context's module-level
   * React.createContext() call too, since bundler/ESM module loading is per-file, not per-export. */
  logMessage?: (message: string, level: LoggingLevel) => void;
};

/** Data-driven mode — the original HuiTable design. HuiColumn children declare field/header/
 * builder|formatter; HuiTable calls that builder/formatter once per row of `data`. */
type HuiTableDataProps<T extends Record<string, unknown>> = HuiTableCommonProps & {
  data: T[];
  columns?: never;
  children: HuiColumnChild<T> | HuiColumnChild<T>[];
};

/** Static mode — for a genuine Server Component: no `data` array, no builder/formatter
 * functions anywhere. `columns` (plain data) declares headers/layout/sortable once; `children`
 * are HuiTableRow elements, each holding that row's already-rendered HuiTableColumn cells. */
type HuiTableStaticProps = HuiTableCommonProps & {
  data?: never;
  columns: HuiTableColumnDef[];
  children: HuiTableRowChild | HuiTableRowChild[];
};

/** Props for HuiTable — data mode (HuiColumn children driven by `data`) or static mode
 * (HuiTableRow/HuiTableColumn children, no `data`) — see each variant's own doc comment. */
type HuiTableProps<T extends Record<string, unknown> = Record<string, unknown>> =
  | HuiTableDataProps<T>
  | HuiTableStaticProps;

type ResolvedSort = { field: string; direction: SortDirection } | undefined;

const NOOP_HEADER_CLICK = () => {};

/** No hooks anywhere in this file — not even conditionally or in an unreachable branch — so
 * HuiTableCore/HuiColumn/HuiTableRow/HuiTableColumn are all genuinely safe to import (and, for
 * nav-mode callers, render) from a Server Component. The pagination bar's own mobile/desktop
 * layout (stacked vs. single row, divider or not) is handled entirely by the `sm:` responsive
 * classes inside PaginationBar — no isMobile prop, no useIsMobile() — so there's nothing here
 * that needs a client-side viewport check at all. The sorted column is always controlled:
 * `resolvedSort`/`onHeaderClick` are the caller's responsibility, not internal state. Nav mode
 * doesn't need either — it derives which column is sorted from that column's own `sorted` prop
 * (already server-computed from the URL) and renders sortable headers as plain <a href> links,
 * never a click handler — so both default to a no-op/undefined below. For callback-mode
 * interactive sorting with automatic state tracking, use HuiTable (hui-table.tsx) instead, which
 * is the one place in this component family that still calls useState. */
const HuiTableCore = <T extends Record<string, unknown>>(
  props: HuiTableProps<T> & {
    resolvedSort?: ResolvedSort;
    onHeaderClick?: (field: string) => void;
  }
) => {
  const {
    pagination,
    onPageOrSort,
    width,
    rowHeight,
    langLabel,
    resolvedSort,
    onHeaderClick = NOOP_HEADER_CLICK,
  } = props;

  const isStaticMode = 'columns' in props && props.columns !== undefined;
  const columnDefs: ColumnPropsBase[] = isStaticMode
    ? (props as HuiTableStaticProps).columns
    : getColumnDefs<T>((props as HuiTableDataProps<T>).children);
  const rowDefs = isStaticMode ? getRowDefs((props as HuiTableStaticProps).children) : null;
  const rowCount = isStaticMode ? rowDefs!.length : (props as HuiTableDataProps<T>).data.length;

  // onPageOrSort is either a callback (callback mode) or a HuiPaginationNavProps object
  // (navigation mode) — see its own doc comment on HuiTableCommonProps. In nav mode, that
  // object's own offset/pageSize/totalRecord/pageSizeOption is the pagination state to render;
  // the plain `pagination` prop is only meaningful in callback mode. hrefForPage/hrefForSort are
  // derived locally from the nav object's basePath/searchParams — real functions, but built and
  // called entirely client-side (HuiTableCore itself), never crossing any boundary.
  const navPagination = isPaginationNav(onPageOrSort) ? onPageOrSort : undefined;
  const onPageOrSortCallback = typeof onPageOrSort === 'function' ? onPageOrSort : undefined;
  const effectivePagination = navPagination ?? pagination;

  const paramNames = { ...DEFAULT_PARAM_NAMES, ...navPagination?.paramNames };
  const hrefForPage = navPagination
    ? (offset: number, pageSize: number) =>
        buildNavHref(navPagination.basePath, navPagination.searchParams, {
          [paramNames.offset]: String(offset),
          [paramNames.pageSize]: String(pageSize),
        })
    : undefined;
  const hrefForSort = navPagination
    ? (field: string, direction: SortDirection) =>
        buildNavHref(navPagination.basePath, navPagination.searchParams, {
          [paramNames.sortBy]: field,
          [paramNames.sortDirection]: direction,
          [paramNames.offset]: '0',
        })
    : undefined;
  const isNavSort = !!hrefForSort;

  const paginationBar = effectivePagination && (
    <PaginationBar
      hrefForPage={hrefForPage}
      langLabel={langLabel}
      onPageChange={(offset, pageSize) => {
        onPageOrSortCallback?.({ offset, pageSize }, resolvedSort);
      }}
      pagination={effectivePagination}
      visibleCount={rowCount}
    />
  );

  const fillerRowsCount = effectivePagination ? Math.max(0, effectivePagination.pageSize - rowCount) : 0;
  const rowHeightClassName = rowHeight ? ROW_HEIGHT_CLASS[rowHeight] : undefined;

  return (
    <div className="w-full">
      {effectivePagination?.position === 'top' && paginationBar}
      <Table
        style={{
          minWidth: width?.minWidth ?? width?.width,
          tableLayout: 'fixed',
          width: '100%',
        }}
      >
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columnDefs.map((col, idx) => {
              // Nav-mode sort reads which column is active from that column's own `sorted`
              // prop; callback mode compares against the caller-resolved `resolvedSort`.
              const colDirection = isNavSort ? col.sorted : resolvedSort?.field === col.field ? resolvedSort.direction : undefined;
              const isColSorted = !!col.sortable && colDirection !== undefined;
              const headerText = (
                <span className={cn(col.headerEllipsis && 'block overflow-hidden text-ellipsis whitespace-nowrap')}>
                  {col.header}
                </span>
              );
              const sortIcon = isColSorted ? (
                colDirection === 'asc' ? (
                  <ArrowUp className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ArrowDown className="h-3.5 w-3.5 shrink-0" />
                )
              ) : (
                <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              );

              return (
                <TableHead
                  key={`${col.field}_${idx}`}
                  aria-sort={isColSorted ? (colDirection === 'asc' ? 'ascending' : 'descending') : undefined}
                  style={{ ...getCellStyle(col), ...col.headerStyle, textAlign: col.align }}
                >
                  {col.sortable ? (
                    isNavSort ? (
                      <a
                        className="inline-flex cursor-pointer items-center gap-1 font-semibold"
                        href={hrefForSort!(col.field, isColSorted && colDirection === 'asc' ? 'desc' : 'asc')}
                      >
                        {headerText}
                        {sortIcon}
                      </a>
                    ) : (
                      <button
                        aria-label={`Sort by ${col.header}`}
                        className="inline-flex cursor-pointer items-center gap-1 font-semibold"
                        onClick={() => onHeaderClick(col.field)}
                        type="button"
                      >
                        {headerText}
                        {sortIcon}
                      </button>
                    )
                  ) : (
                    <span className={cn('font-semibold', col.headerEllipsis && 'block overflow-hidden text-ellipsis whitespace-nowrap')}>
                      {col.header}
                    </span>
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isStaticMode
            ? rowDefs!.map((cells, rowIdx) => (
                <TableRow key={rowIdx} className={rowHeightClassName}>
                  {columnDefs.map((col, idx) => (
                    <TableCell key={`${col.field}_${idx}`} style={{ ...getCellStyle(col), textAlign: col.align }}>
                      {cells.find((cell) => cell.field === col.field)?.children ?? null}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : (props as HuiTableDataProps<T>).data.map((row, rowIdx) => (
                <TableRow key={rowIdx} className={rowHeightClassName}>
                  {(columnDefs as HuiColumnProps<T>[]).map((col, idx) => (
                    <TableCell key={`${col.field}_${idx}`} style={{ ...getCellStyle(col), textAlign: col.align }}>
                      {renderCellContent(col, row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          {/* Same `rowHeightClassName` as data rows above — when the consumer sets `rowHeight`,
              filler rows match it instead of collapsing to their own (much shorter) height. */}
          {Array.from({ length: fillerRowsCount }).map((_, i) => (
            <TableRow key={`filler-${i}`} className={rowHeightClassName}>
              {columnDefs.map((col, idx) => (
                <TableCell key={`${col.field}_${idx}`} style={getCellStyle(col)}>
                  {' '}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {(effectivePagination?.position === 'bottom' || !effectivePagination?.position) && paginationBar}
    </div>
  );
};

type HuiTableCoreProps<T extends Record<string, unknown>> = HuiTableProps<T> & {
  resolvedSort?: ResolvedSort;
  onHeaderClick?: (field: string) => void;
};

export { HuiTableCore, HuiColumn, HuiTableRow, HuiTableColumn };
export type {
  HuiTableProps,
  HuiTableCoreProps,
  ResolvedSort,
  SortDirection,
  HuiColumnProps,
  HuiTableColumnDef,
  HuiTableRowProps,
  HuiTableColumnProps,
  HuiPaginationProps,
  HuiPaginationNavProps,
  HuiTableNavParamNames,
  HuiTableLabel,
};
