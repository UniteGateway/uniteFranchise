// The database uses snake_case (Postgres convention); the HTTP API and the React
// frontend use camelCase. These helpers convert at the boundary so neither side has
// to change. Keys are converted, values are left alone — importantly, that means the
// contents of jsonb columns (scoreBreakdown, items) pass through untouched.

const camelCache = new Map<string, string>();
const snakeCache = new Map<string, string>();

export function toCamelKey(key: string): string {
  const hit = camelCache.get(key);
  if (hit !== undefined) return hit;

  const out = key.replace(/_([a-z0-9])/g, (_m, c: string) => c.toUpperCase());
  camelCache.set(key, out);
  return out;
}

export function toSnakeKey(key: string): string {
  const hit = snakeCache.get(key);
  if (hit !== undefined) return hit;

  const out = key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
  snakeCache.set(key, out);
  return out;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

/** Recursively camelCases the keys of a row (or array of rows) coming out of Postgres. */
export function camelize<T = any>(input: unknown): T {
  if (Array.isArray(input)) return input.map((v) => camelize(v)) as T;
  if (!isPlainObject(input)) return input as T;

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    out[toCamelKey(k)] = camelize(v);
  }
  return out as T;
}

/**
 * snake_cases the keys of a payload going into Postgres, dropping undefined values so
 * a PATCH only writes the fields it was given.
 *
 * Only the top level is converted. Nested objects are values of jsonb columns and must
 * keep the exact keys the frontend sent, so they are passed through as-is.
 */
export function snakeize(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined) continue;
    out[toSnakeKey(k)] = v;
  }
  return out;
}

/**
 * Picks only the named camelCase fields from a request body and returns them
 * snake_cased, so route handlers cannot be tricked into writing columns they did not
 * intend to expose (for example a client sending `role` or `id`).
 */
export function pickSnake(
  body: Record<string, unknown>,
  allowed: readonly string[]
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] !== undefined) {
      out[toSnakeKey(key)] = body[key];
    }
  }
  return out;
}
