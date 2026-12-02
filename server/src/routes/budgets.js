import { Router } from 'express';
import db, { toBudgetApi } from '../db.js';
import { validateBudget, validateMonthKey } from '../validation.js';

const router = Router();

const selectOne = db.prepare('SELECT * FROM budgets WHERE month_key = ?');
const upsert = db.prepare(
  `INSERT INTO budgets (month_key, amount_paise) VALUES (?, ?)
     ON CONFLICT(month_key) DO UPDATE SET
       amount_paise = excluded.amount_paise,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
);

// Resolves :monthKey to a valid "YYYY-MM" key or sends a 400 response.
router.param('monthKey', (req, res, next, raw) => {
  const monthKey = validateMonthKey(raw);
  if (monthKey === null) return res.status(400).json({ error: 'Invalid month key. Use YYYY-MM.' });
  req.monthKey = monthKey;
  next();
});

router.get('/:monthKey', (req, res) => {
  const row = selectOne.get(req.monthKey);
  if (!row) return res.status(404).json({ error: 'Budget not found.' });
  res.json(toBudgetApi(row));
});

router.put('/:monthKey', (req, res) => {
  const { errors, value } = validateBudget(req.body);
  if (!value) return res.status(400).json({ error: 'Validation failed.', details: errors });
  upsert.run(req.monthKey, value.amountPaise);
  res.json(toBudgetApi(selectOne.get(req.monthKey)));
});

export default router;
