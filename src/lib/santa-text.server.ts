import type { SupabaseClient } from "@supabase/supabase-js";
import { streamResponse } from "@lovable.dev/ai-gateway";

import { FREE_MESSAGES_LIMIT, PREMIUM_MESSAGES_LIMIT } from "@/constants/limits";
import type { Database } from "@/integrations/supabase/types";

import type { Plan } from "./santa-call.server";

// Server-side rules for text messages to Santa: how many a family may send, and how Santa writes back.
type Db = SupabaseClient<Database>;

export interface MessageUsage {
  messagesUsed: number;
  messagesLimit: number;
  canSend: boolean;
}

export function computeMessageUsage(messagesUsed: number, plan: Plan): MessageUsage {
  const messagesLimit = plan.isPremium ? PREMIUM_MESSAGES_LIMIT : FREE_MESSAGES_LIMIT;
  return { messagesUsed, messagesLimit, canSend: plan.isUnlimited || messagesUsed < messagesLimit };
}

export async function getMessageUsage(supabase: Db, userId: string, plan: Plan): Promise<MessageUsage> {
  let query = supabase.from("santa_text_log").select("id", { count: "exact", head: true }).eq("user_id", userId);
  // Season Pass counts only the current billing period, as calls do.
  if (plan.isPremium && plan.subscriptionEnd) {
    const periodStart = new Date(plan.subscriptionEnd);
    periodStart.setDate(periodStart.getDate() - 30);
    query = query.gte("created_at", periodStart.toISOString());
  }
  const { count, error } = await query;
  if (error) throw error;
  return computeMessageUsage(count ?? 0, plan);
}

// The longest text Santa sends; his instructions ask for far less.
const MAX_REPLY_LENGTH = 400;

/** Tidies what the model wrote into one plain text message. */
export function tidyReply(text: string): string {
  const plain = text
    .replace(/\[[^\]\n]{1,24}\]/g, "")
    .replace(/[*_#`]+/g, "")
    .replace(/\s*\n+\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (plain.length <= MAX_REPLY_LENGTH) return plain;
  const cut = plain.slice(0, MAX_REPLY_LENGTH);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 80 ? cut.slice(0, end + 1) : `${cut.trimEnd()}…`;
}

export async function writeSantaReply(
  instructions: string,
  lines: Array<{ from: "me" | "santa"; text: string }>,
): Promise<string> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input: lines.map((line) => ({
      role: line.from === "santa" ? ("assistant" as const) : ("user" as const),
      content: line.text,
    })),
    reasoning: { effort: "low" },
    text: { verbosity: "low" },
  });
  let text = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
  }
  return tidyReply(text);
}
