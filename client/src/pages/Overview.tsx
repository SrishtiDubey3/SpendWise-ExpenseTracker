import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, CalendarDays, Crown, Hash, IndianRupee, TrendingUp, type LucideIcon } from 'lucide-react';
import ExpenseTable, { EmptyState, TableSkeleton } from '@/components/ExpenseTable';
import ErrorState from '@/components/ErrorState';
import BudgetCard from '@/components/BudgetCard';
import { Card, CardHeader } from '@/components/Card';
import { useExpenses } from '@/context/ExpensesContext';
import { formatCompactCurrency, formatCurrency, monthKey } from '@/lib/format';
import { softenColor } from '@/lib/categories';

const tooltipStyle = {
  contentStyle: {
    background: 'rgba(37, 32, 39, 0.96)',
    border: '1px solid rgba(210, 180, 205, 0.25)',
    borderRadius: 14,
    boxShadow: '0 16px 32px -12px rgba(0, 0, 0, 0.8)',
    color: '#F5EFF5',
    fontSize: 13,
  },
  labelStyle: { color: '#B7AAB7', marginBottom: 2 },
  itemStyle: { color: '#F5EFF5' },
};

function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  tone,
  loading,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  tone: string;
  loading: boolean;
}) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-mauve/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between">
        <p className="text-sm font-medium text-ink-soft">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl border border-line ${tone}`}>
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>
      {loading ? (
        <div className="mt-3 h-8 w-32 animate-pulse rounded bg-white/5" />
      ) : (
        <p className="relative mt-3 truncate text-2xl font-semibold tracking-tight text-ink sm:text-[1.7rem]">{value}</p>
      )}
      {sub && !loading && <p className="relative mt-1 truncate text-xs text-ink-mute">{sub}</p>}
    </Card>
  );
}

export default function Overview() {
  const { expenses, loading, error, reload, getCategory } = useExpenses();

  const stats = useMemo(() => {
    const now = new Date();
    const currentKey = monthKey(now);
    const thisMonth = expenses.filter((e) => e.expenseDate.startsWith(currentKey));
    const total = thisMonth.reduce((sum, e) => sum + e.amount, 0);

    const byCategory = new Map<string, number>();
    for (const e of thisMonth) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
    const breakdown = [...byCategory.entries()]
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value);

    // Last six months, oldest first.
    const monthly = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const key = monthKey(d);
      const sum = expenses.filter((e) => e.expenseDate.startsWith(key)).reduce((s, e) => s + e.amount, 0);
      return {
        month: d.toLocaleDateString('en-IN', { month: 'short' }),
        total: Math.round(sum * 100) / 100,
        current: key === currentKey,
      };
    });

    return {
      total,
      count: thisMonth.length,
      average: thisMonth.length ? total / thisMonth.length : 0,
      top: breakdown[0],
      breakdown,
      monthly,
      monthLabel: now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    };
  }, [expenses]);

  if (error) return <ErrorState message={error} onRetry={reload} />;

  const hasMonthly = stats.monthly.some((m) => m.total > 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Overview</h2>
        <p className="text-sm text-ink-soft">Your spending summary for {stats.monthLabel}.</p>
      </div>

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total this month"
          value={formatCurrency(stats.total)}
          icon={IndianRupee}
          tone="bg-mauve/20 text-lavender"
          loading={loading}
        />
        <MetricCard
          label="Transactions"
          value={String(stats.count)}
          sub="This month"
          icon={Hash}
          tone="bg-violet-300/10 text-violet-200"
          loading={loading}
        />
        <MetricCard
          label="Average expense"
          value={formatCurrency(stats.average)}
          sub="Per transaction"
          icon={CalendarDays}
          tone="bg-fuchsia-300/10 text-fuchsia-200"
          loading={loading}
        />
        <MetricCard
          label="Top category"
          value={stats.top ? getCategory(stats.top.name).name : '—'}
          sub={stats.top ? formatCurrency(stats.top.value) : 'No spending yet this month'}
          icon={Crown}
          tone="bg-rose-300/10 text-rose-200"
          loading={loading}
        />
      </section>

      <BudgetCard />

      <section className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title="Spending trend" subtitle="Last 6 months" />
          <div className="px-3 pb-5 sm:px-5">
            {loading ? (
              <div className="h-64 animate-pulse rounded-2xl bg-white/5" />
            ) : !hasMonthly ? (
              <EmptyState title="No spending data yet" message="Add an expense to see your monthly trend." />
            ) : (
              <div className="h-64" role="img" aria-label="Bar chart of monthly spending for the last six months">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barCurrent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#D6B4CF" />
                        <stop offset="100%" stopColor="#B48AAB" stopOpacity={0.55} />
                      </linearGradient>
                      <linearGradient id="barPast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#B48AAB" stopOpacity={0.62} />
                        <stop offset="100%" stopColor="#B48AAB" stopOpacity={0.16} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="rgba(210,180,205,0.12)" strokeDasharray="3 6" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#918491', fontSize: 12 }} />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={56}
                      tick={{ fill: '#918491', fontSize: 12 }}
                      tickFormatter={formatCompactCurrency}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(214,180,207,0.07)' }}
                      formatter={(v: number) => [formatCurrency(v), 'Spent']}
                      {...tooltipStyle}
                    />
                    <Bar dataKey="total" radius={[10, 10, 4, 4]} maxBarSize={44}>
                      {stats.monthly.map((m) => (
                        <Cell key={m.month + m.current} fill={m.current ? 'url(#barCurrent)' : 'url(#barPast)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Category breakdown" subtitle={stats.monthLabel} />
          <div className="px-5 pb-5">
            {loading ? (
              <div className="h-64 animate-pulse rounded-2xl bg-white/5" />
            ) : stats.breakdown.length === 0 ? (
              <EmptyState title="Nothing this month" message="Expenses you add this month will be broken down here." />
            ) : (
              <>
                <div className="relative h-48" role="img" aria-label="Doughnut chart of spending by category">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.breakdown}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={86}
                        paddingAngle={3}
                        cornerRadius={5}
                        stroke="none"
                      >
                        {stats.breakdown.map((c) => (
                          <Cell key={c.name} fill={softenColor(getCategory(c.name).color)} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => formatCurrency(v)} {...tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-ink-mute" aria-hidden="true" />
                    <span className="mt-0.5 text-xs text-ink-mute">Total</span>
                    <span className="text-sm font-semibold text-ink">{formatCompactCurrency(stats.total)}</span>
                  </div>
                </div>
                <ul className="mt-3 space-y-2">
                  {stats.breakdown.map((c) => (
                    <li key={c.name} className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex min-w-0 items-center gap-2 text-ink-soft">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: softenColor(getCategory(c.name).color) }}
                        />
                        <span className="truncate">{c.name}</span>
                      </span>
                      <span className="font-medium tabular-nums text-ink">{formatCurrency(c.value)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </Card>
      </section>

      <Card>
        <CardHeader
          title="Recent transactions"
          action={
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 rounded-md text-sm font-semibold text-lavender transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender/70"
            >
              View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        {loading ? (
          <TableSkeleton />
        ) : expenses.length === 0 ? (
          <EmptyState title="No expenses yet" message="Start tracking by adding your first expense." action />
        ) : (
          <ExpenseTable expenses={expenses.slice(0, 5)} />
        )}
      </Card>
    </div>
  );
}
