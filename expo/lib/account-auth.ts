import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { supabase } from "../integrations/supabase/client";
import { parseAuthCallback } from "./account-rules";

// Lovable's managed Expo redirect is already in Cloud's allow-list.
const scheme = Constants.expoConfig?.scheme;
export const accountCallback = `${Array.isArray(scheme) ? scheme[0] : scheme}://oauth-callback`;
let capturedLink: string | null = null;
export function captureAccountLink(url: string) { capturedLink = url; }
export function getCapturedAccountLink() { return capturedLink; }
let recoveryUser: string | null = null;
let lastCallback: string | null = null;
let callbackWork: Promise<boolean> | null = null;
export function hasRecoverySession(userId: string | undefined): boolean {
  return Boolean(userId && recoveryUser === userId);
}
export function clearRecoverySession() { recoveryUser = null; }
export async function createAccount(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: accountCallback } });
  if (error) throw error;
  return Boolean(data.session);
}
export async function resendConfirmation(email: string) {
  const { error } = await supabase.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: accountCallback } });
  if (error) throw error;
}
export async function requestPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: accountCallback });
  if (error) throw error;
}
export async function acceptAccountLink(url: string): Promise<boolean> {
  if (url === lastCallback && callbackWork) return callbackWork;
  lastCallback = url;
  callbackWork = (async () => {
    recoveryUser = null;
    const link = parseAuthCallback(url, accountCallback);
    let recovery = link.recovery;
    // PKCE may deliver PASSWORD_RECOVERY instead of a type in the URL.
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") recovery = true;
    });
    try {
      const result = link.code
        ? await supabase.auth.exchangeCodeForSession(link.code)
        : await supabase.auth.setSession({ access_token: link.accessToken!, refresh_token: link.refreshToken! });
      if (result.error) throw result.error;
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw error ?? new Error("Invalid session");
      if (recovery) recoveryUser = data.user.id;
      return recovery;
    } finally { listener.subscription.unsubscribe(); }
  })();
  return callbackWork;
}
export async function updateAccountPassword(password: string, currentPassword?: string) {
  const { data } = await supabase.auth.getUser();
  if (!currentPassword && !hasRecoverySession(data.user?.id)) throw new Error("Recovery required");
  const { error } = await supabase.auth.updateUser(currentPassword ? { password, current_password: currentPassword } : { password });
  if (error) throw error;
  clearRecoverySession();
}
export async function updateAccountEmail(email: string) {
  const { error } = await supabase.auth.updateUser({ email: email.trim() }, { emailRedirectTo: accountCallback });
  if (error) throw error;
}
export function isAccountLink(url: string) { return url.startsWith(`${accountCallback}#`) || url.startsWith(`${accountCallback}?`); }
export { Linking };
