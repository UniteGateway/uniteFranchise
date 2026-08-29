/**
 * Frontend API client.
 *
 * Every request goes through the Express API, which holds the Supabase secret key. No
 * Supabase credentials are shipped to the browser at all, so there is nothing in the
 * bundle that could be used to reach the database directly.
 *
 * Tokens live in localStorage. That is the same trade-off supabase-js makes by default:
 * it survives a page reload, at the cost of being readable by script running on the
 * page. Moving to httpOnly cookies would need the API to set them and would break the
 * plain `Authorization: Bearer` contract the routes use today.
 */

const ACCESS_TOKEN_KEY = "unite.accessToken";
const REFRESH_TOKEN_KEY = "unite.refreshToken";

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: unknown;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, error: ApiErrorShape) {
    super(error.message);
    this.name = "ApiError";
    this.status = status;
    this.code = error.code;
    this.details = error.details;
  }
}

export const tokenStore = {
  get access() {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  set(accessToken: string | null, refreshToken?: string | null) {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    else localStorage.removeItem(ACCESS_TOKEN_KEY);

    if (refreshToken !== undefined) {
      if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      else localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  },
  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
};

// Listeners notified when the session is lost, so the UI can return to the login screen.
type SessionExpiredHandler = () => void;
const sessionExpiredHandlers = new Set<SessionExpiredHandler>();

export function onSessionExpired(handler: SessionExpiredHandler): () => void {
  sessionExpiredHandlers.add(handler);
  // Braces matter: Set.delete returns a boolean, and React rejects a cleanup function
  // that returns anything.
  return () => {
    sessionExpiredHandlers.delete(handler);
  };
}

function notifySessionExpired() {
  tokenStore.clear();
  sessionExpiredHandlers.forEach((handler) => handler());
}

// A single in-flight refresh shared by every request that hits a 401 at once, so a burst
// of parallel calls produces one refresh rather than one per call.
let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  const refreshToken = tokenStore.refresh;
  if (!refreshToken) return false;

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const response = await fetch("/api/auth/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken })
        });

        if (!response.ok) return false;

        const payload = await response.json();
        if (!payload?.data?.accessToken) return false;

        tokenStore.set(payload.data.accessToken, payload.data.refreshToken ?? refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        // Cleared on the next tick so concurrent callers all observe this attempt.
        setTimeout(() => {
          refreshInFlight = null;
        }, 0);
      }
    })();
  }

  return refreshInFlight;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Set for endpoints that are public, so a missing token is not treated as an error. */
  anonymous?: boolean;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, anonymous = false, signal } = options;

  const send = async (): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const token = tokenStore.access;
    if (token && !anonymous) headers.Authorization = `Bearer ${token}`;

    return fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal
    });
  };

  let response = await send();

  // One retry after a successful refresh. A 401 that survives that (or that arrives
  // with no refresh token at all) means the session is gone — drop the stored tokens
  // so the shell returns to login instead of retrying forever with a dead JWT.
  if (response.status === 401 && !anonymous) {
    if (tokenStore.refresh) {
      const refreshed = await refreshSession();
      if (refreshed) {
        response = await send();
      }
    }
    if (response.status === 401) {
      notifySessionExpired();
    }
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.error ?? {
        code: "REQUEST_FAILED",
        message: `Request failed with status ${response.status}`
      }
    );
  }

  return payload as T;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: { total: number; page: number; limit: number; pages: number };
  count?: number;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method">) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method">) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method">) =>
    request<T>(path, { ...options, method: "PUT", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "DELETE" })
};
