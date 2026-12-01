import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('surface rounded-3xl', className)}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
      <div>
        <h3 className="text-base font-semibold tracking-tight text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-ink-mute">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
