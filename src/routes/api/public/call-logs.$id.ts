import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPatch } from "@/lib/api-route";

// Saves how long a call lasted once it ends.
export const Route = createFileRoute("/api/public/call-logs/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "finishCall",
        input: z.object({ id: z.uuid(), durationSeconds: z.number().int().min(0).max(4 * 60 * 60) }),
        output: z.object({ id: z.uuid(), durationSeconds: z.number() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("call_logs")
            .update({ duration_seconds: input.durationSeconds })
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id, duration_seconds")
            .single();
          if (error) throw error;
          return { id: data.id, durationSeconds: data.duration_seconds ?? input.durationSeconds };
        },
      }),
    ),
  },
});
