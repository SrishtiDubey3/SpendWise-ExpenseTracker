import { Router } from 'express';
import db, { toApi } from '../db.js';
import { parseId, validateExpense } from '../validation.js';

const router = Router();

const selectAll = db.prepare('SELECT * FROM expenses ORDER BY expense_date DESC, id DESC');
const selectOne = db.prepare('SELECT * FROM expenses WHERE id = ?');
const insert = db.prepare(
  'INSERT INTO expenses (title, amount_paise, category, expense_date, notes) VALUES (?, ?, ?, ?, ?)',
);
const update = db.prepare(
  `UPDATE expenses
      SET title = ?, amount_paise = ?, category = ?, expense_date = ?, notes = ?,
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE id = ?`,
);
const remove = db.prepare('DELETE FROM expenses WHERE id = ?');

function badRequest(res, errors) {
  return res.status(400).json({ error: 'Validation failed.', details: errors });
}

// Resolves :id to a number or sends a 400 response.
router.param('id', (req, res, next, raw) => {
  const id = parseId(raw);
  if (id === null) return res.status(400).json({ error: 'Invalid expense ID.' });
  req.expenseId = id;
  next();
});

router.get('/', (_req, res) => {
  res.json(selectAll.all().map(toApi));
});

router.get('/:id', (req, res) => {
  const row = selectOne.get(req.expenseId);
  if (!row) return res.status(404).json({ error: 'Expense not found.' });
  res.json(toApi(row));
});

router.post('/', (req, res) => {
  const { errors, value } = validateExpense(req.body);
  if (!value) return badRequest(res, errors);
  const result = insert.run(value.title, value.amountPaise, value.category, value.expenseDate, value.notes);
  res.status(201).json(toApi(selectOne.get(result.lastInsertRowid)));
});

router.put('/:id', (req, res) => {
  if (!selectOne.get(req.expenseId)) return res.status(404).json({ error: 'Expense not found.' });
  const { errors, value } = validateExpense(req.body);
  if (!value) return badRequest(res, errors);
  update.run(value.title, value.amountPaise, value.category, value.expenseDate, value.notes, req.expenseId);
  res.json(toApi(selectOne.get(req.expenseId)));
});

router.delete('/:id', (req, res) => {
  const result = remove.run(req.expenseId);
  if (result.changes === 0) return res.status(404).json({ error: 'Expense not found.' });
  res.status(204).end();
});

export default router;
