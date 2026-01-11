import { apiRequest } from "../api/client";

export type Account = {
  id: string;
  user_id: string;
  currency: "USD" | "EUR" | string;
  balance: string;
  stored_balance: string;
  difference: string;
  is_system: boolean;
  created_at: string;
};

export async function listAccounts(token: string) {
  return apiRequest<Account[]>({ path: "/accounts", method: "GET", token });
}

export async function selfCheck(token: string) {
  return apiRequest<any[]>({ path: "/accounts/self-check", method: "GET", token });
}
