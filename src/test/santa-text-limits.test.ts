import { describe, expect, it } from "vitest";

import { buildSantaTextPrompt } from "@/lib/santaPrompt";
import { computeMessageUsage, tidyReply } from "@/lib/santa-text.server";

const free = { isPremium: false, isUnlimited: false, subscriptionEnd: null };
const pass = { isPremium: true, isUnlimited: false, subscriptionEnd: null };

describe("text message limits", () => {
  it("free plan allows 10 messages", () => {
    expect(computeMessageUsage(9, free)).toMatchObject({ messagesLimit: 10, canSend: true });
    expect(computeMessageUsage(10, free).canSend).toBe(false);
  });
  it("Season Pass allows 200 messages a month", () => {
    expect(computeMessageUsage(199, pass)).toMatchObject({ messagesLimit: 200, canSend: true });
    expect(computeMessageUsage(200, pass).canSend).toBe(false);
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
