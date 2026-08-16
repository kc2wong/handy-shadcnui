import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputMultiLangText } from './hui-input-multi-lang';

const langLabel = { languages: ['English', 'Traditional Chinese', 'Simplified Chinese'] };

describe('HuiInputMultiLangText', () => {
  it("renders the first populated language's value in the main field", () => {
    render(
      <HuiInputMultiLangText
        label="Job Title"
        langLabel={langLabel}
        onChange={vi.fn()}
        value={{ valueInLangOne: 'Engineer', valueInLangTwo: null, valueInLangThree: null }}
      />
    );
    expect(screen.getByLabelText('Job Title')).toHaveValue('Engineer');
  });

  it('shows one input per configured language in the drawer', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <HuiInputMultiLangText
        label="Job Title"
        langLabel={langLabel}
        onChange={vi.fn()}
        value={null}
      />
    );
    const translateIcon = container.querySelector('.lucide-languages');
    expect(translateIcon).not.toBeNull();
    await user.click(translateIcon!);
    expect(await screen.findByLabelText('English')).toBeInTheDocument();
    expect(screen.getByLabelText('Traditional Chinese')).toBeInTheDocument();
    expect(screen.getByLabelText('Simplified Chinese')).toBeInTheDocument();
  });

  it('fires onChange when editing a per-language field in the drawer', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <HuiInputMultiLangText
        label="Job Title"
        langLabel={langLabel}
        onChange={onChange}
        value={null}
      />
    );
    await user.click(container.querySelector('.lucide-languages')!);
    await user.type(await screen.findByLabelText('English'), 'E');
    expect(onChange).toHaveBeenCalledWith({
      valueInLangOne: 'E',
      valueInLangTwo: null,
      valueInLangThree: null,
    });
  });

  it('hides the translate icon when fewer than 2 languages are configured', () => {
    const { container } = render(
      <HuiInputMultiLangText
        label="Job Title"
        langLabel={{ languages: ['English'] }}
        onChange={vi.fn()}
        value={null}
      />
    );
    expect(container.querySelector('.lucide-languages')).toBeNull();
  });
});
