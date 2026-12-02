import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcMonthlySpentPaise, calcStatus, calcUtilizationPct, formatPct } from '../src/lib/budget.ts';
import type { Expense } from '../src/types/index.ts';

const exp = (amount: number, expenseDate: string): Expense => ({
  id: 1,
  title: 'x',
  amount,
  category: 'Other',
  expenseDate,
  notes: '',
  createdAt: '',
  updatedAt: '',
});

test('status thresholds: Normal < 80, Warning 80 to < 100, Limit Reached == 100, Exceeded > 100', () => {
  const budget = 1_000_000; // ₹10,000 in paise
  assert.equal(calcStatus(budget, 600_000), 'NORMAL'); // AC-03: 60%
  assert.equal(calcStatus(budget, 799_999), 'NORMAL'); // 79.9999%
  assert.equal(calcStatus(budget, 800_000), 'WARNING'); // AC-04: exactly 80%
  assert.equal(calcStatus(budget, 999_999), 'WARNING');
  assert.equal(calcStatus(budget, 1_000_000), 'LIMIT_REACHED'); // AC-05
  assert.equal(calcStatus(budget, 1_100_000), 'EXCEEDED'); // AC-05: 110%
});

test('utilization and remaining example from AC-03', () => {
  const spent = calcMonthlySpentPaise([exp(6000, '2026-12-05')], '2026-12');
  assert.equal(spent, 600_000);
  assert.equal(calcUtilizationPct(1_000_000, spent), 60);
  assert.equal(1_000_000 - spent, 400_000); // remaining ₹4,000
});

test('month filtering uses the YYYY-MM prefix (BR-02)', () => {
  const expenses = [exp(100, '2026-12-01'), exp(200, '2026-11-30'), exp(300, '2027-12-01')];
  assert.equal(calcMonthlySpentPaise(expenses, '2026-12'), 10_000);
});

test('paise summation avoids floating-point drift', () => {
  const expenses = [exp(0.1, '2026-12-01'), exp(0.2, '2026-12-02')];
  assert.equal(calcMonthlySpentPaise(expenses, '2026-12'), 30);
});

test('display percentage rounds down so it never contradicts the status', () => {
  assert.equal(formatPct(79.6), '79%');
  assert.equal(formatPct(80), '80%');
  assert.equal(formatPct(100), '100%');
});

test('zero or negative budget yields 0% utilization rather than dividing by zero', () => {
  assert.equal(calcUtilizationPct(0, 500), 0);
});
