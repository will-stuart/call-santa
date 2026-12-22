import { expect, test } from "bun:test";

import { type ChatMessage, linesForSanta, replyDelay, restoreMessages, revealAt, santaIsTyping, visibleMessages, waitingOnSanta } from "./santa-chat";

const me = (at: number, status: ChatMessage["status"] = "sent"): ChatMessage => ({ id: `m${at}`, from: "me", text: "Hello Santa", at, status });
const santa = (at: number): ChatMessage => ({ id: `s${at}`, from: "santa", text: "Ho ho ho!", at });

test("Santa takes about 20 seconds to write back, never instantly", () => {
  for (const r of [0, 0.25, 0.5, 0.75, 1]) {
    expect(replyDelay(r)).toBeGreaterThanOrEqual(16_000);
    expect(replyDelay(r)).toBeLessThanOrEqual(24_000);
  }
  expect(replyDelay(0.5)).toBe(20_000);
  // The answer arrived after 2 seconds, but it still waits for the full writing time.
  expect(revealAt(1_000, 20_000, 3_000)).toBe(21_000);
  // A slow answer shows as soon as it arrives.
  expect(revealAt(1_000, 20_000, 30_000)).toBe(30_000);
});

test("the reply stays hidden, with typing dots near the end, until it is due", () => {
  const messages = [me(0), santa(20_000)];
  expect(visibleMessages(messages, 5_000)).toHaveLength(1);
  expect(waitingOnSanta(messages, 5_000)).toBe(true);
  expect(santaIsTyping(messages, 5_000)).toBe(false);
  expect(santaIsTyping(messages, 12_000)).toBe(true);
  expect(visibleMessages(messages, 20_000)).toHaveLength(2);
  expect(waitingOnSanta(messages, 20_000)).toBe(false);
  expect(santaIsTyping(messages, 20_000)).toBe(false);
});

test("a message cut off when the app closed is marked as not delivered and is not shown to Santa", () => {
  const restored = restoreMessages([me(0), santa(20_000), me(30_000, "sending")]);
  expect(restored[2]?.status).toBe("failed");
  expect(waitingOnSanta(restored, 40_000)).toBe(false);
  expect(linesForSanta(restored, 40_000)).toEqual([
    { from: "me", text: "Hello Santa" },
    { from: "santa", text: "Ho ho ho!" },
  ]);
});
