import type { Category, Expense, ExpenseInput } from '@/types';

export class ApiError extends Error {
  status: number;
  details: Record<string, string>;

  constructor(message: string, status: number, details: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new ApiError('Unable to reach the server. Please check that it is running.', 0);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.error ?? `Request failed (${res.status})`, res.status, data?.details ?? {});
  }
  return data as T;
}

export const api = {
  listExpenses: () => request<Expense[]>('/api/expenses'),
  listCategories: () => request<Category[]>('/api/categories'),
  createExpense: (input: ExpenseInput) =>
    request<Expense>('/api/expenses', { method: 'POST', body: JSON.stringify(input) }),
  updateExpense: (id: number, input: ExpenseInput) =>
    request<Expense>(`/api/expenses/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  deleteExpense: (id: number) => request<void>(`/api/expenses/${id}`, { method: 'DELETE' }),
};
