import { useState } from 'react';
import { Loader2, TriangleAlert } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/format';
import type { Expense } from '@/types';

interface Props {
  expense: Expense | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteExpenseDialog({ expense, onCancel, onConfirm }: Props) {
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={expense !== null} onOpenChange={(open) => !open && !busy && onCancel()}>
      <DialogContent className="max-w-md">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rose-300/20 bg-rose-400/10 text-rose-300">
            <TriangleAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="pr-4">
            <DialogTitle>Delete this expense?</DialogTitle>
            <DialogDescription>
              {expense && (
                <>
                  <span className="font-medium text-ink">{expense.title}</span> (
                  {formatCurrency(expense.amount)}) will be permanently removed. This action cannot be undone.
                </>
              )}
            </DialogDescription>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirm} disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
