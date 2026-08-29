import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config/index.js";

// Server-side client. It uses the secret (service_role) key, so it bypasses RLS —
// authorization is enforced by the requireRoles middleware on each route, not by
// policies. This client must never be imported from anything under src/components.
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;

  if (!config.supabaseUrl || !config.supabaseSecretKey) {
    throw Object.assign(
      new Error(
        "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env " +
          "(see .env.example)."
      ),
      { statusCode: 500, code: "SUPABASE_NOT_CONFIGURED" }
    );
  }

  client = createClient(config.supabaseUrl, config.supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    global: { fetch: fetchWithTimeout }
  });

  return client;
}

/**
 * A throwaway client for a single password/refresh exchange.
 *
 * signInWithPassword and refreshSession mutate the client's in-memory auth state, so
 * sharing one client across concurrent requests could let one caller observe another
 * caller's session. Each exchange gets its own client instead.
 */
export function createAuthClient(): SupabaseClient {
  if (!config.supabaseUrl || !config.supabasePublishableKey) {
    throw Object.assign(
      new Error(
        "Supabase auth is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY " +
          "in .env (see .env.example)."
      ),
      { statusCode: 500, code: "SUPABASE_NOT_CONFIGURED" }
    );
  }

  return createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: fetchWithTimeout }
  });
}

/**
 * User-scoped client for MFA enroll / challenge / verify.
 *
 * Those calls must run as the user, not as service_role. setSession needs both tokens;
 * the access token alone is not enough for supabase-js to attach a session.
 */
export async function createSessionClient(accessToken: string, refreshToken: string) {
  const client = createAuthClient();
  const { data, error } = await client.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken
  });
  if (error || !data.session) {
    throw Object.assign(new Error("Could not restore the session"), {
      statusCode: 401,
      code: "INVALID_TOKEN"
    });
  }
  return client;
}

const FETCH_TIMEOUT_MS = 15_000;

/** Bound every PostgREST/Auth round-trip so a stalled query cannot pin an Express worker. */
function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  init?.signal?.addEventListener("abort", onAbort);
  if (init?.signal?.aborted) controller.abort();
  return fetch(input, { ...init, signal: controller.signal }).finally(() => {
    clearTimeout(timer);
    init?.signal?.removeEventListener("abort", onAbort);
  });
}

/**
 * Turns a PostgrestError into the shape the errorHandler middleware expects.
 * Postgres error codes are mapped to HTTP status codes so routes can just throw.
 */
export function toApiError(err: { code?: string; message: string; details?: string | null }) {
  const statusByPgCode: Record<string, number> = {
    "23502": 400, // not_null_violation
    "23503": 409, // foreign_key_violation
    "23505": 409, // unique_violation
    "23514": 400, // check_violation
    "22P02": 400, // invalid_text_representation, e.g. a malformed uuid
    PGRST103: 400, // requested range past the end of the table
    PGRST116: 404 // .single() matched no rows
  };

  const code = err.code ?? "";

  return Object.assign(
    new Error(code === "23505" ? "That record already exists" : err.message),
    {
      statusCode: statusByPgCode[code] ?? 500,
      code: code === "23505" ? "DUPLICATE" : code || "DATABASE_ERROR",
      details: err.details ?? null
    }
  );
}
