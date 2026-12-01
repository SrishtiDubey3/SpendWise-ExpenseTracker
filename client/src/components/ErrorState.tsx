import { CloudOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/Card';

export default function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-rose-400/10 text-rose-300">
        <CloudOff className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">Something went wrong</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-soft">{message}</p>
      <Button className="mt-5" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </Card>
  );
}
