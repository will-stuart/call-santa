import { createFileRoute } from "@tanstack/react-router";

import { CallStatus } from "@/lib/api-schemas/call";
import { apiGet, apiHandlers } from "@/lib/api-route";
import { getPlan, getUsage } from "@/lib/santa-call.server";

// Where the caller stands: plan, calls and minutes used, and whether Santa can be called now.
export const Route = createFileRoute("/api/public/call-status")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCallStatus",
        output: CallStatus,
        handler: async ({ supabase, userId, request }) => {
          const plan = await getPlan(request);
          const [usage, notes] = await Promise.all([
            getUsage(supabase, userId, plan),
            supabase.from("children").select("id", { count: "exact", head: true }).eq("user_id", userId),
          ]);
          if (notes.error) throw notes.error;
          const site = process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin;
          return {
            plan: plan.isPremium ? ("seasonPass" as const) : ("free" as const),
            unlimited: plan.isUnlimited,
            ...usage,
            familyNotes: notes.count ?? 0,
            manageUrl: `${site}/settings`,
          };
        },
      }),
    ),
  },
});
