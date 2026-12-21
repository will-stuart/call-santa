import type { GetCallStatusOutput } from "@/lib/api.gen";
import { siteUrl } from "@/lib/site";

// Sample-data mode, for store screenshots: a link with `lovable-sample-data=1` turns it on and
// `lovable-sample-data=0` turns it off. While on, the call screen shows this made-up family's allowance instead of
// the signed-in account's, and the call button plays a pretend call that reaches no one and saves nothing.
// Held in memory only, so restarting the app turns it off.
let on = false;

/** Applies the link's `lovable-sample-data` value; returns whether the mode is on. */
export function applySampleDataParam(value: string | string[] | undefined): boolean {
  const v = Array.isArray(value) ? value[0] : value;
  if (v === "1") on = true;
  else if (v === "0") on = false;
  return on;
}

export function sampleDataOn(): boolean {
  return on;
}

/** A made-up Season Pass family part-way through its month. */
export const sampleCallStatus: GetCallStatusOutput = {
  plan: "seasonPass",
  unlimited: false,
  callsUsed: 6,
  callsLimit: 30,
  minutesUsed: 17.5,
  minutesLimit: 100,
  canCall: true,
  blockedBy: null,
  familyNotes: 3,
  manageUrl: `${siteUrl}/settings`,
};

/** How far into the pretend call the timer starts. */
export const SAMPLE_CALL_ELAPSED_MS = 84_000;

/** Pretend voices for the call glow: Santa mid-sentence, the caller quiet. */
export function sampleLevels(): { caller: number; santa: number } {
  const t = Date.now() / 1000;
  return { caller: 0.12 + 0.06 * Math.sin(t * 2.1), santa: 0.72 + 0.18 * Math.sin(t * 3.3) };
}
