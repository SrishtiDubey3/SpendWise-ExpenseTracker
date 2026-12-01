import { getCategoryIcon, softenColor } from '@/lib/categories';
import { useExpenses } from '@/context/ExpensesContext';
import { cn } from '@/lib/utils';

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const { getCategory } = useExpenses();
  const cat = getCategory(name);
  const Icon = getCategoryIcon(cat.icon);
  const color = softenColor(cat.color);
  return (
    <span
      className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border', className)}
      style={{ backgroundColor: `${color}1f`, color, borderColor: `${color}33` }}
      aria-hidden="true"
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

export function CategoryBadge({ name }: { name: string }) {
  const { getCategory } = useExpenses();
  const cat = getCategory(name);
  const Icon = getCategoryIcon(cat.icon);
  const color = softenColor(cat.color);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
      style={{ backgroundColor: `${color}1a`, color, borderColor: `${color}33` }}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {cat.name}
    </span>
  );
}
