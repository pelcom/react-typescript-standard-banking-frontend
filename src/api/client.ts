export type ApiError = {
  status: number;
  message: string;
  details?: any;
};

const baseURL = (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8080";

function buildUrl(path: string, query?: Record<string, any>) {
  const url = new URL(path, baseURL);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === "") continue;
      url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

export async function apiRequest<T>(opts: {
  path: string;
  method?: string;
  token?: string | null;
  body?: any;
  query?: Record<string, any>;
}): Promise<T> {
  const res = await fetch(buildUrl(opts.path, opts.query), {
    method: opts.method ?? (opts.body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {})
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });

  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    let details: any;
    try {
      const txt = await res.text();
      // backend uses plain strings via http.Error and also JSON for respondError
      try {
        details = JSON.parse(txt);
        msg = details?.error || details?.message || msg;
      } catch {
        msg = txt || msg;
      }
    } catch {
      // ignore
    }
    const err: ApiError = { status: res.status, message: msg, details };
    throw err;
  }

  // some endpoints may return empty body
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

export function getBaseURL() {
  return baseURL;
}
