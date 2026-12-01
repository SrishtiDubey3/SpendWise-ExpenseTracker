import { Pencil, Receipt, Trash2 } from 'lucide-react';
import { CategoryBadge, CategoryIcon } from '@/components/CategoryBadge';
import { Button } from '@/components/ui/button';
import { useExpenses } from '@/context/ExpensesContext';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Expense } from '@/types';

export function EmptyState({ title, message, action }: { title: string; message: string; action?: boolean }) {
  const { openForm } = useExpenses();
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-mauve/10 text-lavender">
        <Receipt className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-soft">{message}</p>
      {action && (
        <Button className="mt-5" onClick={() => openForm()}>
          Add your first expense
        </Button>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-11 animate-pulse rounded-xl bg-white/5" />
      ))}
    </div>
  );
}

export default function ExpenseTable({ expenses, showActions = true }: { expenses: Expense[]; showActions?: boolean }) {
  const { openForm, requestDelete } = useExpenses();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-mute">
            <th scope="col" className="px-5 py-3">Title</th>
            <th scope="col" className="px-5 py-3">Category</th>
            <th scope="col" className="px-5 py-3">Date</th>
            <th scope="col" className="px-5 py-3 text-right">Amount</th>
            {showActions && (
              <th scope="col" className="px-5 py-3 text-right">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06]">
          {expenses.map((e) => (
            <tr key={e.id} className="transition-colors duration-150 hover:bg-white/[0.035]">
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <CategoryIcon name={e.category} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{e.title}</p>
                    {e.notes && <p className="max-w-[16rem] truncate text-xs text-ink-mute">{e.notes}</p>}
                  </div>
                </div>
              </td>
              <td className="px-5 py-3.5">
                <CategoryBadge name={e.category} />
              </td>
              <td className="whitespace-nowrap px-5 py-3.5 text-ink-soft">{formatDate(e.expenseDate)}</td>
              <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums text-ink">
                {formatCurrency(e.amount)}
              </td>
              {showActions && (
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Edit ${e.title}`} onClick={() => openForm(e)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-rose-400/10 hover:text-rose-300"
                      aria-label={`Delete ${e.title}`}
                      onClick={() => requestDelete(e)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
