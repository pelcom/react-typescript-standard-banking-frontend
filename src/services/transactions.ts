import { apiRequest } from "../api/client";

export type TransactionType = "transfer" | "exchange";

export type Transaction = {
  id: string;
  user_id: string;
  username?: string;
  type: TransactionType;
  status: string;
  amount: string;
  currency: string;
  from_account_id: string;
  to_account_id: string;
  from_username?: string;
  to_username?: string;
  exchange_rate_id: string;
  rate: string;
  converted_amount: string;
  from_currency: string;
  to_currency: string;
  metadata: any;
  created_at: string;
};

export async function listTransactions(token: string, params: { type?: TransactionType; page?: number; limit?: number }) {
  return apiRequest<Transaction[]>({ path: "/transactions", method: "GET", token, query: params });
}

export async function transfer(token: string, payload: {
  from_account_id: string;
  to_account_id?: string;
  to_username?: string;
  to_email?: string;
  amount: string;
  confirm: boolean;
  client_request_id?: string;
}) {
  return apiRequest<{ transaction_id: string }>({ path: "/transactions/transfer", method: "POST", token, body: payload });
}

export async function exchangeQuote(token: string, payload: {
  from_account_id: string;
  to_account_id: string;
  amount: string;
}) {
  return apiRequest<{ quote_id: string; rate: string; converted_amount: string; expires_at: string }>({
    path: "/transactions/exchange/quote",
    method: "POST",
    token,
    body: payload
  });
}

export async function exchange(token: string, payload: {
  from_account_id: string;
  to_account_id: string;
  amount: string;
  confirm: boolean;
  quote_id?: string;
  quoted_rate?: string;
  client_request_id?: string;
}) {
  return apiRequest<{ transaction_id: string }>({ path: "/transactions/exchange", method: "POST", token, body: payload });
}
