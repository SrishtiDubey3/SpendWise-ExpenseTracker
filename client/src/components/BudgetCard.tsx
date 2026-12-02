import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, OctagonAlert, PiggyBank } from 'lucide-react';
import { Card, CardHeader } from '@/components/Card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { useExpenses } from '@/context/ExpensesContext';
import { api, ApiError } from '@/services/api';
import { formatCurrency, monthKey } from '@/lib/format';
import {
  calcMonthlySpentPaise,
  calcRemainingPaise,
  calcStatus,
  calcUtilizationPct,
  formatPct,
  STATUS_LABEL,
  toPaise,
  type BudgetStatus,
} from '@/lib/budget';
import type { Budget } from '@/types';

const STATUS_STYLE: Record<BudgetStatus, { bar: string; text: string; icon: typeof CheckCircle2 }> = {
  NORMAL: { bar: 'bg-emerald-400', text: 'text-emerald-300', icon: CheckCircle2 },
  WARNING: { bar: 'bg-amber-400', text: 'text-amber-300', icon: AlertTriangle },
  LIMIT_REACHED: { bar: 'bg-orange-400', text: 'text-orange-300', icon: AlertTriangle },
  EXCEEDED: { bar: 'bg-rose-400', text: 'text-rose-300', icon: OctagonAlert },
};

const BUDGET_RE = /^\d+(\.\d{1,2})?$/;

function BudgetDialog({
  open,
  monthLabel,
  current,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  monthLabel: string;
  current: Budget | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (budget: Budget) => void;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setValue(current ? String(current.amount) : '');
  }, [open, current]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (!text) return setError('Enter a budget amount.');
    if (!BUDGET_RE.test(text) || Number(text) <= 0) {
      return setError('Enter a positive amount with at most two decimal places.');
    }

    setSaving(true);
    try {
      const saved = await api.upsertBudget(monthKey(new Date()), text);
      onSaved(saved);
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof ApiError && err.details.amount
          ? err.details.amount
          : err instanceof Error
            ? err.message
            : 'Could not save the budget.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent>
        <DialogTitle>{current ? 'Update monthly budget' : 'Set monthly budget'}</DialogTitle>
        <DialogDescription>Budget for {monthLabel}. Amounts are in Indian Rupees (₹).</DialogDescription>

        <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
          <Field label="Monthly budget (₹)" htmlFor="budget-amount" error={error ?? undefined}>
            <Input
              id="budget-amount"
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 10000"
              aria-invalid={!!error}
              aria-describedby={error ? 'budget-amount-error' : undefined}
              autoFocus
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {current ? 'Save budget' : 'Set budget'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function BudgetCard() {
  const { expenses } = useExpenses();
  const currentKey = monthKey(new Date());
  const monthLabel = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const [budget, setBudget] = useState<Budget | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Fetch the budget for the current month. A 404 (null) means no budget is set.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    api
      .getBudget(currentKey)
      .then((b) => !cancelled && setBudget(b))
      .catch((err) => !cancelled && setLoadError(err instanceof Error ? err.message : 'Could not load the budget.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [currentKey]);

  // Derived metrics recompute whenever the expense list or budget changes (FR-06).
  const metrics = useMemo(() => {
    if (!budget) return null;
    const budgetPaise = toPaise(budget.amount);
    const spentPaise = calcMonthlySpentPaise(expenses, currentKey);
    const pct = calcUtilizationPct(budgetPaise, spentPaise);
    return {
      budgetPaise,
      spentPaise,
      remainingPaise: calcRemainingPaise(budgetPaise, spentPaise),
      pct,
      status: calcStatus(budgetPaise, spentPaise),
    };
  }, [budget, expenses, currentKey]);

  const actionButton = (label: string) => (
    <Button size="sm" variant="outline" onClick={() => setDialogOpen(true)} disabled={loading}>
      {label}
    </Button>
  );

  const dialog = (
    <BudgetDialog
      open={dialogOpen}
      monthLabel={monthLabel}
      current={budget}
      onOpenChange={setDialogOpen}
      onSaved={setBudget}
    />
  );

  if (loading) {
    return (
      <Card>
        <CardHeader title="Monthly budget" subtitle={monthLabel} />
        <div className="px-5 pb-5">
          <div className="h-24 animate-pulse rounded-2xl bg-white/5" aria-busy="true" aria-label="Loading budget" />
        </div>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card>
        <CardHeader title="Monthly budget" subtitle={monthLabel} />
        <p role="alert" className="px-5 pb-5 text-sm text-rose-300">
          {loadError}
        </p>
      </Card>
    );
  }

  // FR-10: empty state with a call to action when no budget exists for this month.
  if (!budget || !metrics) {
    return (
      <Card>
        <CardHeader title="Monthly budget" subtitle={monthLabel} action={actionButton('Set budget')} />
        <div className="flex flex-col items-center px-6 pb-12 pt-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-mauve/10 text-lavender">
            <PiggyBank className="h-7 w-7" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-ink">No budget set for this month</h3>
          <p className="mt-1 max-w-sm text-sm text-ink-soft">
            Set a monthly budget to track how much you have left and get warned as you approach it.
          </p>
          <Button className="mt-5" onClick={() => setDialogOpen(true)}>
            Set monthly budget
          </Button>
        </div>
        {dialog}
      </Card>
    );
  }

  const style = STATUS_STYLE[metrics.status];
  const StatusIcon = style.icon;
  const exceededPaise = Math.max(0, -metrics.remainingPaise);
  const fillPct = Math.min(metrics.pct, 100);
  const shownPct = Math.max(0, Math.floor(metrics.pct));

  return (
    <Card>
      <CardHeader title="Monthly budget" subtitle={monthLabel} action={actionButton('Edit budget')} />
      <div className="space-y-5 px-5 pb-5">
        <dl className="grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-ink-mute">Budget</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-ink">{formatCurrency(budget.amount)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-mute">Spent</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-ink">
              {formatCurrency(metrics.spentPaise / 100)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-mute">{metrics.remainingPaise < 0 ? 'Over budget' : 'Remaining'}</dt>
            <dd
              className={`mt-1 text-lg font-semibold tabular-nums ${
                metrics.remainingPaise < 0 ? 'text-rose-300' : 'text-ink'
              }`}
            >
              {formatCurrency(Math.abs(metrics.remainingPaise) / 100)}
            </dd>
          </div>
        </dl>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className={`flex items-center gap-1.5 font-medium ${style.text}`}>
              <StatusIcon className="h-4 w-4" aria-hidden="true" />
              {STATUS_LABEL[metrics.status]}
            </span>
            <span className="tabular-nums text-ink-soft">{formatPct(metrics.pct)} used</span>
          </div>
          <div
            role="progressbar"
            aria-label="Budget utilization"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={shownPct}
            aria-valuetext={`${shownPct} percent used, ${STATUS_LABEL[metrics.status]}`}
            className="h-3 w-full overflow-hidden rounded-full bg-white/[0.07]"
          >
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${style.bar}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          {metrics.status === 'EXCEEDED' && (
            <p className="text-xs font-medium text-rose-300">
              Exceeded by {formatCurrency(exceededPaise / 100)}.
            </p>
          )}
          {metrics.status === 'WARNING' && (
            <p className="text-xs text-amber-300">You have used 80% or more of this month's budget.</p>
          )}
          {metrics.status === 'LIMIT_REACHED' && (
            <p className="text-xs text-orange-300">You have used the full budget for this month.</p>
          )}
        </div>
      </div>
      {dialog}
    </Card>
  );
}
