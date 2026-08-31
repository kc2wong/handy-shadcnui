import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiTable } from './hui-table';
import { HuiColumn, HuiTableColumn, HuiTableCore, HuiTableRow } from './hui-table-core';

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

  it('fires onPageOrSort with offset reset to 0 when a page-size toggle is clicked', async () => {
    const onPageOrSort = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiTable
        data={data}
        onPageOrSort={onPageOrSort}
        pagination={{ offset: 2, pageSize: 2, totalRecord: 10, pageSizeOption: [2, 10] }}
      >
        <HuiColumn field="name" header="Name" />
      </HuiTable>
    );
    await user.click(screen.getByRole('button', { name: '10' }));
    expect(onPageOrSort).toHaveBeenCalledWith({ offset: 0, pageSize: 10 }, undefined);
  });

  it('renders navigation-mode pagination as real links built from basePath/searchParams, not onClick buttons', async () => {
    render(
      <HuiTable
        data={data}
        onPageOrSort={{
          offset: 0,
          pageSize: 2,
          totalRecord: 10,
          pageSizeOption: [2, 10],
          basePath: '/list',
          searchParams: { status: 'active' },
        }}
      >
        <HuiColumn field="name" header="Name" />
      </HuiTable>
    );
    // PaginationLink always renders role="button" for a11y (whether it's an <a> or <button>), so
    // the real signal that this is navigation-mode (not callback-mode) is the href itself.
    expect(screen.getByRole('button', { name: 'Next page' }).tagName).toBe('A');
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute(
      'href',
      '/list?status=active&offset=2&pageSize=2'
    );
    expect(screen.getByRole('link', { name: '10' })).toHaveAttribute('href', '/list?status=active&offset=0&pageSize=10');
  });

  it('renders a navigation-mode sortable header as a real link built from basePath/searchParams', () => {
    render(
      <HuiTable
        data={data}
        onPageOrSort={{ offset: 0, pageSize: 10, totalRecord: 2, pageSizeOption: [10], basePath: '/list', searchParams: {} }}
      >
        <HuiColumn field="name" header="Name" sortable />
      </HuiTable>
    );
    expect(screen.queryByRole('button', { name: 'Sort by Name' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Name' })).toHaveAttribute('href', '/list?sortBy=name&sortDirection=asc&offset=0');
  });

  it('toggles the sort link to desc when the column is already the active nav-mode sort (via its own `sorted` prop)', () => {
    render(
      <HuiTable
        data={data}
        onPageOrSort={{ offset: 0, pageSize: 10, totalRecord: 2, pageSizeOption: [10], basePath: '/list', searchParams: {} }}
      >
        <HuiColumn field="name" header="Name" sortable sorted="asc" />
      </HuiTable>
    );
    expect(screen.getByRole('link', { name: 'Name' })).toHaveAttribute('href', '/list?sortBy=name&sortDirection=desc&offset=0');
  });

  it('renders static-mode rows from HuiTableRow/HuiTableColumn, no `data` prop', () => {
    render(
      <HuiTable
        columns={[
          { field: 'id', header: 'ID' },
          { field: 'name', header: 'Name' },
        ]}
      >
        <HuiTableRow>
          <HuiTableColumn field="id">1</HuiTableColumn>
          <HuiTableColumn field="name">Alice</HuiTableColumn>
        </HuiTableRow>
        <HuiTableRow>
          <HuiTableColumn field="id">2</HuiTableColumn>
          <HuiTableColumn field="name">Bob</HuiTableColumn>
        </HuiTableRow>
      </HuiTable>
    );
    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('matches a static-mode HuiTableColumn to its column by field regardless of position, rendering blank when a row omits one', () => {
    render(
      <HuiTable
        columns={[
          { field: 'id', header: 'ID' },
          { field: 'name', header: 'Name' },
        ]}
      >
        <HuiTableRow>
          {/* out of order on purpose — matching is by field, not position */}
          <HuiTableColumn field="name">Alice</HuiTableColumn>
          <HuiTableColumn field="id">1</HuiTableColumn>
        </HuiTableRow>
        <HuiTableRow>
          {/* id cell omitted on purpose — should render blank, not throw */}
          <HuiTableColumn field="name">Bob</HuiTableColumn>
        </HuiTableRow>
      </HuiTable>
    );
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('derives static-mode pagination row count from HuiTableRow children, with no `data` prop', () => {
    render(
      <HuiTable
        columns={[{ field: 'name', header: 'Name' }]}
        pagination={{ offset: 0, pageSize: 10, totalRecord: 2, pageSizeOption: [10, 20] }}
      >
        <HuiTableRow>
          <HuiTableColumn field="name">Alice</HuiTableColumn>
        </HuiTableRow>
        <HuiTableRow>
          <HuiTableColumn field="name">Bob</HuiTableColumn>
        </HuiTableRow>
      </HuiTable>
    );
    expect(screen.getByText('1 to 2 of 2')).toBeInTheDocument();
  });

  it('HuiTableCore renders table content directly, without any hook', () => {
    render(
      <HuiTableCore data={data}>
        <HuiColumn field="name" header="Name" />
      </HuiTableCore>
    );
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });
});
