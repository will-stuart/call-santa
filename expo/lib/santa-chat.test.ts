import { expect, test } from "bun:test";

import { type ChatMessage, chatRows, linesForSanta, receiptFor, replyDelay, restoreMessages, revealAt, santaIsTyping, visibleMessages, waitingOnSanta } from "./santa-chat";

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

test("the line under my message says Sending at once, Delivered only once it arrived, then Read as Santa types", () => {
  expect(receiptFor([me(0, "sending")], 0)).toBe("sending");
  // Still on its way after several seconds: never called delivered early.
  expect(receiptFor([me(0, "sending")], 5_000)).toBe("sending");
  const answered = [me(0), santa(20_000)];
  expect(receiptFor(answered, 3_000)).toBe("delivered");
  expect(receiptFor(answered, 9_000)).toBe("read");
  expect(receiptFor(answered, 20_000)).toBeNull();
  expect(receiptFor([me(0, "failed")], 1_000)).toBeNull();
});

test("bubbles from one person sit close, a change of speaker gets room, and a long pause gets a time line", () => {
  const minute = 60_000;
  const later = 20 * minute;
  const messages = [me(0), { ...me(1_000), id: "m2" }, santa(21_000), me(later)];
  const rows = chatRows(messages, "delivered", false);
  expect(rows.map((row) => row.kind)).toEqual(["time", "message", "message", "message", "time", "message", "receipt"]);
  const bubbles = rows.filter((row) => row.kind === "message");
  expect(bubbles.map((row) => row.top)).toEqual([8, 2, 12, 8]);
  expect(bubbles.map((row) => [row.startsGroup, row.endsGroup])).toEqual([
    [true, false],
    [false, true],
    [true, true],
    [true, true],
  ]);
  expect(chatRows([me(0)], "read", true).map((row) => row.kind)).toEqual(["time", "message", "receipt", "typing"]);
});
