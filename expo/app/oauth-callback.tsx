import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Screen } from "@/components/layout";
import { AccountForm } from "@/components/native/AccountForm";
import { GlassButton } from "@/components/ui/GlassButton";
import { acceptAccountLink, getCapturedAccountLink, Linking } from "@/lib/account-auth";
export default function AccountCallbackScreen() {
  const router = useRouter();
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let active = true;
    const handle = async (url: string | null) => {
      if (!url) { if (active) setProblem("Open the confirmation or reset link from your email."); return; }
      try { const recovery = await acceptAccountLink(url); if (!active) return; if (recovery) router.replace("/reset-password"); else setDone(true); }
      catch { if (active) setProblem("This link is invalid or has expired. Request a new email and try again."); }
    };
    const captured = getCapturedAccountLink();
    if (captured) void handle(captured);
    else void Linking.getInitialURL().then(handle);
    const subscription = Linking.addEventListener("url", ({ url }) => void handle(url));
    return () => { active = false; subscription.remove(); };
  }, [router]);
  return <Screen title="Confirm account" footer={<GlassButton label={done ? "Continue" : problem ? "Request a new link" : "Checking your link…"} loading={!done && !problem} prominent fullWidth onPress={() => router.replace(done ? "/" : "/forgot-password")} />}><AccountForm notice={done ? "Your account change has been confirmed." : "Confirming your email link…"} problem={problem} links={problem ? [{ label: "Sign in", onPress: () => router.replace("/sign-in") }, { label: "Create account", onPress: () => router.replace("/sign-up") }] : []} /></Screen>;
}
