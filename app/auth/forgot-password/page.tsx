import type { Metadata } from "next";
import { PasswordRecoveryForm } from "@/components/password-recovery-form";

export const metadata: Metadata = { title: "Reset your password | FAA Part 107 Training" };

export default function ForgotPasswordPage() {
  return <PasswordRecoveryForm mode="request" />;
}
