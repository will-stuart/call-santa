import { Platform } from "react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Screen } from "@/components/layout";
import { SettingsForm, type SettingsGroup } from "@/components/native/SettingsForm";
import { useSession } from "@/lib/supabase-auth";
import { supabase } from "../integrations/supabase/client";
import { clearRecoverySession } from "@/lib/account-auth";
import { siteUrl } from "@/lib/site";
export default function SettingsScreen() {
  const router = useRouter(); const { session } = useSession();
  const [busy, setBusy] = useState(false); const [problem, setProblem] = useState<string | null>(null);
  const logout = async () => {
    if (busy) return; setBusy(true); setProblem(null);
    try { const { error } = await supabase.auth.signOut(); if (error) throw error; clearRecoverySession(); router.dismissAll(); router.replace("/"); }
    catch { setProblem("Couldn't sign out. Please try again."); }
    finally { setBusy(false); }
  };
  const groups: SettingsGroup[] = [
    { title: "Account", rows: session ? [{ label: "Edit account", systemImage: "person.crop.circle", onPress: () => router.push("/edit-account") }] : [{ label: "Sign in", onPress: () => router.push("/sign-in") }, { label: "Create account", onPress: () => router.push("/sign-up") }] },
    { title: "Preferences", rows: [{ label: "Appearance", systemImage: "circle.lefthalf.filled", onPress: () => router.push("/appearance") }] },
    { title: "About", rows: [{ label: "Privacy Policy", systemImage: "hand.raised", onPress: () => void WebBrowser.openBrowserAsync(`${siteUrl}/privacy`) }, { label: "Terms of Service", systemImage: "doc.text", onPress: () => void WebBrowser.openBrowserAsync(`${siteUrl}/terms`) }] },
    ...(session ? [{ title: "Your account", rows: [{ label: busy ? "Signing out…" : "Sign out", loading: busy, onPress: () => void logout() }, { label: "Delete account", systemImage: "trash" as const, destructive: true, onPress: () => router.push("/delete-account") }] }] : []),
  ];
  return <Screen title="Settings" scroll={Platform.OS !== "ios"} actions={[{ icon: "xmark", label: "Close settings", onPress: () => router.back() }]}><SettingsForm email={session?.user.email} groups={groups} problem={problem} /></Screen>;
}
