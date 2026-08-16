import { describe, expect, it } from 'vitest';

import { render, screen } from '@/test/test-utils';

import {
  HuiBody1,
  HuiBody2,
  HuiCaption1,
  HuiCaption2,
  HuiLabel,
  HuiSubTitle1,
  HuiSubTitle2,
  HuiText,
  HuiTitle1,
  HuiTitle2,
} from './hui-text';

describe('HuiText', () => {
  it('renders the given text', () => {
    render(<HuiText text="Hello" />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('applies italic and bold modifiers', () => {
    render(<HuiText bold italic text="Hello" />);
    const el = screen.getByText('Hello');
    expect(el).toHaveClass('italic');
    expect(el).toHaveClass('font-bold');
  });

  it('renders as a block element when block is set', () => {
    render(<HuiText block text="Hello" />);
    expect(screen.getByText('Hello')).toHaveClass('block');
  });

  it('applies a custom className', () => {
    render(<HuiText className="custom-class" text="Hello" />);
    expect(screen.getByText('Hello')).toHaveClass('custom-class');
  });
});

describe('HuiText fixed-type variants', () => {
  const variants = [
    ['HuiLabel', HuiLabel],
    ['HuiTitle1', HuiTitle1],
    ['HuiTitle2', HuiTitle2],
    ['HuiSubTitle1', HuiSubTitle1],
    ['HuiSubTitle2', HuiSubTitle2],
    ['HuiBody1', HuiBody1],
    ['HuiBody2', HuiBody2],
    ['HuiCaption1', HuiCaption1],
    ['HuiCaption2', HuiCaption2],
  ] as const;

  it.each(variants)('%s renders its text', (_name, Variant) => {
    render(<Variant text="Hello" />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
