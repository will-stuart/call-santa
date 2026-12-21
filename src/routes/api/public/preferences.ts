import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";
import { apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";

const Appearance = z.enum(["automatic", "light", "dark"]);
const Preference = z.object({ appearance: Appearance });
export const Route = createFileRoute("/api/public/preferences")({
  server: { handlers: apiHandlers(
    apiGet({ name: "getPreferences", output: Preference, handler: async ({ supabase, userId }) => {
      const { data, error } = await supabase.from("profiles").select("appearance").eq("user_id", userId).single();
      if (error) throw apiError(500, "Couldn't load preferences.");
      return { appearance: Appearance.parse(data.appearance) };
    }}),
    apiPatch({ name: "updatePreferences", input: Preference, output: Preference, handler: async ({ input, supabase, userId }) => {
      const { data, error } = await supabase.from("profiles").update({ appearance: input.appearance }).eq("user_id", userId).select("appearance").single();
      if (error) throw apiError(500, "Couldn't save preferences.");
      return { appearance: Appearance.parse(data.appearance) };
    }}),
  )},
});
