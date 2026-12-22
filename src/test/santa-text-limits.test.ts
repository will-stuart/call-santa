import { describe, expect, it } from "vitest";

import { buildSantaTextPrompt } from "@/lib/santaPrompt";
import { computeMessageUsage, tidyReply } from "@/lib/santa-text.server";

const free = { isPremium: false, isUnlimited: false, subscriptionEnd: null };
const pass = { isPremium: true, isUnlimited: false, subscriptionEnd: null };

describe("text message limits", () => {
  it("free plan allows 5 messages", () => {
    expect(computeMessageUsage(4, free)).toMatchObject({ messagesLimit: 5, unlimited: false, canSend: true });
    expect(computeMessageUsage(5, free).canSend).toBe(false);
  });
  it("Season Pass has no message limit", () => {
    expect(computeMessageUsage(5000, pass)).toMatchObject({ unlimited: true, canSend: true });
  });
  it("unlimited accounts are never blocked", () => {
    expect(computeMessageUsage(5000, { ...pass, isUnlimited: true }).canSend).toBe(true);
  });
});

describe("Santa's text replies", () => {
  it("are one plain message: no voice tags, markdown or line breaks", () => {
    expect(tidyReply("[chuckles] Ho ho ho!\n\n**Lovely** to hear from you.")).toBe("Ho ho ho! Lovely to hear from you.");
  });
  it("stay short even when the model runs long", () => {
    expect(tidyReply("A reindeer flew past. ".repeat(60)).length).toBeLessThanOrEqual(400);
  });
  it("keep the gift and child-safety rules after the family's notes", () => {
    const prompt = buildSantaTextPrompt("\n\nFAMILY NOTES");
    expect(prompt.indexOf("FAMILY NOTES")).toBeLessThan(prompt.indexOf("GIFT REQUESTS"));
    expect(prompt.indexOf("GIFT REQUESTS")).toBeLessThan(prompt.indexOf("CHILD SAFETY"));
  });
});
