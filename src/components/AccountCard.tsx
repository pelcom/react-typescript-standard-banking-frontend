import type { Account } from '../services/accounts'

export default function AccountCard({ account }: { account: Account }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-slate-500">Wallet</div>
          <div className="text-xl font-semibold mt-1">{account.currency}</div>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-500">Balance</div>
          <div className="text-xl font-semibold mt-1">{account.balance}</div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
        <div className="rounded-xl border border-slate-200 p-3">
          <div className="text-slate-500">Stored balance</div>
          <div className="font-medium mt-1">{account.stored_balance}</div>
        </div>
        <div className="rounded-xl border border-slate-200 p-3">
          <div className="text-slate-500">Ledger diff</div>
          <div className="font-medium mt-1">{account.difference}</div>
        </div>
      </div>
      <div className="mt-3 text-xs text-slate-500 break-all">Account ID: {account.id}</div>
    </div>
  )
}
