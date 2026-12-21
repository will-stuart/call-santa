import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";

// Records that a call connected; it counts towards the plan from this moment.
export const Route = createFileRoute("/api/public/call-logs")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "logCallStarted",
        output: z.object({ id: z.uuid() }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("call_logs")
            .insert({ user_id: userId, started_at: new Date().toISOString() })
            .select("id")
            .single();
          if (error) throw error;
          return { id: data.id };
        },
      }),
    ),
  },
});
