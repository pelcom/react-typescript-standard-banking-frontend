import { apiRequest } from "../api/client";

export type PublicUser = {
  id: string;
  username: string;
  email: string;
  created_at: string;
};

export async function getUserByEmail(token: string, email: string) {
  // backend path parameter includes raw email; encode
  return apiRequest<PublicUser>({ path: `/users/email/${encodeURIComponent(email)}`, method: "GET", token });
}

export async function getUserByUsername(token: string, username: string) {
  return apiRequest<PublicUser>({ path: `/users/username/${encodeURIComponent(username)}`, method: "GET", token });
}

