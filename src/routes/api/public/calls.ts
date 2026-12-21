import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { getCallPass, getPlan, getUsage, maxCallSeconds } from "@/lib/santa-call.server";
import { pickFirstMessage } from "@/lib/santaGreetings";
import { buildSantaPrompt, formatKnowledge, formatMemories } from "@/lib/santaPrompt";

// Everything the phone needs to ring Santa: a call pass, this family's instructions and the time allowed.
export const Route = createFileRoute("/api/public/calls")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "startCall",
        output: z.object({
          token: z.string(),
          prompt: z.string(),
          firstMessage: z.string(),
          maxSeconds: z.number(),
        }),
        handler: async ({ supabase, userId, request }) => {
          const plan = await getPlan(request);
          const usage = await getUsage(supabase, userId, plan);
          if (usage.blockedBy === "calls") throw apiError(403, "You have used all your calls.");
          if (usage.blockedBy === "minutes") throw apiError(403, "You have used all your minutes.");

          const [people, memories, pass] = await Promise.all([
            supabase.from("children").select("name, context").eq("user_id", userId),
            supabase
              .from("santa_memories")
              .select("summary, created_at")
              .eq("user_id", userId)
              .order("created_at", { ascending: false })
              .limit(8),
            getCallPass(request),
          ]);
          if (people.error) throw people.error;
          if (memories.error) throw memories.error;
          if ("busy" in pass) throw apiError(429, pass.busy);

          return {
            token: pass.token,
            prompt: buildSantaPrompt(formatKnowledge(people.data), formatMemories(memories.data)),
            firstMessage: pickFirstMessage(),
            maxSeconds: maxCallSeconds(usage, plan),
          };
        },
      }),
    ),
  },
});
