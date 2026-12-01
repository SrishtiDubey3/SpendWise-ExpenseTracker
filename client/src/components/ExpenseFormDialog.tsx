import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/form';
import { useExpenses } from '@/context/ExpensesContext';
import { ApiError } from '@/services/api';
import { toDateInput } from '@/lib/format';
import type { Expense } from '@/types';

interface Props {
  open: boolean;
  expense: Expense | null;
  onOpenChange: (open: boolean) => void;
}

interface FormValues {
  title: string;
  amount: string;
  category: string;
  expenseDate: string;
  notes: string;
}

type Errors = Partial<Record<keyof FormValues, string>>;

const emptyValues = (category: string): FormValues => ({
  title: '',
  amount: '',
  category,
  expenseDate: toDateInput(new Date()),
  notes: '',
});

function validate(v: FormValues): Errors {
  const errors: Errors = {};
  if (!v.title.trim()) errors.title = 'Title is required.';
  if (!/^\d+(\.\d{1,2})?$/.test(v.amount.trim()) || Number(v.amount) <= 0) {
    errors.amount = 'Enter a positive amount with at most two decimal places.';
  }
  if (!v.category) errors.category = 'Select a category.';
  if (!v.expenseDate) errors.expenseDate = 'Select a date.';
  return errors;
}

export default function ExpenseFormDialog({ open, expense, onOpenChange }: Props) {
  const { categories, saveExpense } = useExpenses();
  const [values, setValues] = useState<FormValues>(emptyValues(''));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const isEdit = expense !== null;

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      expense
        ? {
            title: expense.title,
            amount: String(expense.amount),
            category: expense.category,
            expenseDate: expense.expenseDate,
            notes: expense.notes,
          }
        : emptyValues(categories[0]?.name ?? ''),
    );
  }, [open, expense, categories]);

  const set = (key: keyof FormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await saveExpense(
        {
          title: values.title.trim(),
          amount: values.amount.trim(),
          category: values.category,
          expenseDate: values.expenseDate,
          notes: values.notes.trim(),
        },
        expense?.id,
      );
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.details as Errors);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent>
        <DialogTitle>{isEdit ? 'Edit expense' : 'Add expense'}</DialogTitle>
        <DialogDescription>
          {isEdit ? 'Update the details of this expense.' : 'Record a new expense to keep your spending on track.'}
        </DialogDescription>

        <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
          <Field label="Title" htmlFor="expense-title" error={errors.title}>
            <Input
              id="expense-title"
              value={values.title}
              onChange={set('title')}
              maxLength={120}
              placeholder="e.g. Grocery shopping"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'expense-title-error' : undefined}
              autoFocus
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount (₹)" htmlFor="expense-amount" error={errors.amount}>
              <Input
                id="expense-amount"
                inputMode="decimal"
                value={values.amount}
                onChange={set('amount')}
                placeholder="0.00"
                aria-invalid={!!errors.amount}
                aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              />
            </Field>
            <Field label="Date" htmlFor="expense-date" error={errors.expenseDate}>
              <Input
                id="expense-date"
                type="date"
                value={values.expenseDate}
                onChange={set('expenseDate')}
                aria-invalid={!!errors.expenseDate}
                aria-describedby={errors.expenseDate ? 'expense-date-error' : undefined}
              />
            </Field>
          </div>

          <Field label="Category" htmlFor="expense-category" error={errors.category}>
            <Select id="expense-category" value={values.category} onChange={set('category')}>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Notes (optional)" htmlFor="expense-notes" error={errors.notes}>
            <Textarea
              id="expense-notes"
              value={values.notes}
              onChange={set('notes')}
              maxLength={500}
              placeholder="Add any extra details"
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Add expense'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
