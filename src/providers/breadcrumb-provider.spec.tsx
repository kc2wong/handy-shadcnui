import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { BreadcrumbItem } from '@/contexts/breadcrumb-context';
import { useBreadcrumb } from '@/hooks/use-breadcrumb';

import { BreadcrumbProvider } from './breadcrumb-provider';
import { HandyShadcnUiProvider } from './handy-shadcn-ui-provider';

const BreadcrumbConsumer = () => {
  const breadcrumb = useBreadcrumb();

  return (
    <div>
      <div data-testid="item-count">{breadcrumb.items.length}</div>
      <div data-testid="items">{breadcrumb.items.map((i) => i.label()).join(', ')}</div>
      <div data-testid="tags">{breadcrumb.items.map((i) => i.tag).join(', ')}</div>
      <div data-testid="is-collapsed">{String(breadcrumb.isCollapsed)}</div>
      <button
        onClick={() => breadcrumb.start({ label: () => 'Home', tag: 'home', action: () => {} })}
      >
        Start
      </button>
      <button onClick={() => breadcrumb.append({ label: () => 'Page 1', action: () => {} })}>
        Append
      </button>
      <button onClick={() => breadcrumb.popTill()}>Pop One</button>
      <button onClick={() => breadcrumb.toggleCollapsed()}>Toggle Collapsed</button>
    </div>
  );
};

const renderWithProviders = (children: React.ReactNode) =>
  render(
    <HandyShadcnUiProvider>
      <BreadcrumbProvider>{children}</BreadcrumbProvider>
    </HandyShadcnUiProvider>
  );

describe('Breadcrumb system (provider & hook)', () => {
  it('provides empty items by default', () => {
    renderWithProviders(<BreadcrumbConsumer />);
    expect(screen.getByTestId('item-count')).toHaveTextContent('0');
  });

  it('starts a new breadcrumb trail with a tag', () => {
    renderWithProviders(<BreadcrumbConsumer />);
    act(() => screen.getByText('Start').click());
    expect(screen.getByTestId('tags')).toHaveTextContent('home');
  });

  it('pops one item when no tag is provided', () => {
    renderWithProviders(<BreadcrumbConsumer />);
    act(() => screen.getByText('Start').click());
    act(() => screen.getByText('Append').click());
    expect(screen.getByTestId('item-count')).toHaveTextContent('2');

    act(() => screen.getByText('Pop One').click());
    expect(screen.getByTestId('item-count')).toHaveTextContent('1');
    expect(screen.getByTestId('items')).toHaveTextContent('Home');
  });

  it('pops until the matching tag when tillTag is provided', () => {
    const CustomConsumer = () => {
      const { start, append, popTill, items } = useBreadcrumb();
      return (
        <>
          <button onClick={() => start({ label: () => 'Home', tag: 't-home' })}>Start</button>
          <button onClick={() => append({ label: () => 'P1', tag: 't-p1' })}>A1</button>
          <button onClick={() => append({ label: () => 'P2', tag: 't-p2' })}>A2</button>
          <button onClick={() => append({ label: () => 'P3', tag: 't-p3' })}>A3</button>
          <button onClick={() => popTill('t-p1')}>Pop till P1</button>
          <div data-testid="count">{items.length}</div>
          <div data-testid="items">{items.map((i) => i.label()).join(', ')}</div>
        </>
      );
    };

    renderWithProviders(<CustomConsumer />);
    act(() => screen.getByText('Start').click());
    act(() => screen.getByText('A1').click());
    act(() => screen.getByText('A2').click());
    act(() => screen.getByText('A3').click());
    expect(screen.getByTestId('count')).toHaveTextContent('4');

    act(() => screen.getByText('Pop till P1').click());
    // Trail: [Home, P1, P2, P3] -> popTill('t-p1') -> [Home]
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('items')).toHaveTextContent('Home');
  });

  it("truncates the trail when an earlier item's action is invoked", () => {
    const capturedItemsRef: { current: BreadcrumbItem[] } = { current: [] };
    const CaptureItems = () => {
      const { items } = useBreadcrumb();
      useEffect(() => {
        capturedItemsRef.current = items;
      }, [items]);
      return null;
    };

    renderWithProviders(
      <>
        <CaptureItems />
        <BreadcrumbConsumer />
      </>
    );
    act(() => screen.getByText('Start').click()); // Home
    act(() => screen.getByText('Append').click()); // Home, Page 1
    expect(capturedItemsRef.current).toHaveLength(2);

    act(() => capturedItemsRef.current[0].action?.());
    expect(screen.getByTestId('item-count')).toHaveTextContent('1');
    expect(screen.getByTestId('items')).toHaveTextContent('Home');
  });

  it('throws when the hook is used outside BreadcrumbProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<BreadcrumbConsumer />)).toThrow(
      'useBreadcrumb must be used within BreadcrumbProvider'
    );
    consoleSpy.mockRestore();
  });

  it('defaults isCollapsed to false and toggles it', () => {
    renderWithProviders(<BreadcrumbConsumer />);
    expect(screen.getByTestId('is-collapsed')).toHaveTextContent('false');

    act(() => screen.getByText('Toggle Collapsed').click());
    expect(screen.getByTestId('is-collapsed')).toHaveTextContent('true');

    act(() => screen.getByText('Toggle Collapsed').click());
    expect(screen.getByTestId('is-collapsed')).toHaveTextContent('false');
  });
});
