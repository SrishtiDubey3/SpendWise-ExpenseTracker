import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from './categories.js';
import expensesRouter from './routes/expenses.js';
import budgetsRouter from './routes/budgets.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(here, '..', '..', 'client', 'dist');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'spendwise', time: new Date().toISOString() });
});
app.get('/api/categories', (_req, res) => res.json(CATEGORIES));
app.use('/api/expenses', expensesRouter);
app.use('/api/budgets', budgetsRouter);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));

// Serve the built frontend when available (npm run build && npm start).
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON in request body.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body too large.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

export default app;
