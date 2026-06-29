import { useMemo, useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import type { Person } from '@/features/people/types/person'
import { useAdminPeople } from '../hooks/useAdminPeople'
import { useModalStore } from '@/app/modalStore'
import { formatDate } from '@/shared/utils/date'

export function PeopleTable() {
  const { t } = useTranslation()
  const { data = [] } = useAdminPeople()
  const openStatus = useModalStore((s) => s.openStatus)
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const columns = useMemo<ColumnDef<Person>[]>(
    () => [
      { accessorKey: 'name', header: t('admin.colName') },
      {
        accessorKey: 'idNumber',
        header: t('admin.colCedula'),
        cell: (info) => info.getValue<string | null>() || '—',
      },
      {
        accessorKey: 'age',
        header: t('admin.colAge'),
        cell: (info) => info.getValue<number | null>() ?? '—',
      },
      { accessorKey: 'status', header: t('admin.colStatus') },
      {
        accessorKey: 'lastLocation',
        header: t('admin.colLocation'),
        cell: (info) => info.getValue<string | null>() || '—',
      },
      {
        accessorKey: 'reportedAt',
        header: t('admin.colDate'),
        cell: (info) => formatDate(String(info.getValue())),
      },
      {
        id: 'actions',
        header: t('admin.colActions'),
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => openStatus(row.original)}
          >
            {t('card.updateStatus')}
          </button>
        ),
      },
    ],
    [t, openStatus],
  )

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  })

  const sortGlyph: Record<string, string> = { asc: ' ▲', desc: ' ▼' }

  return (
    <div className="admin__card">
      <h4>{t('admin.tableTitle')}</h4>
      <input
        className="filters__input"
        style={{ maxWidth: 320, margin: '0.75rem 0' }}
        placeholder={t('admin.tableSearch')}
        value={globalFilter}
        onChange={(e) => setGlobalFilter(e.target.value)}
      />
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} onClick={h.column.getToggleSortingHandler()}>
                    {flexRender(h.column.columnDef.header, h.getContext())}
                    {sortGlyph[h.column.getIsSorted() as string] ?? ''}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>{t('admin.noRows')}</td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="data-table__pagination">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {t('admin.prev')}
        </button>
        <span>
          {t('admin.page')} {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}
        </span>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {t('admin.next')}
        </button>
      </div>
    </div>
  )
}
