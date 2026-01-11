import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Account } from "../services/accounts";
import { exchange, exchangeQuote } from "../services/transactions";
import { useAuthStore } from "../store/authStore";
import { isValidMoneyAmount } from "../utils/money";
import ConfirmDialog from "./ConfirmDialog";

export default function ExchangeForm({ accounts }: { accounts: Account[] }) {
  const token = useAuthStore((s) => s.token)!;
  const qc = useQueryClient();

  const userAccounts = useMemo(() => accounts.filter((a) => !a.is_system), [accounts]);
  const usd = userAccounts.find((a) => a.currency === "USD")?.id ?? "";
  const eur = userAccounts.find((a) => a.currency === "EUR")?.id ?? "";

  const [fromAccountID, setFromAccountID] = useState(usd || eur || "");
  const [toAccountID, setToAccountID] = useState(fromAccountID === usd ? eur : usd);
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<{ quote_id: string; rate: string; converted_amount: string; expires_at: string } | null>(null);
  const [quoteCountdown, setQuoteCountdown] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!userAccounts.length) return;
    const preferredFrom = usd || eur || "";
    const preferredTo = preferredFrom === usd ? eur : usd;
    const validFrom = userAccounts.some((a) => a.id === fromAccountID);
    const validTo = userAccounts.some((a) => a.id === toAccountID);
    let nextFrom = validFrom ? fromAccountID : preferredFrom;
    let nextTo = validTo ? toAccountID : preferredTo;

    if (nextFrom && nextTo && nextFrom === nextTo) {
      const from = userAccounts.find((a) => a.id === nextFrom);
      const desired = from?.currency === "USD" ? eur : usd;
      if (desired) nextTo = desired;
    }

    const changedFrom = nextFrom && nextFrom !== fromAccountID;
    const changedTo = nextTo && nextTo !== toAccountID;
    if (changedFrom) setFromAccountID(nextFrom);
    if (changedTo) setToAccountID(nextTo);
    if (changedFrom || changedTo) setQuote(null);
  }, [fromAccountID, toAccountID, eur, usd, userAccounts]);

  useEffect(() => {
    if (!quote?.expires_at) {
      setQuoteCountdown("");
      return;
    }
    const expiresAtMs = new Date(quote.expires_at).getTime();
    const tick = () => {
      const remainingMs = expiresAtMs - Date.now();
      if (remainingMs <= 0) {
        setQuoteCountdown("expired");
        return;
      }
      const totalSeconds = Math.ceil(remainingMs / 1000);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      setQuoteCountdown(`${minutes}:${String(seconds).padStart(2, "0")}`);
    };
    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [quote?.expires_at]);

  const quoteMutation = useMutation({
    mutationFn: () =>
      exchangeQuote(token, {
        from_account_id: fromAccountID,
        to_account_id: toAccountID,
        amount: amount.trim()
      }),
    onSuccess: (q) => {
      setQuote(q);
    }
  });

  const exchangeMutation = useMutation({
    mutationFn: (payload: any) => exchange(token, payload),
    onSuccess: () => {
      setAmount("");
      setQuote(null);
      qc.invalidateQueries({ queryKey: ["accounts"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    }
  });

  function validate(): string | null {
    if (!fromAccountID || !toAccountID) return "Select source and destination accounts";
    if (fromAccountID === toAccountID) return "Source and destination must be different";
    if (!isValidMoneyAmount(amount)) return "Amount must be a positive number with up to 2 decimals";
    return null;
  }

  async function refreshQuote() {
    const v = validate();
    if (v) {
      setError(v);
      setQuote(null);
      return;
    }
    setError(null);
    setQuote(null);
    await quoteMutation.mutateAsync();
  }

  async function doSubmit() {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    if (!quote) {
      setError("Please generate a quote first");
      return;
    }
    setError(null);
    const client_request_id = crypto.randomUUID();
    await exchangeMutation.mutateAsync({
      from_account_id: fromAccountID,
      to_account_id: toAccountID,
      amount: amount.trim(),
      confirm: true,
      quote_id: quote.quote_id,
      client_request_id
    });
  }

  const fromAccount = userAccounts.find((a) => a.id === fromAccountID);
  const toAccount = userAccounts.find((a) => a.id === toAccountID);

  return (
    <div className="card p-5">
      <div>
        <h2 className="text-base font-semibold">Exchange</h2>
        <p className="text-sm text-slate-600 mt-1">Convert between your USD and EUR wallets.</p>
      </div>

      <div className="mt-4 grid gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="label">From</div>
            <select
              className="input"
              value={fromAccountID}
              onChange={(e) => {
                const nextFrom = e.target.value;
                const from = userAccounts.find((a) => a.id === nextFrom);
                const desiredTo = from?.currency === "USD" ? eur : usd;
                setFromAccountID(nextFrom);
                if (desiredTo && desiredTo !== toAccountID) {
                  setToAccountID(desiredTo);
                }
                setQuote(null);
              }}
            >
              {userAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.currency} • Balance {a.balance}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="label">To</div>
            <select
              className="input"
              value={toAccountID}
              onChange={(e) => {
                const nextTo = e.target.value;
                const to = userAccounts.find((a) => a.id === nextTo);
                const desiredFrom = to?.currency === "USD" ? eur : usd;
                setToAccountID(nextTo);
                if (desiredFrom && desiredFrom !== fromAccountID) {
                  setFromAccountID(desiredFrom);
                }
                setQuote(null);
              }}
            >
              {userAccounts
                .filter((a) => a.id !== fromAccountID)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.currency} • Balance {a.balance}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div>
          <div className="label">Amount ({fromAccount?.currency ?? ""})</div>
          <input
            className="input"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setQuote(null);
            }}
            placeholder="0.00"
          />
          <div className="text-xs text-slate-500 mt-1">2 decimal places max.</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" disabled={quoteMutation.isPending || exchangeMutation.isPending} onClick={refreshQuote}>
            {quoteMutation.isPending ? "Quoting…" : "Get quote"}
          </button>
          {quote && (
            <div className="text-sm text-slate-700">
              Rate: <span className="font-semibold">{quote.rate}</span> • You get{" "}
              <span className="font-semibold">
                {quote.converted_amount} {toAccount?.currency}
              </span>
              <span className="ml-2 text-xs text-slate-500">
                (expires {quoteCountdown || new Date(quote.expires_at).toLocaleTimeString()})
              </span>
            </div>
          )}
        </div>

        {error && <div className="error">{error}</div>}
        {quoteMutation.isError && <div className="error">{(quoteMutation.error as any)?.message || "quote failed"}</div>}
        {exchangeMutation.isError && <div className="error">{(exchangeMutation.error as any)?.message || "exchange failed"}</div>}
        {exchangeMutation.isSuccess && <div className="text-xs text-green-700">Exchange submitted successfully.</div>}

        <div className="flex justify-end">
          <button
            className="btn btn-primary"
            disabled={!quote || exchangeMutation.isPending}
            onClick={() => {
              const v = validate();
              if (v) setError(v);
              else if (!quote) setError("Please generate a quote first");
              else setConfirmOpen(true);
            }}
          >
            {exchangeMutation.isPending ? "Processing…" : "Exchange"}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm exchange"
        description={`Exchange ${amount || "0.00"} ${fromAccount?.currency ?? ""} into ${quote?.converted_amount || "0.00"} ${toAccount?.currency ?? ""}?`}
        confirmText="Yes, exchange"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setConfirmOpen(false);
          await doSubmit();
        }}
      />
    </div>
  );
}
