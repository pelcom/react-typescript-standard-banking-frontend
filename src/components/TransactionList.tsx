import { useState } from "react";
import type { Transaction } from "../services/transactions";
import { fmtMoney, shortId } from "../utils/money";
import TransactionReceiptModal from "./TransactionReceiptModal";

export default function TransactionList({ items }: { items: Transaction[] }) {
  const [selected, setSelected] = useState<Transaction | null>(null);

  const getTypeLabel = (t: Transaction) => {
    if (t.type === "exchange") return "exchange";
    if (t.metadata) {
      try {
        const parsed = typeof t.metadata === "string" ? JSON.parse(t.metadata) : t.metadata;
        if (parsed?.opening_balance === "true") return "opening balance";
      } catch {
        return "transfer";
      }
    }
    return "transfer";
  };

  if (!items.length) {
    return <div className="text-sm text-slate-600">No transactions yet.</div>;
  }
  return (
    <>
      <div className="divide-y divide-slate-200">
        {items.map((t) => (
          <button
            key={t.id}
            type="button"
            className="w-full text-left py-3 flex items-start justify-between gap-4 hover:bg-slate-50"
            onClick={() => setSelected(t)}
          >
            <div>
              <div className="text-sm font-semibold flex items-center gap-2">
                <span className="capitalize">{getTypeLabel(t)}</span>
                <span className="text-xs text-slate-500">#{shortId(t.id)}</span>
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {new Date(t.created_at).toLocaleString()}
                {t.type === "exchange" && t.rate ? (
                  <span className="ml-2">Rate: {t.rate}</span>
                ) : null}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                From: {t.from_username || shortId(t.from_account_id)} ({shortId(t.from_account_id)}) to {t.to_username || shortId(t.to_account_id)} (
                {shortId(t.to_account_id)})
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold">{fmtMoney(t.amount, t.currency)}</div>
              {t.type === "exchange" && t.converted_amount ? (
                <div className="text-xs text-slate-600 mt-1">Converted: {fmtMoney(t.converted_amount, t.to_currency)}</div>
              ) : null}
              <div className="text-xs text-slate-500 mt-1">{t.status}</div>
            </div>
          </button>
        ))}
      </div>
      <TransactionReceiptModal open={!!selected} transaction={selected} onClose={() => setSelected(null)} />
    </>
  );
}
