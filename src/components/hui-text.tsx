import * as React from 'react';

import { cn } from '@/lib/utils';

type HuiTextType =
  | 'label'
  | 'title1'
  | 'title2'
  | 'subTitle1'
  | 'subTitle2'
  | 'body1'
  | 'body2'
  | 'caption1'
  | 'caption2';

interface HuiTextProps {
  /** Text content to display. */
  text: string;
  /** Typography style to apply. Defaults to 'label'. */
  type?: HuiTextType;
  /** Renders the text in italics. Defaults to false. */
  italic?: boolean;
  /** Renders the text in bold, overriding the type's default weight. Defaults to false. */
  bold?: boolean;
  /** Renders the text as a block-level element (its own line) instead of inline. Defaults to false. */
  block?: boolean;
  /** Custom CSS class for the text element. */
  className?: string;
  /** Custom CSS styles for the text element. */
  style?: React.CSSProperties;
}

const typeClasses: Record<HuiTextType, string> = {
  label: 'text-sm font-medium leading-none',
  title1: 'text-3xl font-semibold leading-tight',
  title2: 'text-2xl font-semibold leading-tight',
  subTitle1: 'text-xl font-semibold leading-snug',
  subTitle2: 'text-lg font-semibold leading-snug',
  body1: 'text-sm font-normal leading-normal',
  body2: 'text-base font-normal leading-normal',
  caption1: 'text-xs font-normal leading-normal',
  caption2: 'text-[11px] font-normal leading-normal text-muted-foreground',
};

/** Typography element covering FluentUI's Label/Title1/Title2/Subtitle1/Subtitle2/Body1/Body2/Caption1/Caption2. */
const HuiText: React.FC<HuiTextProps> = ({
  text,
  type = 'label',
  italic = false,
  bold = false,
  block = false,
  className,
  style,
}) => {
  return (
    <span
      className={cn(
        typeClasses[type],
        italic && 'italic',
        bold && 'font-bold',
        block && 'block',
        className
      )}
      style={style}
    >
      {text}
    </span>
  );
};

/** Props shared by every fixed-type HuiText variant (HuiLabel, HuiTitle1, ...). */
type HuiTextVariantProps = Omit<HuiTextProps, 'type'>;

const makeHuiTextVariant = (type: HuiTextType): React.FC<HuiTextVariantProps> => {
  const Variant: React.FC<HuiTextVariantProps> = (props) => <HuiText {...props} type={type} />;
  return Variant;
};

/** HuiText fixed to type="label". */
const HuiLabel = makeHuiTextVariant('label');
/** HuiText fixed to type="title1". */
const HuiTitle1 = makeHuiTextVariant('title1');
/** HuiText fixed to type="title2". */
const HuiTitle2 = makeHuiTextVariant('title2');
/** HuiText fixed to type="subTitle1". */
const HuiSubTitle1 = makeHuiTextVariant('subTitle1');
/** HuiText fixed to type="subTitle2". */
const HuiSubTitle2 = makeHuiTextVariant('subTitle2');
/** HuiText fixed to type="body1". */
const HuiBody1 = makeHuiTextVariant('body1');
/** HuiText fixed to type="body2". */
const HuiBody2 = makeHuiTextVariant('body2');
/** HuiText fixed to type="caption1". */
const HuiCaption1 = makeHuiTextVariant('caption1');
/** HuiText fixed to type="caption2". */
const HuiCaption2 = makeHuiTextVariant('caption2');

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
};
export type { HuiTextProps, HuiTextType, HuiTextVariantProps };
