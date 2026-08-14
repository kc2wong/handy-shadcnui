import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { ChevronDown } from 'lucide-react';
import * as React from 'react';

import {
  Accordion as ShadcnAccordion,
  AccordionItem as ShadcnAccordionItem,
} from '@/components/shadcn/ui/accordion';
import { cn } from '@/lib/utils';

type HuiAccordionContextValue = {
  expandIcon?: React.ReactNode;
  expandIconPosition: 'start' | 'end';
  withDivider: boolean;
};

const HuiAccordionContext = React.createContext<HuiAccordionContextValue>({
  expandIconPosition: 'start',
  withDivider: true,
});

type HuiAccordionCommonProps = {
  /** Overrides the default expand/collapse icon for every item. */
  expandIcon?: React.ReactNode;
  /** Which side of the header the expand icon is rendered on. Defaults to 'start'. */
  expandIconPosition?: 'start' | 'end';
  /** Renders a horizontal divider between panels. Defaults to true. */
  withDivider?: boolean;
  /** Custom CSS class for the accordion root. */
  className?: string;
  /** Custom CSS styles for the accordion root. */
  style?: React.CSSProperties;
  /** One or more HuiAccordionItem. */
  children: React.ReactNode;
};

type HuiAccordionProps = HuiAccordionCommonProps &
  (
    | {
        /** Allow more than one panel to be expanded at once. Defaults to false. */
        multiple?: false;
        /** When true, the open panel can be collapsed to leave none open. Defaults to false. */
        collapsible?: boolean;
        /** Controlled expanded value. */
        value: string;
        /** Fires with the new expanded value. */
        onChange: (value: string) => void;
      }
    | {
        /** Allow more than one panel to be expanded at once. */
        multiple: true;
        /** Not applicable when multiple is true — each panel already toggles independently. */
        collapsible?: never;
        /** Controlled expanded values. */
        value: string[];
        /** Fires with the new expanded values. */
        onChange: (value: string[]) => void;
      }
  );

/** Groups collapsible HuiAccordionItem panels, controlling which are expanded. */
const HuiAccordion: React.FC<HuiAccordionProps> = ({
  multiple = false,
  collapsible = false,
  value,
  onChange,
  expandIcon,
  expandIconPosition = 'start',
  withDivider = true,
  className,
  style,
  children,
}) => {
  const openValues = multiple ? (value as string[]) : value ? [value as string] : [];

  const handleValueChange = (next: string[]) => {
    if (!multiple && !collapsible && next.length === 0) {
      return;
    }
    // The multiple/value/onChange fields are correlated by the discriminated union, but that
    // relationship isn't visible once destructured — the runtime branch above guarantees the
    // types line up, so a cast is needed to call onChange with the branch-appropriate value.
    (onChange as (value: string | string[]) => void)(multiple ? next : (next[0] ?? ''));
  };

  return (
    <HuiAccordionContext.Provider value={{ expandIcon, expandIconPosition, withDivider }}>
      <ShadcnAccordion
        className={className}
        multiple={multiple}
        onValueChange={handleValueChange}
        style={style}
        value={openValues}
      >
        {children}
      </ShadcnAccordion>
    </HuiAccordionContext.Provider>
  );
};

interface HuiAccordionItemProps {
  /** Unique identifier for this panel, used to track expanded state. */
  value: string;
  /** Clickable header content. */
  header: React.ReactNode;
  /** Disables toggling this item. Defaults to false. */
  disabled?: boolean;
  /** Per-item icon override. Falls back to the parent HuiAccordion's expandIcon. */
  expandIcon?: React.ReactNode;
  /** Panel content, rendered when expanded. */
  children: React.ReactNode;
}

/** A single collapsible panel. Use inside a <HuiAccordion>. */
const HuiAccordionItem: React.FC<HuiAccordionItemProps> = ({
  value,
  header,
  disabled,
  expandIcon,
  children,
}) => {
  const context = React.useContext(HuiAccordionContext);
  const icon = expandIcon ?? context.expandIcon ?? (
    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-aria-expanded:rotate-180" />
  );

  return (
    <ShadcnAccordionItem
      className={cn(!context.withDivider && 'border-b-0')}
      disabled={disabled}
      value={value}
    >
      <AccordionPrimitive.Header className="flex">
        <AccordionPrimitive.Trigger className="group flex flex-1 items-center gap-2 rounded-lg py-2.5 text-left text-sm font-medium outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-50">
          {context.expandIconPosition === 'start' && icon}
          <span className="flex-1">{header}</span>
          {context.expandIconPosition === 'end' && icon}
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Panel className="overflow-hidden text-sm data-open:animate-accordion-down data-closed:animate-accordion-up">
        <div className="h-(--accordion-panel-height) pb-2.5 data-ending-style:h-0 data-starting-style:h-0">
          {children}
        </div>
      </AccordionPrimitive.Panel>
    </ShadcnAccordionItem>
  );
};

export { HuiAccordion, HuiAccordionItem };
export type { HuiAccordionProps, HuiAccordionItemProps };
