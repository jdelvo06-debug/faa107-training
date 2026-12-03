"use server";

import { createClient } from "@/lib/supabase/server";
import { updateRecoveredPassword } from "@/lib/auth-recovery";

export async function updatePassword(userId: string, password: string, confirmation: string) {
  if (typeof userId !== "string" || typeof password !== "string" || typeof confirmation !== "string") {
    return { error: "Invalid password update. Reload the page and try again." };
  }
  let supabase;
  try {
    // A request-scoped client pins verification and mutation to the same cookie session.
    // A concurrent account switch in another tab cannot change this client's identity.
    supabase = await createClient();
  } catch {
    return { error: "The account service is unavailable. Please try again later." };
  }
  try {
    await updateRecoveredPassword(supabase.auth, userId, password, confirmation);
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Your password could not be updated. Please try again." };
  }
}
