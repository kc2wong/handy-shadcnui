import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiAccordion, HuiAccordionItem } from './hui-accordion';

describe('HuiAccordion / HuiAccordionItem', () => {
  it('renders each item header', () => {
    render(
      <HuiAccordion onChange={vi.fn()} value="">
        <HuiAccordionItem header="Details" value="details">
          Detail content
        </HuiAccordionItem>
        <HuiAccordionItem header="Preferences" value="preferences">
          Preference content
        </HuiAccordionItem>
      </HuiAccordion>
    );
    expect(screen.getByText('Details')).toBeInTheDocument();
    expect(screen.getByText('Preferences')).toBeInTheDocument();
  });

  it('shows the panel content for the expanded value', () => {
    render(
      <HuiAccordion onChange={vi.fn()} value="details">
        <HuiAccordionItem header="Details" value="details">
          Detail content
        </HuiAccordionItem>
      </HuiAccordion>
    );
    expect(screen.getByText('Detail content')).toBeVisible();
  });

  it('fires onChange with the clicked panel value', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiAccordion onChange={onChange} value="">
        <HuiAccordionItem header="Details" value="details">
          Detail content
        </HuiAccordionItem>
      </HuiAccordion>
    );
    await user.click(screen.getByText('Details'));
    expect(onChange).toHaveBeenCalledWith('details');
  });

  it('supports multiple expanded panels', () => {
    render(
      <HuiAccordion multiple onChange={vi.fn()} value={['details', 'preferences']}>
        <HuiAccordionItem header="Details" value="details">
          Detail content
        </HuiAccordionItem>
        <HuiAccordionItem header="Preferences" value="preferences">
          Preference content
        </HuiAccordionItem>
      </HuiAccordion>
    );
    expect(screen.getByText('Detail content')).toBeVisible();
    expect(screen.getByText('Preference content')).toBeVisible();
  });
});
