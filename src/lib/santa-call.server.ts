import type { SupabaseClient } from "@supabase/supabase-js";

import {
  FREE_CALLS_LIMIT,
  FREE_MINUTES_LIMIT,
  PREMIUM_CALLS_LIMIT,
  PREMIUM_MINUTES_LIMIT,
} from "@/constants/limits";
import type { Database } from "@/integrations/supabase/types";

// Server-side call rules for the phone app: the same limits the website applies.
type Db = SupabaseClient<Database>;

export interface Plan {
  isPremium: boolean;
  isUnlimited: boolean;
  subscriptionEnd: string | null;
}

export interface CallUsage {
  callsUsed: number;
  callsLimit: number;
  minutesUsed: number;
  minutesLimit: number;
  canCall: boolean;
  blockedBy: "calls" | "minutes" | null;
}

export function functionsUrl(name: string): string {
  const url = process.env["SUPABASE_URL"];
  if (!url) throw new Error("Backend is not configured");
  return `${url}/functions/v1/${name}`;
}

export function callerHeaders(request: Request): Record<string, string> {
  return {
    Authorization: request.headers.get("Authorization") ?? "",
    apikey: process.env["SUPABASE_PUBLISHABLE_KEY"] ?? "",
  };
}

// Season Pass and unlimited status come from the existing subscription check, acting as the caller.
export async function getPlan(request: Request): Promise<Plan> {
  const free: Plan = { isPremium: false, isUnlimited: false, subscriptionEnd: null };
  try {
    const res = await fetch(functionsUrl("check-subscription"), { method: "POST", headers: callerHeaders(request) });
    if (!res.ok) {
      console.error(`check-subscription failed [${res.status}]: ${await res.text()}`);
      return free;
    }
    const data = (await res.json()) as { subscribed?: boolean; subscription_end?: string | null; unlimited?: boolean };
    return {
      isPremium: data.subscribed === true,
      isUnlimited: data.unlimited === true,
      subscriptionEnd: data.subscription_end ?? null,
    };
  } catch (error) {
    console.error("check-subscription failed", error);
    return free;
  }
}

export function computeUsage(durations: Array<number | null>, plan: Plan): CallUsage {
  const callsUsed = durations.length;
  const totalSeconds = durations.reduce<number>((sum, d) => sum + (d ?? 0), 0);
  const minutesUsed = Math.round((totalSeconds / 60) * 100) / 100;
  const callsLimit = plan.isPremium ? PREMIUM_CALLS_LIMIT : FREE_CALLS_LIMIT;
  const minutesLimit = plan.isPremium ? PREMIUM_MINUTES_LIMIT : FREE_MINUTES_LIMIT;
  const blockedBy = plan.isUnlimited
    ? null
    : callsUsed >= callsLimit
      ? "calls"
      : minutesUsed >= minutesLimit
        ? "minutes"
        : null;
  return { callsUsed, callsLimit, minutesUsed, minutesLimit, canCall: blockedBy === null, blockedBy };
}

export async function getUsage(supabase: Db, userId: string, plan: Plan): Promise<CallUsage> {
  let query = supabase.from("call_logs").select("duration_seconds").eq("user_id", userId);
  // Season Pass counts only the current billing period.
  if (plan.isPremium && plan.subscriptionEnd) {
    const periodStart = new Date(plan.subscriptionEnd);
    periodStart.setDate(periodStart.getDate() - 30);
    query = query.gte("started_at", periodStart.toISOString());
  }
  const { data, error } = await query;
  if (error) throw error;
  return computeUsage(
    data.map((row) => row.duration_seconds),
    plan,
  );
}

// How long this call may last: unlimited accounts keep the 30-minute safety cutoff.
export function maxCallSeconds(usage: CallUsage, plan: Plan): number {
  if (plan.isUnlimited) return 30 * 60;
  return Math.max(10, Math.floor((usage.minutesLimit - usage.minutesUsed) * 60));
}

export type CallPass = { token: string } | { busy: string };

// Santa's call pass comes from the existing function, which also enforces the busy-line cap.
export async function getCallPass(request: Request): Promise<CallPass> {
  const res = await fetch(functionsUrl("elevenlabs-conversation-token"), {
    method: "POST",
    headers: callerHeaders(request),
  });
  const body = (await res.json().catch(() => null)) as { token?: string; error?: string; message?: string } | null;
  if (res.status === 429 && body?.error === "busy") {
    return { busy: body.message ?? "Santa's line is busy right now. Try again in a minute!" };
  }
  if (!res.ok || !body?.token) {
    console.error(`elevenlabs-conversation-token failed [${res.status}]: ${JSON.stringify(body)}`);
    throw new Error("Could not get a call pass");
  }
  return { token: body.token };
}
