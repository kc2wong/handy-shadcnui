import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiColumn, HuiTable } from './hui-table';

type Row = { id: string; name: string };
const data: Row[] = [
  { id: '1', name: 'Alice' },
  { id: '2', name: 'Bob' },
];

describe('HuiTable', () => {
  it('renders column headers and row cells', () => {
    render(
      <HuiTable data={data}>
        <HuiColumn field="id" header="ID" />
        <HuiColumn field="name" header="Name" />
      </HuiTable>
    );
    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('renders builder-provided rich content', () => {
    render(
      <HuiTable data={data}>
        <HuiColumn
          builder={(value) => <span data-testid="badge">{String(value)}!</span>}
          field="name"
          header="Name"
        />
      </HuiTable>
    );
    expect(screen.getAllByTestId('badge')[0]).toHaveTextContent('Alice!');
  });

  it('fires onPageOrSort with sort info when a sortable header is clicked', async () => {
    const onPageOrSort = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiTable data={data} onPageOrSort={onPageOrSort}>
        <HuiColumn field="name" header="Name" sortable />
      </HuiTable>
    );
    await user.click(screen.getByRole('button', { name: 'Sort by Name' }));
    expect(onPageOrSort).toHaveBeenCalledWith(undefined, { field: 'name', direction: 'asc' });
  });

  it('toggles sort direction on a second click of the same header', async () => {
    const onPageOrSort = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiTable data={data} onPageOrSort={onPageOrSort}>
        <HuiColumn field="name" header="Name" sortable />
      </HuiTable>
    );
    const header = screen.getByRole('button', { name: 'Sort by Name' });
    await user.click(header);
    await user.click(header);
    expect(onPageOrSort).toHaveBeenLastCalledWith(undefined, { field: 'name', direction: 'desc' });
  });

  it('renders the pagination range and page size', () => {
    render(
      <HuiTable
        data={data}
        pagination={{ offset: 0, pageSize: 10, totalRecord: 2, pageSizeOption: [10, 20] }}
      >
        <HuiColumn field="name" header="Name" />
      </HuiTable>
    );
    expect(screen.getByText('1 to 2 of 2')).toBeInTheDocument();
  });

  it('disables the next-page button when on the last page', () => {
    render(
      <HuiTable
        data={data}
        pagination={{ offset: 0, pageSize: 10, totalRecord: 2, pageSizeOption: [10, 20] }}
      >
        <HuiColumn field="name" header="Name" />
      </HuiTable>
    );
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('fires onPageOrSort with the new offset when the next-page button is clicked', async () => {
    const onPageOrSort = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiTable
        data={data}
        onPageOrSort={onPageOrSort}
        pagination={{ offset: 0, pageSize: 2, totalRecord: 10, pageSizeOption: [2, 10] }}
      >
        <HuiColumn field="name" header="Name" />
      </HuiTable>
    );
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageOrSort).toHaveBeenCalledWith({ offset: 2, pageSize: 2 }, undefined);
  });
});
