import { describe, expect, it } from "vitest";

import { computeUsage, maxCallSeconds } from "@/lib/santa-call.server";

const free = { isPremium: false, isUnlimited: false, subscriptionEnd: null };
const pass = { isPremium: true, isUnlimited: false, subscriptionEnd: null };

describe("phone call limits", () => {
  it("free plan allows 3 calls and 2 minutes, counting fractional minutes", () => {
    const usage = computeUsage([30, 45], free);
    expect(usage).toMatchObject({ callsUsed: 2, callsLimit: 3, minutesUsed: 1.25, minutesLimit: 2, canCall: true });
    expect(maxCallSeconds(usage, free)).toBe(45);
  });
  it("free plan blocks after 3 calls or 2 minutes", () => {
    expect(computeUsage([10, 10, 10], free).blockedBy).toBe("calls");
    expect(computeUsage([120], free).blockedBy).toBe("minutes");
  });
  it("Season Pass allows 30 calls and 100 minutes", () => {
    expect(computeUsage(Array(29).fill(60), pass)).toMatchObject({ callsLimit: 30, minutesLimit: 100, canCall: true });
    expect(computeUsage(Array(30).fill(60), pass).blockedBy).toBe("calls");
  });
  it("unlimited accounts are never blocked but calls stop at 30 minutes", () => {
    const plan = { ...pass, isUnlimited: true };
    const usage = computeUsage(Array(40).fill(600), plan);
    expect(usage.canCall).toBe(true);
    expect(maxCallSeconds(usage, plan)).toBe(1800);
  });
});
