import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.SPENDWISE_DB || path.join(here, '..', 'data', 'spendwise.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');

// Amounts are stored as integer paise (1 INR = 100 paise).
db.exec(`
  CREATE TABLE IF NOT EXISTS expenses (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    title        TEXT    NOT NULL,
    amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
    category     TEXT    NOT NULL,
    expense_date TEXT    NOT NULL,
    notes        TEXT,
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses (expense_date);

  CREATE TABLE IF NOT EXISTS budgets (
    month_key    TEXT    PRIMARY KEY,
    amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
`);

export function toApi(row) {
  return {
    id: row.id,
    title: row.title,
    amount: row.amount_paise / 100,
    category: row.category,
    expenseDate: row.expense_date,
    notes: row.notes ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toBudgetApi(row) {
  return {
    monthKey: row.month_key,
    amount: row.amount_paise / 100,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export default db;
