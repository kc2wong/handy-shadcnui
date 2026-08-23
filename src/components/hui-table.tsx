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
import { useLogger } from '@/hooks/use-logger';
import { useIsMobile } from '@/hooks/use-mobile';
import { template } from '@/lib/string-util';
import { cn } from '@/lib/utils';

import { HuiInputDropdown } from './hui-input-dropdown';
import { HuiTooltip } from './hui-tooltip';

// ── Types ────────────────────────────────────────────────────────────────────

type SortDirection = 'asc' | 'desc';

type WidthProps = Pick<React.CSSProperties, 'width' | 'minWidth' | 'maxWidth'>;

type ColumnPropsBase = {
  /** Dot-notation path into the row object, e.g. `"country.name"`. */
  field: string;
  header: string;
  style?: React.CSSProperties;
  /** Styles applied specifically to the header cell. */
  headerStyle?: React.CSSProperties;
  /** When true, long header text is truncated with ellipsis. Defaults to false. */
  headerEllipsis?: boolean;
  sortable?: boolean;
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

/** Label overrides for HuiTable pagination text. All fields are optional; built-in English defaults are used for any omitted field. */
type HuiTableLabel = {
  /** Label before the page-size dropdown. Default: 'Rows :' */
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
type PaginationProps = {
  offset: number;
  pageSize: number;
  /** Pages to jump when the fast-forward (<</>>) buttons are clicked. Defaults to 5. */
  fastForwardPage?: number;
  totalRecord: number;
  pageSizeOption: number[];
  /** Position of the pagination bar. Defaults to 'bottom'. */
  position?: 'top' | 'bottom';
};

// ── Column ───────────────────────────────────────────────────────────────────
// Pure config carrier — renders nothing itself.

// Symbol.for uses the global registry so the same symbol survives HMR module re-evaluation,
// avoiding the stale-reference problem with child.type === HuiColumn identity checks.
const COLUMN_MARKER = Symbol.for('HuiColumn');

/** Config-carrier component that declares a table column. Must be a direct child of HuiTable. Renders nothing. */
const HuiColumn: React.FC<HuiColumnProps> = Object.assign(() => null, {
  _marker: COLUMN_MARKER,
});

// ── Helpers ──────────────────────────────────────────────────────────────────

// Literal class names (not built from a template string) so Tailwind's static scanner —
// which only recognizes complete class-name tokens in source text — can see and generate them.
const ROW_HEIGHT_CLASS = {
  small: 'h-8',
  medium: 'h-12',
  large: 'h-16',
} as const satisfies Record<NonNullable<HuiTableProps<never>['rowHeight']>, string>;

const getField = (obj: Record<string, unknown>, path: string): unknown => {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc !== null && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
};

const getColumnDefs = <T,>(children: React.ReactNode): HuiColumnProps<T>[] => {
  return React.Children.toArray(children)
    .filter(
      (child): child is React.ReactElement<HuiColumnProps<T>> =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        React.isValidElement(child) && (child.type as any)?._marker === COLUMN_MARKER
    )
    .map((child) => child.props as HuiColumnProps<T>);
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
const getCellStyle = <T,>(col: HuiColumnProps<T>): React.CSSProperties => {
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

// ── Pagination ───────────────────────────────────────────────────────────────

type PaginationBarProps = PaginationProps & {
  visibleCount: number;
  onPageChange: (offset: number, pageSize: number) => void;
  langLabel?: HuiTableLabel;
};

/** Icon-only nav link used for prev/next and fast-forward/fast-backward alike, for a consistent compact toolbar look. */
const NavLink: React.FC<{
  disabled: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ disabled, icon, label, onClick }) => (
  <HuiTooltip text={label}>
    <PaginationLink
      aria-disabled={disabled}
      aria-label={label}
      className={cn(disabled && 'pointer-events-none opacity-50')}
      href="#"
      onClick={(e) => {
        e.preventDefault();
        if (!disabled) {
          onClick();
        }
      }}
      size="icon"
      tabIndex={disabled ? -1 : undefined}
    >
      {icon}
    </PaginationLink>
  </HuiTooltip>
);

const PaginationBar: React.FC<PaginationBarProps> = ({
  offset,
  pageSize,
  fastForwardPage = 5,
  pageSizeOption,
  totalRecord,
  visibleCount,
  onPageChange,
  langLabel,
}) => {
  const isMobile = useIsMobile();
  const paginationBarLabel = langLabel?.paginationBar;

  const from = totalRecord === 0 ? 0 : offset + 1;
  const to = totalRecord === 0 ? 0 : offset + visibleCount;
  const hasPrev = offset > 0;
  const hasNext = offset + pageSize < totalRecord;
  const selectedOption = String(pageSize);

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

  const pageSizeOptions = pageSizeOption.map((ps) => String(ps));

  return (
    <div
      className={cn('flex items-center justify-end gap-2', isMobile && 'flex-col items-end gap-1')}
    >
      {/* Row 1 — navigation */}
      <div className={cn('flex items-center gap-2', isMobile && 'justify-center')}>
        <Pagination className="mx-0 w-auto justify-start">
          <PaginationContent>
            <PaginationItem>
              <NavLink
                disabled={!hasPrev}
                icon={<ChevronsLeft className="h-4 w-4" />}
                label={prevNLabel}
                onClick={() =>
                  onPageChange(Math.max(0, offset - fastForwardPage * pageSize), pageSize)
                }
              />
            </PaginationItem>
            <PaginationItem>
              <NavLink
                disabled={!hasPrev}
                icon={<ChevronLeft className="h-4 w-4" />}
                label={prevLabel}
                onClick={() => onPageChange(Math.max(0, offset - pageSize), pageSize)}
              />
            </PaginationItem>
            <PaginationItem>
              <span className="min-w-[90px] px-2 text-center text-sm tabular-nums">
                {pageRange}
              </span>
            </PaginationItem>
            <PaginationItem>
              <NavLink
                disabled={!hasNext}
                icon={<ChevronRight className="h-4 w-4" />}
                label={nextLabel}
                onClick={() => onPageChange(offset + pageSize, pageSize)}
              />
            </PaginationItem>
            <PaginationItem>
              <NavLink
                disabled={!hasNext}
                icon={<ChevronsRight className="h-4 w-4" />}
                label={nextNLabel}
                onClick={() => onPageChange(offset + fastForwardPage * pageSize, pageSize)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        {!isMobile && <Separator orientation="vertical" />}
      </div>
      {/* Row 2 — page size */}
      <div className={cn('flex items-center gap-2', isMobile && 'justify-center')}>
        <span className="text-sm whitespace-nowrap">{pageSizeLabel}</span>
        <HuiInputDropdown
          className="w-20 text-sm"
          clearable={false}
          label={null}
          noMessage
          onChange={(val) => {
            if (val && !Array.isArray(val)) {
              onPageChange(offset, Number(val));
            }
          }}
          options={pageSizeOptions.map((psStr) => ({ text: psStr, value: psStr }))}
          placeholder={pageSizeLabel}
          value={selectedOption}
        />
      </div>
    </div>
  );
};

// ── Table ────────────────────────────────────────────────────────────────────

/** Props for HuiTable. Columns are declared as HuiColumn JSX children. */
type HuiTableProps<T extends Record<string, unknown>> = {
  data: T[];
  pagination?: PaginationProps;
  /** Called when the user changes page or clicks a sortable column header. Without this, sort state is local-only and a warning is logged. */
  onPageOrSort?: (
    page?: { offset: number; pageSize: number },
    sort?: { field: string; direction: SortDirection }
  ) => void;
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
  children: React.ReactNode;
};

/** Data table driven by HuiColumn children. Supports sorting and pagination. */
const HuiTable = <T extends Record<string, unknown>>({
  data,
  onPageOrSort,
  pagination,
  width,
  rowHeight,
  langLabel,
  children,
}: HuiTableProps<T>) => {
  const [sortField, setSortField] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<SortDirection>('asc');

  const logger = useLogger();
  const columns = getColumnDefs<T>(children);

  const handleHeaderClick = (field: string) => {
    if (!onPageOrSort) {
      logger.warn('Sorting is not performed because onSort handler is not provided');
    }
    if (sortField === field) {
      // same column — toggle direction
      const next: SortDirection = sortDir === 'asc' ? 'desc' : 'asc';
      setSortDir(next);
      onPageOrSort?.(pagination, { field, direction: next });
    } else {
      // new column — always start asc
      setSortField(field);
      setSortDir('asc');
      onPageOrSort?.(pagination, { field, direction: 'asc' });
    }
  };

  const paginationBar = pagination && (
    <PaginationBar
      {...pagination}
      langLabel={langLabel}
      onPageChange={(offset, pageSize) => {
        onPageOrSort?.(
          { offset, pageSize },
          sortField ? { field: sortField, direction: sortDir } : undefined
        );
      }}
      visibleCount={data.length}
    />
  );

  const fillerRowsCount = pagination ? Math.max(0, pagination.pageSize - data.length) : 0;
  const rowHeightClassName = rowHeight ? ROW_HEIGHT_CLASS[rowHeight] : undefined;

  return (
    <div className="w-full">
      {pagination?.position === 'top' && paginationBar}
      <Table
        style={{
          minWidth: width?.minWidth ?? width?.width,
          tableLayout: 'fixed',
          width: '100%',
        }}
      >
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((col, idx) => (
              <TableHead
                key={`${col.field}_${idx}`}
                aria-sort={
                  col.sortable && sortField === col.field
                    ? sortDir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                }
                style={{ ...getCellStyle(col), ...col.headerStyle, textAlign: col.align }}
              >
                {col.sortable ? (
                  <button
                    aria-label={`Sort by ${col.header}`}
                    className="inline-flex cursor-pointer items-center gap-1 font-semibold"
                    onClick={() => handleHeaderClick(col.field)}
                    type="button"
                  >
                    <span
                      className={cn(
                        col.headerEllipsis &&
                          'block overflow-hidden text-ellipsis whitespace-nowrap'
                      )}
                    >
                      {col.header}
                    </span>
                    {sortField === col.field ? (
                      sortDir === 'asc' ? (
                        <ArrowUp className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5 shrink-0" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    )}
                  </button>
                ) : (
                  <span
                    className={cn(
                      'font-semibold',
                      col.headerEllipsis && 'block overflow-hidden text-ellipsis whitespace-nowrap'
                    )}
                  >
                    {col.header}
                  </span>
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, rowIdx) => (
            <TableRow key={rowIdx} className={rowHeightClassName}>
              {columns.map((col, idx) => (
                <TableCell
                  key={`${col.field}_${idx}`}
                  style={{ ...getCellStyle(col), textAlign: col.align }}
                >
                  {renderCellContent(col, row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {/* Same `rowHeightClassName` as data rows above — when the consumer sets `rowHeight`,
              filler rows match it instead of collapsing to their own (much shorter) height. */}
          {Array.from({ length: fillerRowsCount }).map((_, i) => (
            <TableRow key={`filler-${i}`} className={rowHeightClassName}>
              {columns.map((col, idx) => (
                <TableCell key={`${col.field}_${idx}`} style={getCellStyle(col)}>
                  {' '}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {(pagination?.position === 'bottom' || !pagination?.position) && paginationBar}
    </div>
  );
};

export { HuiTable, HuiColumn };
export type { HuiTableProps, HuiColumnProps, PaginationProps, HuiTableLabel };
