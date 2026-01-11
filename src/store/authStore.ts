import { create } from "zustand";

type User = {
  id: string;
  username: string;
  email: string;
};

type AuthState = {
  token: string | null;
  user: User | null;
  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  logout: () => void;
};

const KEY = "goldmedialab_token";

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem(KEY),
  user: null,
  setToken: (token) => {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
    set({ token });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    localStorage.removeItem(KEY);
    set({ token: null, user: null });
  }
}));

export type { User };
