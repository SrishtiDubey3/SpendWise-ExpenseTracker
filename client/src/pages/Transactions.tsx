import ExpenseTable, { EmptyState, TableSkeleton } from '@/components/ExpenseTable';
import ErrorState from '@/components/ErrorState';
import { Card } from '@/components/Card';
import { useExpenses } from '@/context/ExpensesContext';

export default function Transactions() {
  const { expenses, loading, error, reload } = useExpenses();

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Transactions</h2>
        <p className="text-sm text-ink-soft">
          {loading ? 'Loading your expenses…' : `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}, newest first.`}
        </p>
      </div>
      <Card>
        {loading ? (
          <TableSkeleton rows={7} />
        ) : expenses.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            message="Your expenses will show up here once you add them."
            action
          />
        ) : (
          <ExpenseTable expenses={expenses} />
        )}
      </Card>
    </div>
  );
}
