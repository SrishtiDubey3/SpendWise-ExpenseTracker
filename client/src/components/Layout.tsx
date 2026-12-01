import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Menu, Plus, ReceiptText, Tags, TrendingUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useExpenses } from '@/context/ExpensesContext';
import { formatLongDate } from '@/lib/format';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ReceiptText, end: false },
  { to: '/categories', label: 'Categories', icon: Tags, end: false },
];

function Brand() {
  return (
    <div className="flex items-center gap-3 px-2">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-mauve to-lavender text-[#1a1419] shadow-[0_8px_24px_-8px_rgba(180,138,171,0.8)]">
        <TrendingUp className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-lg font-semibold leading-tight tracking-tight text-ink">SpendWise</p>
        <p className="text-[11px] text-ink-mute">Track smarter. Spend better.</p>
      </div>
    </div>
  );
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="mt-9 space-y-1.5">
      {nav.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender/70',
              isActive
                ? 'border-lavender/25 bg-gradient-to-r from-mauve/40 via-mauve/15 to-transparent text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                : 'border-transparent text-ink-soft hover:bg-white/[0.05] hover:text-ink',
            )
          }
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

const sidebarSurface =
  'border border-line bg-[#0c0b0e]/95 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl';

export default function Layout() {
  const { openForm } = useExpenses();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen lg:flex lg:gap-2 lg:p-4">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'relative hidden w-64 shrink-0 rounded-[28px] p-5 lg:sticky lg:top-4 lg:block lg:h-[calc(100vh-2rem)]',
          sidebarSurface,
        )}
        style={{
          backgroundImage:
            'radial-gradient(120% 40% at 0% 0%, rgba(180,138,171,0.14), transparent 70%)',
        }}
      >
        <Brand />
        <NavItems />
        <p className="absolute bottom-5 left-7 text-xs text-ink-mute">SpendWise v1.0</p>
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside className={cn('relative m-3 h-[calc(100%-1.5rem)] w-64 rounded-[28px] p-5', sidebarSurface)}>
            <button
              className="absolute right-3 top-3 rounded-lg p-1.5 text-ink-mute hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender/70"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <Brand />
            <NavItems onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-line bg-base/70 backdrop-blur-xl lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">Welcome back 👋</h1>
                <p className="text-xs text-ink-soft sm:text-sm">{formatLongDate(new Date())}</p>
              </div>
            </div>
            <Button onClick={() => openForm()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Add Expense</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
