import { Request, Response, NextFunction } from "express";
import { getSupabase } from "../lib/supabase.js";

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
  /** Fresh from profiles — not a JWT claim. Admins always provision; others need the flag. */
  canProvisionPartners: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
  accessToken?: string;
}

function unauthorized(res: Response, code: string, message: string) {
  return res.status(401).json({ success: false, error: { code, message } });
}

/**
 * Verifies a Supabase access token and loads the caller's role.
 *
 * Role and status come from the profiles table, not from the JWT's claims. Two reasons:
 *
 *  - user_metadata is editable by the user, so a role claim there could be forged.
 *  - app_metadata is safe from tampering but is only refreshed when the token is, so a
 *    role change or a deactivation would not take effect until the old token expired.
 *    supabase-js has no admin call to revoke another user's sessions by id, so reading
 *    the current row is what makes "deactivate this user" take effect immediately.
 */
export async function authenticateJWT(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return unauthorized(res, "UNAUTHORIZED", "Authentication token missing or invalid format");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return unauthorized(res, "UNAUTHORIZED", "Authentication token missing");
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return unauthorized(res, "INVALID_TOKEN", "Token is expired or invalid");
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, name, email, role, status, can_provision_partners")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError) return next(profileError);

    if (!profile) {
      return res.status(403).json({
        success: false,
        error: {
          code: "NO_PROFILE",
          message: "This account has no profile. Contact an administrator."
        }
      });
    }

    if (profile.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        error: { code: "ACCOUNT_INACTIVE", message: "This account has been deactivated" }
      });
    }

    req.user = {
      userId: profile.id,
      email: profile.email ?? data.user.email ?? "",
      role: profile.role,
      name: profile.name,
      canProvisionPartners: Boolean(profile.can_provision_partners)
    };
    req.accessToken = token;

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Attaches req.user when a valid token is present but does not reject anonymous
 * callers. Used by endpoints that are public but behave differently when signed in.
 */
export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  if (!req.headers.authorization?.startsWith("Bearer ")) return next();

  const token = req.headers.authorization.slice("Bearer ".length).trim();
  try {
    const supabase = getSupabase();
    const { data } = await supabase.auth.getUser(token);

    if (data?.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, name, email, role, status, can_provision_partners")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profile?.status === "ACTIVE") {
        req.user = {
          userId: profile.id,
          email: profile.email ?? data.user.email ?? "",
          role: profile.role,
          name: profile.name,
          canProvisionPartners: Boolean(profile.can_provision_partners)
        };
        req.accessToken = token;
      }
    }
  } catch {
    // A bad token on an optional-auth route is treated as anonymous, not an error.
  }
  next();
}

export function requireRoles(...allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return unauthorized(res, "UNAUTHORIZED", "Authentication required");
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: `Access denied. Requires one of roles: [${allowedRoles.join(", ")}]`
        }
      });
    }

    next();
  };
}
