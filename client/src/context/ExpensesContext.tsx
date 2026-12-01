import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { api } from '@/services/api';
import type { Category, Expense, ExpenseInput } from '@/types';
import ExpenseFormDialog from '@/components/ExpenseFormDialog';
import DeleteExpenseDialog from '@/components/DeleteExpenseDialog';

interface ExpensesContextValue {
  expenses: Expense[];
  categories: Category[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  getCategory: (name: string) => Category;
  openForm: (expense?: Expense) => void;
  requestDelete: (expense: Expense) => void;
  saveExpense: (input: ExpenseInput, id?: number) => Promise<void>;
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

const FALLBACK_CATEGORY: Category = { name: 'Other', color: '#64748b', icon: 'ellipsis' };

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formState, setFormState] = useState<{ open: boolean; expense: Expense | null }>({
    open: false,
    expense: null,
  });
  const [deleting, setDeleting] = useState<Expense | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [list, cats] = await Promise.all([api.listExpenses(), api.listCategories()]);
      setExpenses(list);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const getCategory = useCallback(
    (name: string) => categories.find((c) => c.name === name) ?? { ...FALLBACK_CATEGORY, name },
    [categories],
  );

  // Errors are rethrown so the form can show field-level validation messages.
  const saveExpense = useCallback(
    async (input: ExpenseInput, id?: number) => {
      try {
        if (id === undefined) await api.createExpense(input);
        else await api.updateExpense(id, input);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Could not save the expense.');
        throw err;
      }
      toast.success(id === undefined ? 'Expense added successfully.' : 'Expense updated successfully.');
      await reload();
    },
    [reload],
  );

  const confirmDelete = useCallback(async () => {
    if (!deleting) return;
    try {
      await api.deleteExpense(deleting.id);
      toast.success('Expense deleted.');
      setDeleting(null);
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete the expense.');
    }
  }, [deleting, reload]);

  const value = useMemo<ExpensesContextValue>(
    () => ({
      expenses,
      categories,
      loading,
      error,
      reload,
      getCategory,
      saveExpense,
      openForm: (expense) => setFormState({ open: true, expense: expense ?? null }),
      requestDelete: setDeleting,
    }),
    [expenses, categories, loading, error, reload, getCategory, saveExpense],
  );

  return (
    <ExpensesContext.Provider value={value}>
      {children}
      <ExpenseFormDialog
        open={formState.open}
        expense={formState.expense}
        onOpenChange={(open) => setFormState((s) => ({ ...s, open }))}
      />
      <DeleteExpenseDialog expense={deleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
    </ExpensesContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpensesProvider');
  return ctx;
}
