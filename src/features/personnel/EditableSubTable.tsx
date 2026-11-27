import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export interface SubTableColumn<T> {
  key: string;
  header: string;
  minWidth?: string;
  render: (row: T, index: number) => React.ReactNode;
}

interface EditableSubTableProps<T extends { id: number }> {
  title: string;
  subtitle?: string;
  rows: T[];
  columns: SubTableColumn<T>[];
  onAddRow: () => void;
  onDeleteRow: (index: number) => void;
  addLabel?: string;
  emptyLabel?: string;
}

export function EditableSubTable<T extends { id: number }>({
  title,
  subtitle,
  rows,
  columns,
  onAddRow,
  onDeleteRow,
  addLabel = 'Add Row',
  emptyLabel = 'No records added yet. Click "+ Add Row" to insert an entry.',
}: EditableSubTableProps<T>) {
  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-zinc-50/80 border-b border-zinc-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800">{title}</h4>
              <span className="inline-flex items-center justify-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-200/70">
                {rows.length}
              </span>
          </div>
          {subtitle && <p className="text-[11px] text-zinc-500 mt-0.5">{subtitle}</p>}
        </div>
        <Button size="sm" variant="outline" icon={Plus} onClick={onAddRow}>
          {addLabel}
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200/80 bg-white">
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                  className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500"
                >
                  {col.header}
                </th>
              ))}
              <th className="px-3 py-2 w-12 text-right text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Del
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-6 text-center text-xs text-zinc-400">
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id ?? idx} className="hover:bg-zinc-50/60 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-2.5 py-2 align-middle">
                      {col.render(row, idx)}
                    </td>
                  ))}
                  <td className="px-2.5 py-2 text-right align-middle">
                    <button
                      type="button"
                      onClick={() => onDeleteRow(idx)}
                      title="Delete row"
                      className="inline-flex items-center justify-center rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const cellInputClass =
'w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/15';
