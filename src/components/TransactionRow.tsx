import type { Transaction } from '../services/transactions'
import { shortId } from '../utils/money'

export default function TransactionRow({ tx }: { tx: Transaction }) {
  const title = tx.type === 'transfer' ? 'Transfer' : 'Exchange'

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-slate-500">{String(tx.created_at ?? '')}</div>
        <div className="text-xs text-slate-500">
          From: {tx.from_username || shortId(tx.from_account_id)} ({shortId(tx.from_account_id)}) to {tx.to_username || shortId(tx.to_account_id)} ({shortId(tx.to_account_id)})
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold">{tx.amount} {tx.currency}</div>
        {tx.type === 'exchange' && tx.rate && tx.converted_amount && (
          <div className="text-xs text-slate-500">Rate {tx.rate} → {tx.converted_amount}</div>
        )}
      </div>
    </div>
  )
}
