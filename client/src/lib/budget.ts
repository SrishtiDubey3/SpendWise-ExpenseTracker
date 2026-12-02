import type { Expense } from '@/types';

export type BudgetStatus = 'NORMAL' | 'WARNING' | 'LIMIT_REACHED' | 'EXCEEDED';

// All calculations use integer paise (1 INR = 100 paise) to avoid floating-point drift.
export const toPaise = (rupees: number) => Math.round(rupees * 100);

/** Total spent in the given "YYYY-MM" month, in paise. */
export function calcMonthlySpentPaise(expenses: Expense[], monthKey: string): number {
  let total = 0;
  for (const e of expenses) {
    if (e.expenseDate.startsWith(monthKey)) total += toPaise(e.amount);
  }
  return total;
}

/** Remaining budget in paise (negative when exceeded). */
export const calcRemainingPaise = (budgetPaise: number, spentPaise: number) => budgetPaise - spentPaise;

/** Unrounded utilization percentage. */
export function calcUtilizationPct(budgetPaise: number, spentPaise: number): number {
  if (budgetPaise <= 0) return 0;
  return (spentPaise / budgetPaise) * 100;
}

/**
 * Status per FR-05 / BR-05. Compared with integer cross-multiplication, so the
 * 80% and 100% boundaries are exact (e.g. spent === budget is exactly 100%).
 */
export function calcStatus(budgetPaise: number, spentPaise: number): BudgetStatus {
  if (spentPaise > budgetPaise) return 'EXCEEDED';
  if (spentPaise === budgetPaise) return 'LIMIT_REACHED';
  if (spentPaise * 100 >= budgetPaise * 80) return 'WARNING';
  return 'NORMAL';
}

/**
 * Display text for utilization. Rounds DOWN so the shown value never disagrees with
 * the status (79.6% is shown as 79%, not 80%, while the status stays Normal).
 */
export const formatPct = (pct: number) => `${Math.floor(pct)}%`;

export const STATUS_LABEL: Record<BudgetStatus, string> = {
  NORMAL: 'On track',
  WARNING: 'Approaching limit',
  LIMIT_REACHED: 'Limit reached',
  EXCEEDED: 'Budget exceeded',
};
