import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Account } from "../services/accounts";
import { transfer as transferApi } from "../services/transactions";
import { getUserByEmail, getUserByUsername } from "../services/users";
import { useAuthStore } from "../store/authStore";
import { isValidMoneyAmount } from "../utils/money";
import ConfirmDialog from "./ConfirmDialog";

type RecipientMode = "email" | "username" | "account";

export default function TransferForm({ accounts }: { accounts: Account[] }) {
  const token = useAuthStore((s) => s.token)!;
  const qc = useQueryClient();

  const userAccounts = useMemo(
    () => accounts.filter((a) => !a.is_system),
    [accounts]
  );
  const [fromAccountID, setFromAccountID] = useState(userAccounts[0]?.id ?? "");
  const [recipientMode, setRecipientMode] = useState<RecipientMode>("email");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [lookupResult, setLookupResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload: any) => transferApi(token, payload),
    onSuccess: () => {
      setRecipient("");
      setAmount("");
      setLookupResult(null);
      qc.invalidateQueries({ queryKey: ["accounts"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });

  async function lookup() {
    setError(null);
    setLookupResult(null);
    try {
      if (recipientMode === "email") {
        const u = await getUserByEmail(token, recipient.trim());
        setLookupResult(`Found: ${u.username} (${u.email})`);
      } else if (recipientMode === "username") {
        const u = await getUserByUsername(token, recipient.trim());
        setLookupResult(`Found: ${u.username} (${u.email})`);
      } else {
        setLookupResult("Account ID mode: lookup not needed");
      }
    } catch (e: any) {
      setError(e?.message || "lookup failed");
    }
  }

  function validate(): string | null {
    if (!fromAccountID) return "Select a source account";
    if (!recipient.trim()) return "Recipient is required";
    if (!isValidMoneyAmount(amount))
      return "Amount must be a positive number with up to 2 decimals";
    return null;
  }

  async function doSubmit() {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError(null);
    const client_request_id = crypto.randomUUID();
    const base = {
      from_account_id: fromAccountID,
      amount: amount.trim(),
      confirm: true,
      client_request_id,
    };

    const payload =
      recipientMode === "email"
        ? { ...base, to_email: recipient.trim() }
        : recipientMode === "username"
        ? { ...base, to_username: recipient.trim() }
        : { ...base, to_account_id: recipient.trim() };

    await mutation.mutateAsync(payload);
  }

  const fromAccount = userAccounts.find((a) => a.id === fromAccountID);
  const recipientSummary = recipient.trim()
    ? recipientMode === "email"
      ? ` ${recipient.trim()}`
      : recipientMode === "username"
      ? ` ${recipient.trim()}`
      : `account ${recipient.trim()}`
    : "recipient";

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">Transfer</h2>
          <p className="text-sm text-slate-600 mt-1">
            Send funds to another user (same currency).
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4">
        <div>
          <div className="label">From account</div>
          <select
            className="input"
            value={fromAccountID}
            onChange={(e) => setFromAccountID(e.target.value)}
          >
            <option value="">Select Source</option>
            {userAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.currency} • Balance {a.balance}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <div className="label">Recipient type</div>
            <select
              className="input"
              value={recipientMode}
              onChange={(e) =>
                setRecipientMode(e.target.value as RecipientMode)
              }
            >
              <option value="email">Email</option>
              <option value="username">Username</option>
              <option value="account">Account ID</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <div className="label">Recipient</div>
            <div className="flex gap-2">
              <input
                className="input"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder={
                  recipientMode === "email"
                    ? "recipient@example.com"
                    : recipientMode === "username"
                    ? "recipientusername"
                    : "recipient-account-id"
                }
              />
              <button
                type="button"
                className="btn"
                onClick={lookup}
                disabled={!recipient.trim() || mutation.isPending}
              >
                Lookup
              </button>
            </div>
            {lookupResult && (
              <div className="text-xs text-slate-600 mt-1">{lookupResult}</div>
            )}
          </div>
        </div>

        <div>
          <div className="label">Amount ({fromAccount?.currency ?? ""})</div>
          <input
            className="input"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
          <div className="text-xs text-slate-500 mt-1">
            2 decimal places max.
          </div>
        </div>

        {error && <div className="error">{error}</div>}
        {mutation.isError && (
          <div className="error">
            {(mutation.error as any)?.message || "transfer failed"}
          </div>
        )}
        {mutation.isSuccess && (
          <div className="text-xs text-green-700">
            Transfer submitted successfully.
          </div>
        )}

        <div className="flex justify-end">
          <button
            className="btn btn-primary"
            disabled={mutation.isPending}
            onClick={() => {
              const v = validate();
              if (v) setError(v);
              else setConfirmOpen(true);
            }}
          >
            {mutation.isPending ? "Processing…" : "Transfer"}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm transfer"
        description={`Transfer ${amount || "0.00"} ${
          fromAccount?.currency ?? ""
        } from your account to ${recipientSummary}?`}
        confirmText="Yes, transfer"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setConfirmOpen(false);
          await doSubmit();
        }}
      />
    </div>
  );
}
