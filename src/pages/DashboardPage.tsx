import { useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listAccounts, selfCheck } from "../services/accounts";
import { listTransactions } from "../services/transactions";
import { useAuthStore } from "../store/authStore";
import Loading from "../components/Loading";
import TransactionList from "../components/TransactionList";
import TransferForm from "../components/TransferForm";
import ExchangeForm from "../components/ExchangeForm";
import { fmtMoney } from "../utils/money";
import { getBaseURL } from "../api/client";

export default function DashboardPage() {
  const token = useAuthStore((s) => s.token)!;
  const qc = useQueryClient();

  const accountsQ = useQuery({
    queryKey: ["accounts"],
    queryFn: () => listAccounts(token)
  });

  const lastTxQ = useQuery({
    queryKey: ["transactions", { page: 1, limit: 5 }],
    queryFn: () => listTransactions(token, { page: 1, limit: 5 }),
    staleTime: 10_000
  });

  const selfCheckQ = useQuery({
    queryKey: ["self-check"],
    queryFn: () => selfCheck(token),
    staleTime: 10_000
  });

  useEffect(() => {
    // Real-time balance updates (nice-to-have in spec)
    const base = getBaseURL();
    const u = new URL(base);
    const wsProto = u.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProto}//${u.host}/ws/balances?token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        const accountId = msg?.account_id;
        const balance = msg?.balance;
        if (!accountId || typeof balance !== "string") return;
        qc.setQueryData<any[]>(["accounts"], (prev) => {
          if (!prev) return prev;
          return prev.map((a) => (a.id === accountId ? { ...a, balance } : a));
        });
      } catch {
        // ignore
      }
    };

    return () => {
      ws.close();
    };
  }, [qc, token]);

  const accounts = useMemo(() => accountsQ.data ?? [], [accountsQ.data]);
  const userAccounts = useMemo(() => accounts.filter((a: any) => !a.is_system), [accounts]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">Balances, recent activity, and quick actions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="text-base font-semibold">Your accounts</h2>
          <div className="mt-3">
            {accountsQ.isLoading ? (
              <Loading />
            ) : accountsQ.isError ? (
              <div className="error">{(accountsQ.error as any)?.message || "Unable to load accounts"}</div>
            ) : (
              <div className="grid gap-3">
                {userAccounts.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                    <div>
                      <div className="text-sm font-semibold">{a.currency}</div>
                      <div className="text-xs text-slate-500">Account {a.id.slice(0, 8)}…</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{fmtMoney(a.balance, a.currency)}</div>
                      {a.difference !== "0.00" ? (
                        <div className="text-xs text-amber-700">diff {a.difference}</div>
                      ) : (
                        <div className="text-xs text-slate-500">in sync</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold">Self-check (ledger vs balances)</h2>
          <p className="text-sm text-slate-600 mt-1">Quick reconciliation for your accounts.</p>
          <div className="mt-4">
            {selfCheckQ.isLoading ? (
              <Loading />
            ) : selfCheckQ.isError ? (
              <div className="error">{(selfCheckQ.error as any)?.message || "Unable to run self-check"}</div>
            ) : (
              <div className="space-y-2">
                {(selfCheckQ.data ?? []).map((r: any) => (
                  <div key={r.account_id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                    <div>
                      <div className="text-sm font-semibold">{r.currency}</div>
                      <div className="text-xs text-slate-500">{r.account_id.slice(0, 8)}…</div>
                    </div>
                    <div className="text-right text-xs text-slate-600">
                      <div>acct {r.account_balance}</div>
                      <div>ledger {r.ledger_sum}</div>
                      <div className={r.difference !== "0.00" ? "text-amber-700 font-medium" : "text-slate-500"}>
                        diff {r.difference}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TransferForm accounts={accounts} />
        <ExchangeForm accounts={accounts} />
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Last 5 transactions</h2>
        </div>
        <div className="mt-3">
          {lastTxQ.isLoading ? (
            <Loading />
          ) : lastTxQ.isError ? (
            <div className="error">{(lastTxQ.error as any)?.message || "Unable to load transactions"}</div>
          ) : (
            <TransactionList items={lastTxQ.data ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
