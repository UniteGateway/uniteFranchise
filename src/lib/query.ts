import { getSupabase, toApiError } from "./supabase.js";
import { camelize } from "./caseMap.js";

export interface ListOptions {
  /** Equality filters, keyed by snake_case column. Undefined/null values are skipped. */
  filters?: Record<string, unknown>;
  /**
   * Case-insensitive *exact* match filters (ilike with no wildcards), for columns the
   * old in-memory code compared with .toLowerCase() on both sides — city, state.
   */
  ciFilters?: Record<string, unknown>;
  /** Case-insensitive substring search across these snake_case columns. */
  searchColumns?: readonly string[];
  searchTerm?: unknown;
  orderBy?: string;
  ascending?: boolean;
  page?: unknown;
  limit?: unknown;
  /** Inclusive lower bound filters (`column >= value`). */
  gte?: Record<string, unknown>;
  /** Exclusive upper bound filters (`column < value`). */
  lt?: Record<string, unknown>;
  /** PostgREST select expression, e.g. "*, applicant:applicants(*)". */
  select?: string;
}

export interface ListResult<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; pages: number };
}

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;
/**
 * Deep OFFSET becomes a sequential skip. 50,000 rows is enough to page through
 * 10k+ franchises at the default page size; past that the client should filter
 * or search rather than walk every row.
 */
export const MAX_OFFSET = 50_000;
/** Hard cap for reference tables (brands, zones). Accidental unbounded reads stop here. */
const LIST_ALL_CAP = 1000;

export function parsePositiveInt(value: unknown, fallback: number, max?: number): number {
  const n = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return max ? Math.min(n, max) : n;
}

/** Clamps page/limit so `(page-1)*limit` cannot run away as a multi-million OFFSET. */
export function pageWindow(
  pageRaw: unknown,
  limitRaw: unknown
): { page: number; limit: number; from: number; to: number } {
  const limit = parsePositiveInt(limitRaw, DEFAULT_LIMIT, MAX_LIMIT);
  const requested = parsePositiveInt(pageRaw, 1);
  const maxPage = Math.max(1, Math.floor(MAX_OFFSET / limit) + 1);
  const page = Math.min(requested, maxPage);
  const from = (page - 1) * limit;
  return { page, limit, from, to: from + limit - 1 };
}

/**
 * Runs a filtered, searched, paginated SELECT.
 *
 * Filtering and paging happen in Postgres rather than by pulling every row into the
 * API and slicing it in JavaScript, which is what the in-memory version did.
 */
export async function listRows<T = any>(
  table: string,
  options: ListOptions = {}
): Promise<ListResult<T>> {
  const { page, limit, from, to } = pageWindow(options.page, options.limit);
  const select = options.select ?? "*";

  let query = applyListFilters(
    getSupabase().from(table).select(select, { count: "exact" }),
    options
  );

  if (options.orderBy) {
    query = query.order(options.orderBy, { ascending: options.ascending ?? false });
  }

  const { data, error, count } = await query.range(from, to);
  if (error) {
    // PostgREST 416s when OFFSET is past the table. An empty page is the correct
    // answer; a 500 is not, and HQ paging past a short result set would hit it.
    if (error.code === "PGRST103") {
      const counted = await applyListFilters(
        getSupabase().from(table).select(select, { count: "exact", head: true }),
        options
      );
      const { count: totalCount, error: countError } = await counted;
      if (countError) throw toApiError(countError);
      const total = totalCount ?? 0;
      return {
        data: [] as T[],
        meta: { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) }
      };
    }
    throw toApiError(error);
  }

  const total = count ?? 0;
  return {
    data: camelize<T[]>(data ?? []),
    meta: { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) }
  };
}

function applyListFilters(query: any, options: ListOptions) {
  for (const [column, value] of Object.entries(options.filters ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    query = Array.isArray(value) ? query.in(column, value) : query.eq(column, value);
  }

  for (const [column, value] of Object.entries(options.ciFilters ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    // No wildcards: ilike with a literal pattern is an exact, case-insensitive match.
    query = query.ilike(column, String(value).replace(/[%_]/g, "\\$&"));
  }

  for (const [column, value] of Object.entries(options.gte ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    query = query.gte(column, value as string);
  }

  for (const [column, value] of Object.entries(options.lt ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    query = query.lt(column, value as string);
  }

  const term = typeof options.searchTerm === "string" ? options.searchTerm.trim() : "";
  if (term && options.searchColumns?.length) {
    // Escape PostgREST's or() delimiters so a search term cannot inject extra filters.
    const safe = term.replace(/[,()\\]/g, "");
    if (safe) {
      query = query.or(options.searchColumns.map((c) => `${c}.ilike.%${safe}%`).join(","));
    }
  }

  return query;
}

/** Fetches a small reference table, ordered. Never an unbounded select. */
export async function listAll<T = any>(
  table: string,
  orderBy?: string,
  ascending = true
): Promise<T[]> {
  let query = getSupabase().from(table).select("*").limit(LIST_ALL_CAP);
  if (orderBy) query = query.order(orderBy, { ascending });

  const { data, error } = await query;
  if (error) throw toApiError(error);
  return camelize<T[]>(data ?? []);
}

/**
 * Inserts a row, regenerating unique business keys on 23505.
 * `build` must mint a fresh number each call (franchise_number, lead_number, …).
 */
export async function insertRowWithUniqueRetry<T = any>(
  table: string,
  build: () => Record<string, unknown>,
  attempts = 6
): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await insertRow<T>(table, build());
    } catch (err: any) {
      if (err?.code === "DUPLICATE" || err?.code === "23505") {
        last = err;
        continue;
      }
      throw err;
    }
  }
  throw last;
}

/** JSON aggregate RPCs used by dashboards. Returns null when the function is missing. */
export async function rpcJson<T = Record<string, unknown>>(
  name: string,
  args?: Record<string, unknown>
): Promise<T | null> {
  const { data, error } = args
    ? await getSupabase().rpc(name, args)
    : await getSupabase().rpc(name);
  if (error || data == null) return null;
  return data as T;
}

/** Retries a writer that mints a unique business key each attempt. */
export async function retryOnDuplicate<T>(fn: () => Promise<T>, attempts = 6): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err: any) {
      if (err?.code === "DUPLICATE" || err?.code === "23505") {
        last = err;
        continue;
      }
      throw err;
    }
  }
  throw last;
}

/**
 * Fetches one row by id, or by an alternate business key (application_number,
 * lead_number, sku, …) when the path param is not a uuid. Returns null when absent.
 */
export async function findByIdOrKey<T = any>(
  table: string,
  value: string,
  keyColumn?: string,
  select = "*"
): Promise<T | null> {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

  let query = getSupabase().from(table).select(select);
  query = isUuid || !keyColumn ? query.eq("id", value) : query.eq(keyColumn, value);

  const { data, error } = await query.maybeSingle();
  if (error) throw toApiError(error);
  return data ? camelize<T>(data) : null;
}

export async function insertRow<T = any>(
  table: string,
  values: Record<string, unknown>
): Promise<T> {
  const { data, error } = await getSupabase().from(table).insert(values).select().single();
  if (error) throw toApiError(error);
  return camelize<T>(data);
}

export async function updateRow<T = any>(
  table: string,
  id: string,
  values: Record<string, unknown>
): Promise<T | null> {
  const { data, error } = await getSupabase()
    .from(table)
    .update(values)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) throw toApiError(error);
  return data ? camelize<T>(data) : null;
}

export function notFound(entity: string) {
  return Object.assign(new Error(`${entity} not found`), {
    statusCode: 404,
    code: "NOT_FOUND"
  });
}

export function validationError(message: string) {
  return Object.assign(new Error(message), {
    statusCode: 400,
    code: "VALIDATION_ERROR"
  });
}
