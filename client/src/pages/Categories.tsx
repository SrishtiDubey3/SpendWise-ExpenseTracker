import { useMemo } from 'react';
import { CategoryIcon } from '@/components/CategoryBadge';
import ErrorState from '@/components/ErrorState';
import { Card } from '@/components/Card';
import { useExpenses } from '@/context/ExpensesContext';
import { formatCurrency, monthKey } from '@/lib/format';
import { softenColor } from '@/lib/categories';

export default function Categories() {
  const { expenses, categories, loading, error, reload } = useExpenses();

  const rows = useMemo(() => {
    const key = monthKey(new Date());
    const monthTotal = expenses.filter((e) => e.expenseDate.startsWith(key)).reduce((s, e) => s + e.amount, 0);
    return categories.map((c) => {
      const mine = expenses.filter((e) => e.category === c.name);
      const month = mine.filter((e) => e.expenseDate.startsWith(key)).reduce((s, e) => s + e.amount, 0);
      return {
        ...c,
        count: mine.length,
        allTime: mine.reduce((s, e) => s + e.amount, 0),
        month,
        share: monthTotal > 0 ? (month / monthTotal) * 100 : 0,
      };
    });
  }, [expenses, categories]);

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Categories</h2>
        <p className="text-sm text-ink-soft">See where your money goes across every category.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-3xl bg-white/5" />)
          : rows.map((c) => (
              <Card key={c.name} className="surface-interactive p-5 hover:-translate-y-0.5">
                <div className="flex items-center gap-3">
                  <CategoryIcon name={c.name} className="h-11 w-11" />
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-ink">{c.name}</h3>
                    <p className="text-xs text-ink-mute">
                      {c.count} {c.count === 1 ? 'transaction' : 'transactions'}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xl font-semibold tracking-tight text-ink">{formatCurrency(c.month)}</p>
                <p className="text-xs text-ink-mute">This month · {formatCurrency(c.allTime)} all time</p>
                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-label={`${c.name} share of this month's spending`}
                  aria-valuenow={Math.round(c.share)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full rounded-full" style={{ width: `${c.share}%`, backgroundColor: softenColor(c.color) }} />
                </div>
                <p className="mt-1.5 text-right text-xs font-medium text-ink-soft">{c.share.toFixed(0)}% of this month</p>
              </Card>
            ))}
      </div>
    </div>
  );
}
