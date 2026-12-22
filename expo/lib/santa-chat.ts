// The rules of texting Santa, kept free of phone code so they can be tested: he never answers instantly.

export interface ChatMessage {
  id: string;
  from: "me" | "santa";
  text: string;
  /** When it appears in the conversation. Santa's reply is saved with the moment it is due, not when it was written. */
  at: number;
  /** My messages only. */
  status?: "sending" | "sent" | "failed";
}

/** Santa takes about 20 seconds to write back: somewhere between these two. */
export const REPLY_MIN_MS = 16_000;
export const REPLY_MAX_MS = 24_000;
/** How long after sending the "Santa is typing" dots appear. */
export const TYPING_AFTER_MS = 8_000;
/** The longest message the composer accepts. */
export const MAX_MESSAGE_LENGTH = 500;
/** How much of the conversation Santa is shown when he writes back. */
const LINES_FOR_SANTA = 16;
/** How much of the conversation the phone keeps. */
export const KEPT_MESSAGES = 200;

export function replyDelay(random: number = Math.random()): number {
  return Math.round(REPLY_MIN_MS + Math.min(1, Math.max(0, random)) * (REPLY_MAX_MS - REPLY_MIN_MS));
}

/** When Santa's reply shows: never before his writing time is up, however fast the answer arrived. */
export function revealAt(sentAt: number, delay: number, arrivedAt: number): number {
  return Math.max(sentAt + delay, arrivedAt);
}

export function visibleMessages(messages: ChatMessage[], now: number): ChatMessage[] {
  return messages.filter((message) => message.at <= now);
}

/** True from sending until Santa's reply is on screen (or the message failed). */
export function waitingOnSanta(messages: ChatMessage[], now: number): boolean {
  const last = messages[messages.length - 1];
  if (!last) return false;
  if (last.from === "santa") return last.at > now;
  return last.status !== "failed";
}

export function santaIsTyping(messages: ChatMessage[], now: number): boolean {
  if (!waitingOnSanta(messages, now)) return false;
  const mine = [...messages].reverse().find((message) => message.from === "me");
  return Boolean(mine) && now >= mine!.at + TYPING_AFTER_MS;
}

/** A conversation read back from the phone: a message that was still on its way when the app closed never arrived. */
export function restoreMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages
    .slice(-KEPT_MESSAGES)
    .map((message) => (message.status === "sending" ? { ...message, status: "failed" as const } : message));
}

/** What Santa reads before writing back: the recent conversation, without messages that never reached him. */
export function linesForSanta(messages: ChatMessage[], now: number): Array<{ from: "me" | "santa"; text: string }> {
  return visibleMessages(messages, now)
    .filter((message) => message.status !== "failed")
    .slice(-LINES_FOR_SANTA)
    .map(({ from, text }) => ({ from, text: text.slice(0, MAX_MESSAGE_LENGTH) }));
}

/** What the line under my newest message says, from the moment Send is pressed until Santa's reply lands. */
export type Receipt = "sending" | "delivered" | "read";

export function receiptFor(messages: ChatMessage[], now: number): Receipt | null {
  const shown = visibleMessages(messages, now);
  const last = shown[shown.length - 1];
  if (!last || last.from !== "me" || last.status === "failed") return null;
  // Delivered is only said once the North Pole has answered, never assumed.
  if (last.status === "sending") return "sending";
  return santaIsTyping(messages, now) ? "read" : "delivered";
}

/** A quiet time line is shown above a message that comes this long after the one before it. */
export const TIME_GAP_MS = 15 * 60_000;
/** Space above a row: bubbles from one person sit close, a change of speaker gets room. */
export const GAP = { tight: 2, afterTime: 8, speaker: 12, time: 20 } as const;

export type ChatRow =
  | { key: string; kind: "time"; at: number; top: number }
  | { key: string; kind: "message"; message: ChatMessage; top: number; startsGroup: boolean; endsGroup: boolean }
  | { key: "receipt"; kind: "receipt"; receipt: Receipt }
  | { key: "typing"; kind: "typing"; top: number };

/** The conversation as it is laid out: time lines, bubbles grouped by speaker, the receipt and the typing dots. */
export function chatRows(messages: ChatMessage[], receipt: Receipt | null, typing: boolean): ChatRow[] {
  const rows: ChatRow[] = [];
  messages.forEach((message, index) => {
    const before = messages[index - 1];
    const after = messages[index + 1];
    const timed = !before || message.at - before.at > TIME_GAP_MS;
    const startsGroup = timed || before.from !== message.from;
    const endsGroup = !after || after.from !== message.from || after.at - message.at > TIME_GAP_MS;
    if (timed) rows.push({ key: `time-${message.id}`, kind: "time", at: message.at, top: before ? GAP.time : 0 });
    rows.push({
      key: message.id,
      kind: "message",
      message,
      top: timed ? GAP.afterTime : startsGroup ? GAP.speaker : GAP.tight,
      startsGroup,
      endsGroup,
    });
  });
  if (receipt) rows.push({ key: "receipt", kind: "receipt", receipt });
  if (typing) rows.push({ key: "typing", kind: "typing", top: GAP.speaker });
  return rows;
}
