export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  expenseDate: string; // YYYY-MM-DD
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseInput {
  title: string;
  amount: string | number;
  category: string;
  expenseDate: string;
  notes?: string;
}

export interface Category {
  name: string;
  color: string;
  icon: string;
}
