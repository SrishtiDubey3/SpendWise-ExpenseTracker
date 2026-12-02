import { CATEGORY_NAMES } from './categories.js';

const MAX_AMOUNT = 100_000_000; // INR
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidDate(value) {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

// Returns integer paise or null when invalid.
function toPaise(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const text = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const paise = Math.round(Number(text) * 100);
  if (!Number.isFinite(paise) || paise <= 0 || paise > MAX_AMOUNT * 100) return null;
  return paise;
}

/**
 * Validates an expense payload.
 * @returns {{ errors: Record<string,string>, value?: object }}
 */
export function validateExpense(body) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Request body must be a JSON object.' } };
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) errors.title = 'Title is required.';
  else if (title.length > 120) errors.title = 'Title must be 120 characters or fewer.';

  const amountPaise = toPaise(body.amount);
  if (amountPaise === null) {
    errors.amount = 'Amount must be a positive number with at most two decimal places.';
  }

  if (!CATEGORY_NAMES.includes(body.category)) {
    errors.category = `Category must be one of: ${CATEGORY_NAMES.join(', ')}.`;
  }

  if (typeof body.expenseDate !== 'string' || !isValidDate(body.expenseDate)) {
    errors.expenseDate = 'Expense date must be a valid date in YYYY-MM-DD format.';
  }

  let notes = '';
  if (body.notes !== undefined && body.notes !== null) {
    if (typeof body.notes !== 'string') errors.notes = 'Notes must be text.';
    else if (body.notes.trim().length > 500) errors.notes = 'Notes must be 500 characters or fewer.';
    else notes = body.notes.trim();
  }

  if (Object.keys(errors).length > 0) return { errors };
  return {
    errors,
    value: { title, amountPaise, category: body.category, expenseDate: body.expenseDate, notes },
  };
}

export function parseId(raw) {
  return /^[1-9]\d{0,14}$/.test(raw) ? Number(raw) : null;
}

const MONTH_KEY_RE = /^(\d{4})-(\d{2})$/;

// Returns the "YYYY-MM" key unchanged when valid, or null when the month is malformed.
export function validateMonthKey(raw) {
  const m = MONTH_KEY_RE.exec(raw ?? '');
  if (!m) return null;
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? raw : null;
}

/**
 * Validates a monthly budget payload ({ amount }).
 * @returns {{ errors: Record<string,string>, value?: { amountPaise: number } }}
 */
export function validateBudget(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Request body must be a JSON object.' } };
  }
  const amountPaise = toPaise(body.amount);
  if (amountPaise === null) {
    return { errors: { amount: 'Budget must be a positive number with at most two decimal places.' } };
  }
  return { errors: {}, value: { amountPaise } };
}
