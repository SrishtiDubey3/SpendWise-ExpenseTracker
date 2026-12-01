import db from './db.js';

// Optional demo data. Run explicitly with `npm run seed`; never runs automatically.
const existing = db.prepare('SELECT COUNT(*) AS n FROM expenses').get().n;
if (existing > 0 && !process.argv.includes('--force')) {
  console.log(`Database already contains ${existing} expense(s). Seed skipped (use --force to add anyway).`);
  process.exit(0);
}

const samples = [
  ['Grocery shopping', 2450.5, 'Food & Dining', 0, 'Weekly groceries'],
  ['Lunch with team', 680, 'Food & Dining', 2, ''],
  ['Metro card recharge', 500, 'Transportation', 3, ''],
  ['Electricity bill', 1840, 'Bills & Utilities', 5, 'Monthly bill'],
  ['Running shoes', 3299, 'Shopping', 7, ''],
  ['Movie night', 750, 'Entertainment', 9, 'Tickets and snacks'],
  ['Online course', 1499, 'Education', 12, 'TypeScript masterclass'],
  ['Pharmacy', 420.75, 'Health', 14, ''],
  ['Cab to airport', 920, 'Transportation', 20, ''],
  ['Internet bill', 999, 'Bills & Utilities', 35, ''],
  ['Dinner out', 1850, 'Food & Dining', 40, ''],
  ['Headphones', 4999, 'Shopping', 48, ''],
  ['Doctor consultation', 800, 'Health', 62, ''],
  ['Concert tickets', 2500, 'Entertainment', 75, ''],
  ['Books', 1250, 'Education', 90, ''],
  ['Fuel', 2100, 'Transportation', 105, ''],
  ['Gift for friend', 1500, 'Other', 120, ''],
  ['Groceries', 3120, 'Food & Dining', 140, ''],
  ['Water bill', 450, 'Bills & Utilities', 160, ''],
];

function isoDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const insert = db.prepare(
  'INSERT INTO expenses (title, amount_paise, category, expense_date, notes) VALUES (?, ?, ?, ?, ?)',
);
db.exec('BEGIN');
try {
  for (const [title, amount, category, daysAgo, notes] of samples) {
    insert.run(title, Math.round(amount * 100), category, isoDaysAgo(daysAgo), notes);
  }
  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}
console.log(`Seeded ${samples.length} sample expenses.`);
