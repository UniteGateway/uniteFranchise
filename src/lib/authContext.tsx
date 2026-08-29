import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { api, tokenStore, onSessionExpired, ApiError, type ApiEnvelope } from "./api";
import type { UserRole } from "../types";

/** The ten roles the API enforces. */
export type BackendRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "SALES_MANAGER"
  | "SALES_EXECUTIVE"
  | "FRANCHISE_REVIEWER"
  | "FINANCE"
  | "TECHNICAL_TEAM"
  | "CUSTOMER_CARE"
  | "STOCK_MANAGER"
  | "FRANCHISE_PARTNER";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: BackendRole;
  status: string;
  mfaEnrolled?: boolean;
  /** Set by HQ. Super admin and admin always can, even when this is false. */
  canProvisionPartners?: boolean;
}

/**
 * The UI only has three navigation personas, so the ten API roles fold into them.
 * This is presentation only — every authorization decision is made server-side against
 * the real role, so a tampered client can at most show itself the wrong menu.
 */
export function toUiRole(role: BackendRole): UserRole {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
    case "FRANCHISE_REVIEWER":
    case "FINANCE":
      return "admin";
    case "FRANCHISE_PARTNER":
      return "partner";
    default:
      return "sales";
  }
}

interface AuthContextValue {
  user: AuthUser | null;
  uiRole: UserRole;
  /** True while the stored session is being validated on first load. */
  initializing: boolean;
  signingIn: boolean;
  error: string | null;
  mfaPending: boolean;
  signIn: (email: string, password: string) => Promise<"ok" | "mfa" | false>;
  verifyMfa: (code: string) => Promise<boolean>;
  cancelMfa: () => void;
  signOut: () => Promise<void>;
  clearError: () => void;
  hasRole: (...roles: BackendRole[]) => boolean;
  /** True for SUPER_ADMIN / ADMIN, or staff HQ has granted partner-provision. */
  canProvisionPartners: boolean;
  setMfaEnrolled: (enrolled: boolean) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mfaTicket, setMfaTicket] = useState<string | null>(null);

  // Restore the session on load. The token in storage may be expired or revoked, so it
  // is validated against /api/auth/me rather than trusted.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!tokenStore.access) {
        if (!cancelled) setInitializing(false);
        return;
      }

      try {
        const response = await api.get<ApiEnvelope<AuthUser>>("/api/auth/me");
        if (!cancelled) setUser(response.data);
      } catch {
        tokenStore.clear();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // The API client signals here when a refresh fails, so an expired session drops the
  // user back to the login screen instead of leaving a dead UI on screen.
  useEffect(
    () =>
      onSessionExpired(() => {
        setUser(null);
        setError("Your session expired. Please sign in again.");
      }),
    []
  );

  const signIn = useCallback(async (email: string, password: string) => {
    setSigningIn(true);
    setError(null);
    setMfaTicket(null);

    try {
      const response = await api.post<
        ApiEnvelope<{
          user?: AuthUser;
          accessToken?: string;
          refreshToken?: string;
          mfaRequired?: boolean;
          ticket?: string;
          mfaEnrolled?: boolean;
        }>
      >("/api/auth/login", { email, password }, { anonymous: true });

      if (response.data.mfaRequired && response.data.ticket) {
        setMfaTicket(response.data.ticket);
        return "mfa";
      }

      if (!response.data.accessToken || !response.data.user) {
        setError("Sign-in did not return a session. Try again.");
        return false;
      }

      tokenStore.set(response.data.accessToken, response.data.refreshToken ?? null);
      setUser({
        ...response.data.user,
        mfaEnrolled: response.data.mfaEnrolled ?? response.data.user.mfaEnrolled
      });
      return "ok";
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not reach the server. Check your connection and try again.";
      setError(message);
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const verifyMfa = useCallback(async (code: string) => {
    if (!mfaTicket) {
      setError("This sign-in challenge expired. Enter your password again.");
      return false;
    }

    setSigningIn(true);
    setError(null);

    try {
      const response = await api.post<
        ApiEnvelope<{ user: AuthUser; accessToken: string; refreshToken: string; mfaEnrolled?: boolean }>
      >("/api/auth/mfa/verify", { ticket: mfaTicket, code }, { anonymous: true });

      tokenStore.set(response.data.accessToken, response.data.refreshToken);
      setUser({ ...response.data.user, mfaEnrolled: response.data.mfaEnrolled ?? true });
      setMfaTicket(null);
      return true;
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not reach the server. Check your connection and try again.";
      setError(message);
      return false;
    } finally {
      setSigningIn(false);
    }
  }, [mfaTicket]);

  const cancelMfa = useCallback(() => {
    setMfaTicket(null);
    setError(null);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.post("/api/auth/logout");
    } catch {
      // Even if the server call fails, the local session is discarded below.
    }
    tokenStore.clear();
    setUser(null);
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      uiRole: user ? toUiRole(user.role) : "sales",
      initializing,
      signingIn,
      error,
      mfaPending: Boolean(mfaTicket),
      signIn,
      verifyMfa,
      cancelMfa,
      signOut,
      clearError: () => setError(null),
      hasRole: (...roles: BackendRole[]) => (user ? roles.includes(user.role) : false),
      canProvisionPartners:
        user?.role === "SUPER_ADMIN" ||
        user?.role === "ADMIN" ||
        Boolean(user?.canProvisionPartners),
      setMfaEnrolled: (enrolled: boolean) =>
        setUser((current) => (current ? { ...current, mfaEnrolled: enrolled } : current))
    }),
    [user, initializing, signingIn, error, mfaTicket, signIn, verifyMfa, cancelMfa, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>");
  }
  return context;
}
