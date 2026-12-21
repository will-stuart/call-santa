import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { colorScheme } from "nativewind";
import { getPreferences, updatePreferences } from "./api.gen";
import { useSession } from "./supabase-auth";
export type AppearancePreference = "automatic" | "light" | "dark";
const AppearanceContext = createContext({ preference: "automatic" as AppearancePreference, busy: false, problem: null as string | null, choose: async (_value: AppearancePreference) => {} });
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();
  const [preference, setPreference] = useState<AppearancePreference>("automatic");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const user = session?.user.id;
  const generation = useRef(0);
  const applying = useRef(false);
  const apply = (next: AppearancePreference) => { setPreference(next); colorScheme.set(next === "automatic" ? "system" : next); };
  useEffect(() => {
    const version = ++generation.current;
    apply("automatic"); setProblem(null);
    if (loading || !user) return;
    void getPreferences().then(result => { if (version === generation.current) apply(result.appearance === "light" || result.appearance === "dark" ? result.appearance : "automatic"); }).catch(() => { if (version === generation.current) setProblem("Couldn't load your appearance preference. Automatic is in use."); });
  }, [user, loading]);
  const choose = async (next: AppearancePreference) => {
    if (applying.current) return;
    const old = preference; const version = ++generation.current;
    applying.current = true; setBusy(true); setProblem(null); apply(next);
    try { if (user) await updatePreferences({ appearance: next }); }
    catch { if (version === generation.current) { apply(old); setProblem("Couldn't save your appearance. Please try again."); } }
    finally { applying.current = false; setBusy(false); }
  };
  return <AppearanceContext.Provider value={{ preference, busy, problem, choose }}>{children}</AppearanceContext.Provider>;
}
export function useAppearance() { return useContext(AppearanceContext); }
