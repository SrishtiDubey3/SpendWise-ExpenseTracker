import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Use an isolated temporary database so tests never touch server/data/spendwise.db.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spendwise-test-'));
process.env.SPENDWISE_DB = path.join(tmpDir, 'test.db');

const { default: app } = await import('../src/app.js');

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      base = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  // Best-effort: on Windows the SQLite handle may still be open, so the OS temp cleanup handles the rest.
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
    /* ignore: temp directory is removed by the OS later */
  }
});

const put = (monthKey, body) =>
  fetch(`${base}/api/budgets/${monthKey}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const get = (monthKey) => fetch(`${base}/api/budgets/${monthKey}`);

test('GET returns 404 when no budget is configured for the month', async () => {
  const res = await get('2030-01');
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: 'Budget not found.' });
});

test('PUT creates a budget and GET returns the persisted value in rupees', async () => {
  const res = await put('2030-02', { amount: 10000.5 });
  assert.equal(res.status, 200);
  const saved = await res.json();
  assert.equal(saved.monthKey, '2030-02');
  assert.equal(saved.amount, 10000.5);

  const fetched = await get('2030-02');
  assert.equal(fetched.status, 200);
  assert.equal((await fetched.json()).amount, 10000.5);
});

test('PUT on an existing month updates the amount (upsert)', async () => {
  await put('2030-03', { amount: 5000 });
  const res = await put('2030-03', { amount: '7500.25' });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).amount, 7500.25);
  assert.equal((await (await get('2030-03')).json()).amount, 7500.25);
});

test('budgets for different months do not collide', async () => {
  await put('2030-04', { amount: 1000 });
  await put('2030-05', { amount: 2000 });
  assert.equal((await (await get('2030-04')).json()).amount, 1000);
  assert.equal((await (await get('2030-05')).json()).amount, 2000);
  assert.equal((await get('2030-06')).status, 404);
});

test('PUT rejects empty, zero, negative, non-numeric and over-precise amounts with 400', async () => {
  const invalid = [{}, { amount: '' }, { amount: 0 }, { amount: -1 }, { amount: 'abc' }, { amount: 10.123 }, { amount: null }];
  for (const body of invalid) {
    const res = await put('2030-07', body);
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(body)}`);
    const json = await res.json();
    assert.equal(json.error, 'Validation failed.');
    assert.ok(json.details.amount);
  }
  assert.equal((await get('2030-07')).status, 404, 'invalid budget must not be saved');
});

test('PUT rejects amounts above the supported maximum', async () => {
  const res = await put('2030-08', { amount: 100_000_001 });
  assert.equal(res.status, 400);
});

test('invalid month keys return 400 on GET and PUT', async () => {
  for (const key of ['2030-13', '2030-00', '2030', '30-01', 'abcd-ef']) {
    assert.equal((await get(key)).status, 400, `GET ${key}`);
    assert.equal((await put(key, { amount: 100 })).status, 400, `PUT ${key}`);
  }
});

test('stores money as integer paise (no floating-point drift)', async () => {
  await put('2030-09', { amount: 0.1 });
  const { DatabaseSync } = await import('node:sqlite');
  const raw = new DatabaseSync(process.env.SPENDWISE_DB, { readOnly: true });
  const row = raw.prepare('SELECT amount_paise FROM budgets WHERE month_key = ?').get('2030-09');
  raw.close();
  assert.equal(row.amount_paise, 10);
});
