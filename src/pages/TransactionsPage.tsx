import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listTransactions, type TransactionType } from "../services/transactions";
import { useAuthStore } from "../store/authStore";
import Loading from "../components/Loading";
import TransactionList from "../components/TransactionList";

export default function TransactionsPage() {
  const token = useAuthStore((s) => s.token)!;
  const [type, setType] = useState<TransactionType | "">("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const queryKey = useMemo(() => ["transactions", { type, page, limit }], [type, page, limit]);

  const txQ = useQuery({
    queryKey,
    queryFn: () => listTransactions(token, { type: type || undefined, page, limit })
  });

  const items = txQ.data ?? [];
  const canNext = items.length === limit;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Transactions</h1>
        <p className="text-sm text-slate-600 mt-1">Filter by type and page through history.</p>
      </div>

      <div className="card p-5">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end sm:justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
            <div>
              <div className="label">Type</div>
              <select
                className="input"
                value={type}
                onChange={(e) => {
                  setType(e.target.value as any);
                  setPage(1);
                }}
              >
                <option value="">All</option>
                <option value="transfer">Transfer</option>
                <option value="exchange">Exchange</option>
              </select>
            </div>
            <div>
              <div className="label">Per page</div>
              <select
                className="input"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
            <div>
              <div className="label">Page</div>
              <div className="flex gap-2">
                <button className="btn" disabled={page <= 1 || txQ.isLoading} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Prev
                </button>
                <div className="input flex items-center justify-center">{page}</div>
                <button className="btn" disabled={!canNext || txQ.isLoading} onClick={() => setPage((p) => p + 1)}>
                  Next
                </button>
              </div>
              <div className="text-xs text-slate-500 mt-1">Next is enabled when results fill the page.</div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          {txQ.isLoading ? (
            <Loading />
          ) : txQ.isError ? (
            <div className="error">{(txQ.error as any)?.message || "Unable to load transactions"}</div>
          ) : (
            <TransactionList items={items} />
          )}
        </div>
      </div>
    </div>
  );
}
