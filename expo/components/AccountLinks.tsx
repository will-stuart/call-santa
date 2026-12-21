import { useEffect } from "react";
import { useRouter } from "expo-router";
import { captureAccountLink, isAccountLink, Linking } from "@/lib/account-auth";
/** Mounted before navigation so warm email-link events cannot be lost. */
export function AccountLinks() {
  const router = useRouter();
  useEffect(() => {
    const capture = (url: string | null) => {
      if (!url || !isAccountLink(url)) return;
      captureAccountLink(url);
      router.replace("/oauth-callback");
    };
    void Linking.getInitialURL().then(capture);
    const subscription = Linking.addEventListener("url", ({ url }) => capture(url));
    return () => subscription.remove();
  }, [router]);
  return null;
}
