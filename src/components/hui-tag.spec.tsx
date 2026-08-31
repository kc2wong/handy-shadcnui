import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiTag } from './hui-tag';

describe('HuiTag', () => {
  it('renders the label', () => {
    render(<HuiTag label="Active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('fires onClick when the tag is clicked', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<HuiTag label="Active" onClick={onClick} />);
    await user.click(screen.getByText('Active'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders a remove button and fires onRemove when clicked, without firing onClick', async () => {
    const onRemove = vi.fn();
    const user = userEvent.setup();
    render(<HuiTag label="Active" onRemove={onRemove} />);
    await user.click(screen.getByRole('button', { name: 'Remove Active' }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('does not render a remove button when onRemove is not provided', () => {
    render(<HuiTag label="Active" onClick={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument();
  });

  it('applies a custom className', () => {
    const { container } = render(<HuiTag className="custom-class" label="Active" />);
    expect(container.querySelector('.custom-class')).toBeInTheDocument();
  });

  it('defaults to medium size', () => {
    render(<HuiTag label="Active" />);
    expect(screen.getByText('Active')).toHaveClass('h-6');
  });

  it('applies small size classes', () => {
    render(<HuiTag label="Active" size="small" />);
    expect(screen.getByText('Active')).toHaveClass('h-4');
  });

  it('applies large size classes', () => {
    render(<HuiTag label="Active" size="large" />);
    expect(screen.getByText('Active')).toHaveClass('h-8');
  });

  it('renders as an anchor to removeHref', () => {
    render(<HuiTag label="Active" removeHref="/notice2?status=" />);
    const link = screen.getByRole('link', { name: 'Remove Active' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/notice2?status=');
    expect(link).toHaveTextContent('Active');
  });
});
