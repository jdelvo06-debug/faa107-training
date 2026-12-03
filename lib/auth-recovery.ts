import type { SupabaseClient } from "@supabase/supabase-js";

type RecoveryAuth = Pick<SupabaseClient["auth"], "resetPasswordForEmail" | "getUser" | "updateUser">;
export const RECOVERY_CONFIRMATION = "If an account can receive a reset email at that address, a link will arrive shortly. Open it in this same browser and device.";
export const RECOVERY_SESSION_ERROR = "Your reset session is unavailable or has changed. Request a new link and open it in the same browser and device.";
const CONNECTION_ERROR = "We could not reach the account service. Check your connection and try again.";

function recoveryError(error: { status?: number; code?: string }, fallback: string) {
  if (error.status === 429 || error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit") {
    return new Error("Too many attempts. Please wait a few minutes before trying again.");
  }
  return new Error(fallback);
}

export async function requestPasswordRecovery(auth: RecoveryAuth, email: string, origin: string) {
  let result;
  try {
    result = await auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${origin}/auth/callback?next=/auth/reset-password`,
    });
  } catch {
    throw new Error(CONNECTION_ERROR);
  }
  // Do not expose account existence even if a provider returns this error explicitly.
  if (result.error && result.error.code !== "user_not_found") {
    throw recoveryError(result.error, "We could not request a reset email. Please try again later.");
  }
}

export async function updateRecoveredPassword(
  auth: RecoveryAuth,
  expectedUserId: string,
  password: string,
  confirmation: string,
) {
  if (password !== confirmation) throw new Error("Passwords do not match.");
  if (password.length < 6) throw new Error("Use at least 6 characters for your password.");

  let verified;
  try {
    verified = await auth.getUser();
  } catch {
    throw new Error(CONNECTION_ERROR);
  }
  if (verified.error || !expectedUserId || verified.data.user?.id !== expectedUserId) {
    throw new Error(RECOVERY_SESSION_ERROR);
  }

  let result;
  try {
    result = await auth.updateUser({ password });
  } catch {
    throw new Error(CONNECTION_ERROR);
  }
  if (result.error) {
    if (result.error.code === "same_password") throw new Error("Choose a different password from your current password.");
    if (result.error.code === "weak_password") throw new Error("Choose a stronger password, then try again.");
    if (result.error.status === 401 || result.error.status === 403 || result.error.code === "session_not_found") {
      throw new Error(RECOVERY_SESSION_ERROR);
    }
    throw recoveryError(result.error, "Your password could not be updated. Try again or request a new reset link.");
  }
}
