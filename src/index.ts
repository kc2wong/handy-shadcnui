// ─── Provider ────────────────────────────────────────────────────────────────
export { HandyShadcnUiProvider } from './providers/handy-shadcn-ui-provider';
export type { HandyFluentUiProviderProps } from './providers/handy-shadcn-ui-provider';

// ─── Context types ────────────────────────────────────────────────────────────
export type {
  Component,
  ThemeType,
  ThemeConfig,
  LoggingLevel,
  HandyShadcnUiConfig,
  HandyShadcnUiContextType,
} from './contexts/handy-shadcn-ui-context';
export type { ConfirmationDialogProps } from './contexts/dialog-context';
export type { BreadcrumbItem } from './contexts/breadcrumb-context';
export type { SpinnerContextConfig } from './contexts/spinner-context';
export type { ToastIntent, ToastPosition, ToastContextConfig } from './contexts/toast-context';

// ─── Hooks ───────────────────────────────────────────────────────────────────
export { useBreadcrumb } from './hooks/use-breadcrumb';
export { useDialog } from './hooks/use-dialog';
export { useIsMobile } from './hooks/use-mobile';
export { useLogger } from './hooks/use-logger';
export { useSpinner } from './hooks/use-spinner';
export { useTheme } from './hooks/use-theme';
export { useTimeZone } from './hooks/use-time-zone';
export type { LocalDate } from './hooks/use-time-zone';
export { useToast } from './hooks/use-toast';

// ─── Layout components ───────────────────────────────────────────────────────
export { HuiAccordion, HuiAccordionItem } from './components/hui-accordion';
export type { HuiAccordionProps, HuiAccordionItemProps } from './components/hui-accordion';

export { HuiBreadcrumb } from './components/hui-breadcrumb';

export { HuiButtonPanel } from './components/hui-button-panel';
export type { HuiButtonPanelProps } from './components/hui-button-panel';

export { HuiCard, HuiCardHeader, HuiCardPreview, HuiCardFooter } from './components/hui-card';
export type {
  HuiCardProps,
  HuiCardHeaderProps,
  HuiCardPreviewProps,
  HuiCardFooterProps,
} from './components/hui-card';

export { HuiDivider } from './components/hui-divider';
export type { HuiDividerProps } from './components/hui-divider';

export { HuiDrawer, HuiDrawerHeader, HuiDrawerBody } from './components/hui-drawer';
export type {
  HuiDrawerProps,
  HuiDrawerHeaderProps,
  HuiDrawerBodyProps,
} from './components/hui-drawer';

export {
  HuiMenuBar,
  HuiMenuBarMenu,
  HuiMenuBarItem,
  HuiMenuBarCheckboxItem,
  HuiMenuBarRadioGroup,
  HuiMenuBarRadioItem,
  HuiMenuBarSeparator,
  HuiMenuBarLabel,
  HuiMenuBarSub,
} from './components/hui-menu-bar';
export type {
  HuiMenuBarProps,
  HuiMenuBarMenuProps,
  HuiMenuBarItemProps,
  HuiMenuBarCheckboxItemProps,
  HuiMenuBarRadioGroupProps,
  HuiMenuBarRadioItemProps,
  HuiMenuBarSeparatorProps,
  HuiMenuBarLabelProps,
  HuiMenuBarSubProps,
} from './components/hui-menu-bar';

export { HuiTab, HuiTabList } from './components/hui-tab';
export type { HuiTabProps, HuiTabListProps } from './components/hui-tab';

export { HuiTable, HuiColumn } from './components/hui-table';
export type {
  HuiTableProps,
  HuiColumnProps,
  PaginationProps,
  HuiTableLabel,
} from './components/hui-table';

export { HuiTag } from './components/hui-tag';
export type { HuiTagProps, HuiTagSize } from './components/hui-tag';

export { HuiImageCarousel } from './components/hui-image-carousel';
export type { HuiImageCarouselProps } from './components/hui-image-carousel';

export { HuiTooltip } from './components/hui-tooltip';
export type { HuiTooltipProps } from './components/hui-tooltip';

export {
  HuiText,
  HuiLabel,
  HuiTitle1,
  HuiTitle2,
  HuiSubTitle1,
  HuiSubTitle2,
  HuiBody1,
  HuiBody2,
  HuiCaption1,
  HuiCaption2,
} from './components/hui-text';
export type { HuiTextProps, HuiTextType, HuiTextVariantProps } from './components/hui-text';

// ─── Input components ─────────────────────────────────────────────────────────
export { withInputField } from './components/with-input-field';
export type { FieldLayoutProps, InputAppearance } from './components/with-input-field';

export { HuiButton, HuiIconButton } from './components/hui-button';
export type { HuiButtonProps, HuiIconButtonProps } from './components/hui-button';

export { HuiToggle } from './components/hui-toggle';
export type { HuiToggleProps } from './components/hui-toggle';

export { HuiCheckbox } from './components/hui-checkbox';
export type { HuiCheckboxProps } from './components/hui-checkbox';

export { HuiInputDate } from './components/hui-input-date';
export type { HuiInputDateProps } from './components/hui-input-date';

export { HuiInputDropdown } from './components/hui-input-dropdown';
export type {
  HuiInputDropdownOption,
  HuiInputDropdownProps,
} from './components/hui-input-dropdown';

export { HuiInputGroup } from './components/hui-input-group';
export type { HuiInputGroupProps } from './components/hui-input-group';

export { HuiInputMultiLangText } from './components/hui-input-multi-lang';
export type { MultiLangText, HuiInputMultiLangTextProps } from './components/hui-input-multi-lang';

export { HuiInputNumber } from './components/hui-input-number';
export type { HuiInputNumberProps } from './components/hui-input-number';

export { HuiRadioGroup, HuiRadio } from './components/hui-radio';
export type { HuiRadioGroupProps, HuiRadioProps } from './components/hui-radio';

export { HuiSwitch } from './components/hui-switch';
export type { HuiSwitchProps } from './components/hui-switch';

export { HuiInputText } from './components/hui-input-text';
export type { HuiInputTextProps } from './components/hui-input-text';

export { HuiInputTextArea } from './components/hui-input-textarea';
export type { HuiInputTextAreaProps } from './components/hui-input-textarea';

export { HuiInputTime } from './components/hui-input-time';
export type { HuiInputTimeProps, HuiTime } from './components/hui-input-time';
