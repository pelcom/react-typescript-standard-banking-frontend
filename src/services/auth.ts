import { apiRequest } from "../api/client";
import type { User } from "../store/authStore";

export async function register(payload: { username: string; email: string; password: string }) {
  return apiRequest<{ token: string }>({ path: "/auth/register", method: "POST", body: payload });
}

export async function login(payload: { email: string; password: string }) {
  return apiRequest<{ token: string }>({ path: "/auth/login", method: "POST", body: payload });
}

export async function me(token: string) {
  return apiRequest<User>({ path: "/auth/me", method: "GET", token });
}
