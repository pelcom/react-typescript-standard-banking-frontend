import { useMemo } from "react";
import type { Transaction } from "../services/transactions";
import { fmtMoney, shortId } from "../utils/money";

function formatValue(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "n/a";
  const str = String(value).trim();
  return str ? str : "n/a";
}

export default function TransactionReceiptModal(props: {
  open: boolean;
  transaction: Transaction | null;
  onClose: () => void;
}) {
  const { open, transaction, onClose } = props;
  const metadataObj = useMemo(() => {
    if (!transaction?.metadata) return null;
    if (typeof transaction.metadata === "string") {
      try {
        return JSON.parse(transaction.metadata);
      } catch {
        return transaction.metadata;
      }
    }
    return transaction.metadata;
  }, [transaction]);

  const metadataLabel = useMemo(() => {
    if (!metadataObj) return "";
    if (typeof metadataObj === "string") return "metadata";
    if (typeof metadataObj === "object") {
      const meta = metadataObj as Record<string, unknown>;
      if (meta.opening_balance === "true") return "opening balance";
    }
    return "metadata";
  }, [metadataObj]);

  const feeValue = useMemo(() => {
    if (!metadataObj || typeof metadataObj !== "object") return "";
    const meta = metadataObj as Record<string, unknown>;
    const fee = meta.fee ?? meta.fee_amount ?? meta.feeAmount;
    if (fee === null || fee === undefined) return "";
    if (typeof fee === "string" || typeof fee === "number") return String(fee);
    try {
      return JSON.stringify(fee);
    } catch {
      return String(fee);
    }
  }, [metadataObj]);

  if (!open || !transaction) return null;

  const details = [
    { label: "Status", value: formatValue(transaction.status) },
    { label: "Type", value: formatValue(transaction.type) },
    { label: "Time", value: formatValue(new Date(transaction.created_at).toLocaleString()) },
    {
      label: "Amount",
      value: formatValue(
        `${fmtMoney(transaction.amount, transaction.currency)}${metadataLabel ? ` (${metadataLabel})` : ""}`
      )
    },
    {
      label: "Converted amount",
      value: formatValue(transaction.converted_amount ? fmtMoney(transaction.converted_amount, transaction.to_currency) : "")
    },
    { label: "Rate", value: formatValue(transaction.rate) },
    { label: "Fee", value: formatValue(feeValue) },
    {
      label: "From account",
      value: formatValue(
        `${transaction.from_username || shortId(transaction.from_account_id)} (${shortId(transaction.from_account_id)})`
      )
    },
    {
      label: "To account",
      value: formatValue(`${transaction.to_username || shortId(transaction.to_account_id)} (${shortId(transaction.to_account_id)})`)
    },
    { label: "From currency", value: formatValue(transaction.from_currency) },
    { label: "To currency", value: formatValue(transaction.to_currency) },
    { label: "Exchange rate id", value: formatValue(transaction.exchange_rate_id) },
    { label: "User id", value: formatValue(transaction.user_id) },
    { label: "Transaction id", value: formatValue(transaction.id) }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Transaction receipt</h3>
            <p className="text-sm text-slate-600 mt-1">Full details for this transaction.</p>
          </div>
          <button className="btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {details.map((detail) => (
            <div key={detail.label}>
              <div className="text-xs text-slate-500">{detail.label}</div>
              <div className="text-sm text-slate-900 break-words">{detail.value}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
