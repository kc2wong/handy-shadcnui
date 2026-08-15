import * as React from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/shadcn/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

/** Accepted tab identifier type. */
type HuiTabValue = string | number;

/** Config for a single tab. value defaults to name when omitted. */
type HuiTabProps<T extends HuiTabValue = HuiTabValue> = {
  name: string;
  value?: T;
  icon?: React.ReactNode;
  disabled?: boolean;
  children?: React.ReactNode;
};

const TAB_MARKER = Symbol.for('HuiTab');

/** Config-carrier for a single tab. Must be a direct child of HuiTabList. Renders nothing itself. */
const HuiTab = Object.assign(<T extends HuiTabValue>(_props: HuiTabProps<T>) => null, {
  _marker: TAB_MARKER,
});

/** Data passed to onTabSelect, narrowed to T. */
type HuiSelectTabData<T extends HuiTabValue> = { value: T };

/** Props for HuiTabList. selectedValue and onTabSelect are typed to T. */
type HuiTabListProps<T extends HuiTabValue = HuiTabValue> = {
  selectedValue?: T;
  onTabSelect?: (data: HuiSelectTabData<T>) => void;
  /** Renders tabs down the side with content to the right. Forced to false on mobile. */
  vertical?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/**
 * Tab list with an inline content panel and an underline active-tab marker. Forces horizontal
 * layout on mobile regardless of the vertical prop, and scrolls the tab list horizontally there
 * instead of wrapping.
 */
const HuiTabList = <T extends HuiTabValue>(props: HuiTabListProps<T>) => {
  const { children, vertical, selectedValue, onTabSelect, className, style } = props;
  const isMobile = useIsMobile();

  const isVertical = !isMobile && vertical;

  const tabs = React.Children.toArray(children)
    .filter(
      (child): child is React.ReactElement<HuiTabProps<T>> =>
        React.isValidElement(child) &&
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (child.type as any)?._marker === TAB_MARKER
    )
    .map((child) => ({
      props: child.props,
      value: (child.props.value ?? child.props.name) as T,
    }));

  const tabList = (
    <TabsList variant="line">
      {tabs.map((tab) => (
        <TabsTrigger key={String(tab.value)} disabled={tab.props.disabled} value={tab.value}>
          {tab.props.icon && <span data-icon="inline-start">{tab.props.icon}</span>}
          {tab.props.name}
        </TabsTrigger>
      ))}
    </TabsList>
  );

  return (
    <Tabs
      className={cn('w-full', className)}
      onValueChange={(value) => onTabSelect?.({ value: value as T })}
      orientation={isVertical ? 'vertical' : 'horizontal'}
      style={style}
      value={selectedValue}
    >
      {isMobile ? (
        <div className="w-full [scrollbar-width:none] overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {tabList}
        </div>
      ) : (
        tabList
      )}
      {tabs.map((tab) => (
        <TabsContent key={String(tab.value)} className="mt-2 flex flex-col gap-6" value={tab.value}>
          {tab.props.children}
        </TabsContent>
      ))}
    </Tabs>
  );
};

export { HuiTab, HuiTabList };
export type { HuiTabProps, HuiTabListProps };
