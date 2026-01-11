import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import { me } from "../services/auth";

function cls(active: boolean) {
  return active
    ? "text-slate-900 font-semibold"
    : "text-slate-500 hover:text-slate-900";
}

export default function Layout() {
  const nav = useNavigate();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    let mounted = true;
    if (!token) {
      setUser(null);
      return;
    }
    me(token)
      .then((u) => {
        if (mounted) setUser(u);
      })
      .catch(() => {
        // token invalid/expired
        logout();
        nav("/login");
      });
    return () => {
      mounted = false;
    };
  }, [token, logout, nav, setUser]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-bold tracking-tight">
            GoldMediaLab Banking
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {token && (
              <>
                <NavLink to="/" className={({ isActive }) => cls(isActive)}>
                  Dashboard
                </NavLink>
                <NavLink to="/transactions" className={({ isActive }) => cls(isActive)}>
                  Transactions
                </NavLink>
              </>
            )}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            {token ? (
              <>
                <span className="hidden sm:inline text-slate-600">{user ? user.email : "…"}</span>
                <button
                  className="btn"
                  onClick={() => {
                    logout();
                    nav("/login");
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="btn" to="/login">
                  Login
                </Link>
                <Link className="btn btn-primary" to="/register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-slate-500">
        <div className="mt-10">Built with React + TypeScript + Tailwind (Vite).</div>
      </footer>
    </div>
  );
}
