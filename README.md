# SpendWise

> **Track smarter. Spend better.**

SpendWise is a personal expense tracker with a polished financial dashboard. This is the **V1.0 baseline**: a simple, single-user app designed to be easy to understand and extend.

## Features

- **Dashboard** – monthly total, transaction count, average expense, top category, 6‑month spending trend (bar chart), category breakdown (doughnut chart) and recent transactions. All figures are computed from stored expenses.
- **Expense management** – add, view, edit and delete expenses (with confirmation); the dashboard refreshes automatically.
- **Categories** – Food & Dining, Transportation, Shopping, Bills & Utilities, Health, Entertainment, Education, Other, each with an icon and colour.
- **Transactions page** – newest-first table with edit/delete actions and an empty state.
- **Persistence** – SQLite storage, auto-initialised; amounts stored as integer paise and shown in INR (`en-IN`).
- **UX** – responsive layout, toast notifications, loading/empty/error states, accessible forms.

## Technology stack

| Layer    | Tech                                                                  |
| -------- | --------------------------------------------------------------------- |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui-style components (Radix), Lucide icons, Recharts |
| Backend  | Node.js, Express, built-in `node:sqlite`, REST API                    |

## Agentic development

This project is developed using the Codemie CLI. The agentic SDLC workflow is reusable and dynamic: it derives the work from the current requirements and repository context rather than relying on assumptions or steps hard-coded for one specific user story. The depth of planning, design, testing, and release evidence is adapted to the change's scope and risk. See the [AI-SDLC guide](docs/ai-sdlc/README.md) for the end-to-end flow.

## Prerequisites

- Node.js **22.13+** (developed on v26; uses the built-in `node:sqlite` module, so no native compilation is needed)
- npm 10+

## Installation

```cmd
npm install
```

(`npm run install:all` is an alias.) This installs the root, `client` and `server` workspaces.

## Running

```cmd
npm run dev
```

Starts the API on <http://127.0.0.1:3001> and the Vite dev server on **<http://127.0.0.1:5173>** (open this one). Vite proxies `/api` to the backend, so no CORS setup is needed. Both servers bind to localhost only.

> If PowerShell blocks `npm`, use `npm.cmd` instead (or run from Command Prompt).

### Optional sample data

```cmd
npm run seed
```

Inserts demonstration expenses **only when the database is empty**; it never runs automatically. Use `npm run seed --workspace server -- --force` to add them anyway.

### Build and run locally

```cmd
npm run build
npm start
```

`npm start` serves the built frontend and API together at **<http://127.0.0.1:3001>**.

### Configuration (optional environment variables)

| Variable       | Default                      | Purpose                    |
| -------------- | ---------------------------- | -------------------------- |
| `PORT`         | `3001`                       | API / production port      |
| `HOST`         | `127.0.0.1`                  | Bind address               |
| `SPENDWISE_DB` | `server/data/spendwise.db`   | SQLite database file path  |

## API endpoints

| Method | Endpoint             | Description                      |
| ------ | -------------------- | -------------------------------- |
| GET    | `/api/health`        | Health check                     |
| GET    | `/api/expenses`      | List expenses (newest first)     |
| GET    | `/api/expenses/:id`  | Get one expense                  |
| POST   | `/api/expenses`      | Create an expense (`201`)        |
| PUT    | `/api/expenses/:id`  | Update an expense                |
| DELETE | `/api/expenses/:id`  | Delete an expense (`204`)        |
| GET    | `/api/categories`    | List categories (name/colour/icon) |

Expense payload:

```json
{ "title": "Lunch", "amount": 250.5, "category": "Food & Dining", "expenseDate": "2026-01-31", "notes": "optional" }
```

Validation rules: non-empty title; positive amount with at most two decimals; a supported category; a valid `YYYY-MM-DD` date. Errors return `400` with `{ "error", "details" }`; invalid IDs return `400`; unknown IDs return `404`.

## Project structure

```
SpendWise-ExpenseTracker/
├── client/                 # React + Vite + TypeScript frontend
│   └── src/
│       ├── components/     # Layout, tables, dialogs, badges
│       │   └── ui/         # Button, dialog, form primitives
│       ├── context/        # Shared expense state
│       ├── lib/            # Formatting and category helpers
│       ├── pages/          # Overview, Transactions, Categories
│       ├── services/       # API client
│       └── types/          # Shared TypeScript types
├── server/                 # Express + SQLite backend
│   └── src/
│       ├── routes/         # Expense routes
│       ├── app.js          # Express app
│       ├── categories.js   # Supported categories
│       ├── db.js           # Database initialisation
│       ├── index.js        # Server entry point
│       ├── seed.js         # Optional sample data
│       └── validation.js   # Request validation
├── docs/
│   └── ai-sdlc/            # Reusable agentic SDLC guide and work-item evidence
├── .gitignore
├── package.json            # Root scripts (npm workspaces)
└── README.md
```
