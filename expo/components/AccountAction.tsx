import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { Screen } from "@/components/layout";
import { AccountForm, type AccountField } from "@/components/native/AccountForm";
import { GlassButton } from "@/components/ui/GlassButton";
import { supabase } from "../integrations/supabase/client";
import { createAccount, hasRecoverySession, requestPasswordReset, resendConfirmation, updateAccountEmail, updateAccountPassword } from "@/lib/account-auth";
import { emailProblem, passwordProblem } from "@/lib/account-rules";
import { useSession, signIn } from "@/lib/supabase-auth";
import { siteUrl } from "@/lib/site";

export type AccountMode = "sign-in" | "sign-up" | "forgot-password" | "reset-password" | "change-password" | "change-email";
const titles: Record<AccountMode, string> = { "sign-in": "Sign in", "sign-up": "Create account", "forgot-password": "Forgot password", "reset-password": "Reset password", "change-password": "Change password", "change-email": "Change email" };
export function AccountAction({ mode }: { mode: AccountMode }) {
  const router = useRouter();
  const { session, loading } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [current, setCurrent] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const protectedMode = mode === "change-password" || mode === "change-email";
  const resetAllowed = mode !== "reset-password" || hasRecoverySession(session?.user.id);
  const allowed = !loading && (!protectedMode || Boolean(session)) && resetAllowed;
  const run = async (resend = false) => {
    if (lock.current || !allowed) return;
    const needsEmail = ["sign-in", "sign-up", "forgot-password", "change-email"].includes(mode);
    const needsNewPassword = ["sign-up", "reset-password", "change-password"].includes(mode);
    const validation = needsEmail ? emailProblem(email) : null;
    const invalid = validation || (needsNewPassword && !resend ? passwordProblem(password, confirmation) : null) || (mode === "sign-in" && !password ? "Enter your password." : null) || (mode === "change-password" && !current ? "Enter your current password." : null);
    if (invalid) { setProblem(invalid); return; }
    lock.current = true; setBusy(true); setProblem(null);
    try {
      if (resend) {
        await resendConfirmation(email); setNotice("Confirmation email sent. Check your inbox and spam folder.");
      } else if (mode === "sign-in") {
        await signIn(email.trim(), password); router.replace("/");
      } else if (mode === "sign-up") {
        const signedIn = await createAccount(email, password);
        if (signedIn) router.replace("/");
        else { setSent(true); setPassword(""); setConfirmation(""); setNotice("Check your email to confirm your account. Open the confirmation link, then return here to sign in."); }
      } else if (mode === "forgot-password") {
        await requestPasswordReset(email); setSent(true); setNotice("If an account uses this email, you'll receive a reset link. Check your inbox and spam folder.");
      } else if (mode === "change-email") {
        await updateAccountEmail(email); setSent(true); setNotice("Check your email for confirmation instructions. Your current email stays in use until the change is confirmed.");
      } else {
        await updateAccountPassword(password, mode === "change-password" ? current : undefined);
        setPassword(""); setConfirmation(""); setCurrent(""); setSent(true); setNotice("Your password has been changed.");
        if (mode === "reset-password") await supabase.auth.signOut({ scope: "local" });
      }
    } catch (error) {
      const code = (error as { code?: string })?.code;
      setProblem(code === "invalid_credentials" ? "That email and password don't match." : code === "over_email_send_rate_limit" ? "Too many emails requested. Please try again later." : code === "weak_password" ? "Choose a stronger password and try again." : mode === "change-password" ? "Couldn't change your password. Check your current password and try again." : "Couldn't complete that just now. Check your connection and try again.");
    } finally { lock.current = false; setBusy(false); }
  };
  const fields: AccountField[] = [];
  if (!sent) {
    if (["sign-in", "sign-up", "forgot-password", "change-email"].includes(mode)) fields.push({ label: "Email", value: email, onChange: setEmail, email: true });
    if (mode === "change-password") fields.push({ label: "Current password", value: current, onChange: setCurrent, password: true });
    if (!["forgot-password", "change-email"].includes(mode)) fields.push({ label: mode === "sign-in" ? "Password" : "New password", value: password, onChange: setPassword, password: true, newPassword: mode !== "sign-in" });
    if (["sign-up", "reset-password", "change-password"].includes(mode)) fields.push({ label: "Confirm password", value: confirmation, onChange: setConfirmation, password: true, newPassword: true });
  }
  const links = mode === "sign-in" ? [
    { label: "Create account", onPress: () => router.push("/sign-up") },
    { label: "Forgot password?", onPress: () => router.push("/forgot-password") },
  ] : mode === "sign-up" ? [
    ...(sent ? [{ label: "Resend confirmation", onPress: () => void run(true), disabled: busy }] : []),
    { label: "Sign in", onPress: () => router.replace("/sign-in") },
    { label: "Privacy Policy", onPress: () => void WebBrowser.openBrowserAsync(`${siteUrl}/privacy`) },
    { label: "Terms of Service", onPress: () => void WebBrowser.openBrowserAsync(`${siteUrl}/terms`) },
  ] : [{ label: "Sign in", onPress: () => router.replace("/sign-in") }];
  const blocked = !sent && !loading && !allowed ? mode === "reset-password" ? "Open the reset link from your email to choose a new password." : "Sign in to manage your account." : null;
  const pending = mode === "sign-in" ? "Signing in…" : mode === "sign-up" ? "Creating account…" : ["forgot-password", "change-email"].includes(mode) ? "Sending email…" : "Saving password…";
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
    <Screen title={sent && mode === "sign-up" ? "Check your email" : titles[mode]} scroll={Platform.OS !== "ios"} footer={!sent && allowed ? <GlassButton label={busy ? pending : mode === "forgot-password" ? "Send reset link" : titles[mode]} loading={busy} prominent fullWidth onPress={() => void run()} /> : sent && mode === "forgot-password" ? <GlassButton label={busy ? "Sending email…" : "Send another reset link"} loading={busy} fullWidth onPress={() => void run()} /> : undefined}>
      <AccountForm key={sent ? "sent" : "form"} fields={blocked ? [] : fields} notice={notice ?? (mode === "sign-up" ? "Create an account for the parent or guardian. Use at least 8 characters for your password." : mode === "change-email" ? `Current email: ${session?.user.email ?? ""}` : null)} problem={problem ?? blocked} links={blocked && mode === "reset-password" ? [{ label: "Request a reset link", onPress: () => router.replace("/forgot-password") }] : links} />
      {busy && sent && mode === "sign-up" ? <GlassButton label="Sending confirmation…" loading onPress={() => {}} /> : null}
    </Screen>
  </KeyboardAvoidingView>;
}
