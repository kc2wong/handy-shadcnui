import * as React from 'react';
import { useState } from 'react';

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/shadcn/ui/breadcrumb';
import { useBreadcrumb } from '@/hooks/use-breadcrumb';
import { cn } from '@/lib/utils';

/**
 * A breadcrumb entry accepted by `items`. Broader than useBreadcrumb()'s own BreadcrumbItem
 * (`label: () => string`, `action?: () => void`) — every BreadcrumbItem value is still a valid
 * HuiBreadcrumbItem, but `label` may also be a plain string and `href` renders a real link
 * instead of a client-only `action` callback, so a Server Component can construct one directly
 * (a plain string is legal to pass across the Server->Client boundary; a function isn't).
 * Provide at most one of `href`/`action`; neither renders a plain, non-interactive label (e.g.
 * the trailing "current page" item).
 */
type HuiBreadcrumbItem = {
  tag?: string;
  label: string | (() => string);
  href?: string;
  action?: () => void;
};

const renderCrumb = (
  item: HuiBreadcrumbItem,
  isLast: boolean,
  canCollapse: boolean,
  toggleCollapsed: () => void
) => {
  const label = typeof item.label === 'function' ? item.label() : item.label;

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

  if (item.href) {
    return (
      <BreadcrumbLink className="whitespace-nowrap" href={item.href}>
        {label}
      </BreadcrumbLink>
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

/** Whether/how this instance can collapse to first > … > last once it has 3+ items. Collapse
 * state lives locally in HuiBreadcrumb itself (not shared/global), so `isCollapsed` here is only
 * the *initial* value — there's no controlled mode, since nothing external needs to react to
 * toggling. Disallowed (typed `never`) when `collapsable` is false, since there's nothing to
 * initialize. */
type HuiBreadcrumbCollapseProps =
  | {
      /** Whether the trail is allowed to collapse at all once it has 3+ items. Defaults to true. */
      collapsable?: true;
      /** Initial collapsed state when `collapsable` is true. Defaults to false (starts expanded). */
      isCollapsed?: boolean;
    }
  | {
      collapsable: false;
      isCollapsed?: never;
    };

type HuiBreadcrumbProps = {
  /** Explicit trail to render, bypassing useBreadcrumb()'s own context-managed trail — for a
   * caller that already has its own items (e.g. computed once from the current route, or
   * server-side) and would rather not drive them through start()/append() calls. Falls back to
   * useBreadcrumb()'s items when omitted — and in that case *only*, since calling useBreadcrumb()
   * requires a BreadcrumbProvider ancestor, which a caller providing its own `items` may not
   * have. */
  items?: HuiBreadcrumbItem[];
} & HuiBreadcrumbCollapseProps;

/** The actual breadcrumb markup — takes the collapse state as plain resolved values rather than
 * computing them itself, so it stays agnostic to whether a caller above it holds that state in
 * useState (collapsable) or a fixed constant (not collapsable). */
const HuiBreadcrumbTrail = ({
  items,
  canCollapse,
  isCollapsed,
  toggleCollapsed,
}: {
  items: HuiBreadcrumbItem[];
  canCollapse: boolean;
  isCollapsed: boolean;
  toggleCollapsed: () => void;
}) => {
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

/** Owns the local collapse state — only mounted when `collapsable` is true, so the useState call
 * it makes never happens for a trail that isn't allowed to collapse in the first place. */
const HuiBreadcrumbCollapsible = ({
  items,
  isCollapsed: initialCollapsed,
}: {
  items: HuiBreadcrumbItem[];
  isCollapsed?: boolean;
}) => {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed ?? false);
  const toggleCollapsed = () => setIsCollapsed((prev) => !prev);

  return (
    <HuiBreadcrumbTrail
      canCollapse={items.length >= 3}
      isCollapsed={isCollapsed}
      items={items}
      toggleCollapsed={toggleCollapsed}
    />
  );
};

/** No state at all — the trail never collapses, so there's nothing to track. */
const HuiBreadcrumbFixed = ({ items }: { items: HuiBreadcrumbItem[] }) => (
  <HuiBreadcrumbTrail canCollapse={false} isCollapsed={false} items={items} toggleCollapsed={() => {}} />
);

/**
 * Renders a resolved `items` trail — shared regardless of whether `items` came from the `items`
 * prop or useBreadcrumb()'s own trail. Delegates to HuiBreadcrumbCollapsible or HuiBreadcrumbFixed
 * depending on `collapsable`, rather than always creating collapse state itself.
 */
const HuiBreadcrumbView = ({
  items,
  collapsable = true,
  isCollapsed,
}: { items: HuiBreadcrumbItem[] } & HuiBreadcrumbCollapseProps) => {
  if (!collapsable) {
    return <HuiBreadcrumbFixed items={items} />;
  }
  return <HuiBreadcrumbCollapsible isCollapsed={isCollapsed} items={items} />;
};

/** Only mounted when the caller didn't pass `items` — so useBreadcrumb() (and thus the
 * BreadcrumbProvider it requires) is never invoked when it did. Rules-of-Hooks-safe: this is a
 * plain, unconditional hook call within its own component; HuiBreadcrumb below picks which of
 * the two branches to render, rather than conditionally calling the hook itself. */
const HuiBreadcrumbFromContext = (collapseProps: HuiBreadcrumbCollapseProps) => {
  const { items } = useBreadcrumb();
  return <HuiBreadcrumbView items={items} {...collapseProps} />;
};

/**
 * Renders the given `items`, or useBreadcrumb()'s own trail when `items` is omitted. The last
 * item is shown as the current page (larger, non-clickable navigation-wise); earlier items
 * without an action are shown as non-interactive labels.
 */
const HuiBreadcrumb: React.FC<HuiBreadcrumbProps> = ({ items, ...collapseProps }) => {
  if (items) {
    return <HuiBreadcrumbView items={items} {...collapseProps} />;
  }
  return <HuiBreadcrumbFromContext {...collapseProps} />;
};

export { HuiBreadcrumb };
export type { HuiBreadcrumbItem, HuiBreadcrumbProps };
