import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ChatLine, MessageStatus } from "@/lib/api-schemas/santa-text";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { getPlan } from "@/lib/santa-call.server";
import { getMessageUsage, writeSantaReply } from "@/lib/santa-text.server";
import { buildSantaTextPrompt, formatKnowledge, formatMemories } from "@/lib/santaPrompt";

// Text messages to Santa. The words are never saved here: only a count of messages sent, for the plan's limit.
export const Route = createFileRoute("/api/public/santa-messages")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSantaMessageStatus",
        output: MessageStatus,
        handler: async ({ supabase, userId, request }) => {
          const plan = await getPlan(request);
          const usage = await getMessageUsage(supabase, userId, plan);
          const site = process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin;
          return {
            plan: plan.isPremium ? ("seasonPass" as const) : ("free" as const),
            unlimited: plan.isUnlimited,
            ...usage,
            manageUrl: `${site}/settings`,
          };
        },
      }),
      apiPost({
        name: "sendSantaMessage",
        // The conversation so far, oldest first, ending with the message being sent.
        input: z.object({ lines: z.array(ChatLine).min(1).max(16) }),
        output: z.object({ reply: z.string(), messagesUsed: z.number(), messagesLimit: z.number(), canSend: z.boolean() }),
        handler: async ({ input, supabase, userId, request }) => {
          if (input.lines[input.lines.length - 1]?.from !== "me") throw apiError(400, "Nothing to send.");
          const plan = await getPlan(request);
          const usage = await getMessageUsage(supabase, userId, plan);
          if (!usage.canSend) throw apiError(403, "You have used all your messages.");

          // Counted before Santa writes, so messages sent at the same moment cannot slip past the limit.
          const counted = await supabase.from("santa_text_log").insert({ user_id: userId });
          if (counted.error) throw counted.error;

          const [people, memories] = await Promise.all([
            supabase.from("children").select("name, context").eq("user_id", userId),
            supabase
              .from("santa_memories")
              .select("summary, created_at")
              .eq("user_id", userId)
              .order("created_at", { ascending: false })
              .limit(8),
          ]);
          if (people.error) throw people.error;
          if (memories.error) throw memories.error;

          const reply = await writeSantaReply(
            buildSantaTextPrompt(formatKnowledge(people.data), formatMemories(memories.data)),
            input.lines,
          );
          if (!reply) throw apiError(502, "Santa could not write back.");

          const messagesUsed = usage.messagesUsed + 1;
          return {
            reply,
            messagesUsed,
            messagesLimit: usage.messagesLimit,
            canSend: plan.isUnlimited || messagesUsed < usage.messagesLimit,
          };
        },
      }),
    ),
  },
});
