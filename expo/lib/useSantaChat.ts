import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError, getSantaMessageStatus, sendSantaMessage, type GetSantaMessageStatusOutput } from "@/lib/api.gen";
import { impact, success } from "@/lib/haptics";
import { BackendUnavailableError } from "@/lib/lovable-api";
import {
  type ChatMessage,
  KEPT_MESSAGES,
  linesForSanta,
  receiptFor,
  replyDelay,
  restoreMessages,
  revealAt,
  santaIsTyping,
  visibleMessages,
  waitingOnSanta,
} from "@/lib/santa-chat";

export type ChatAccount =
  | { state: "loading" }
  | { state: "signedOut" }
  | { state: "offline" }
  | { state: "failed" }
  | { state: "ready"; status: GetSantaMessageStatusOutput };

// The conversation stays on this phone only, one per signed-in family.
const storageKey = (userId: string) => `santa-chat:v1:${userId}`;

/** The text conversation with Santa: what was said, the family's allowance, and Santa's unhurried replies. */
export function useSantaChat(userId: string | null, sessionLoading: boolean) {
  const [account, setAccount] = useState<ChatAccount>({ state: "loading" });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const owner = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const status = await getSantaMessageStatus();
      // A website that hasn't been published with this operation answers with a page, not an allowance.
      if (typeof status?.canSend !== "boolean") {
        setAccount({ state: "failed" });
        return;
      }
      setAccount({ state: "ready", status });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setAccount({ state: "signedOut" });
      else if (error instanceof BackendUnavailableError) setAccount({ state: "offline" });
      else setAccount({ state: "failed" });
    }
  }, []);

  // Whoever is signed in on this phone gets their own conversation and allowance.
  useEffect(() => {
    if (sessionLoading) return;
    let current = true;
    owner.current = userId;
    setLoaded(false);
    setMessages([]);
    if (!userId) {
      // Nobody is signed in on this phone: no need to ask the North Pole.
      setAccount({ state: "signedOut" });
      setLoaded(true);
      return;
    }
    setAccount({ state: "loading" });
    void refresh();
    AsyncStorage.getItem(storageKey(userId))
      .then((saved) => {
        if (!current) return;
        const parsed: unknown = saved ? JSON.parse(saved) : [];
        setMessages(Array.isArray(parsed) ? restoreMessages(parsed as ChatMessage[]) : []);
      })
      .catch(() => {})
      .finally(() => {
        if (current) setLoaded(true);
      });
    return () => {
      current = false;
    };
  }, [userId, sessionLoading, refresh]);

  // Every change is written through this, so the saved conversation never lags behind the screen.
  const update = useCallback((change: (messages: ChatMessage[]) => ChatMessage[]) => {
    setMessages((before) => {
      const after = change(before).slice(-KEPT_MESSAGES);
      const id = owner.current;
      if (id) AsyncStorage.setItem(storageKey(id), JSON.stringify(after)).catch(() => {});
      return after;
    });
  }, []);

  const waiting = waitingOnSanta(messages, now);
  // The clock only runs while a reply is on its way.
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [waiting]);

  const shown = visibleMessages(messages, now);
  const santaShown = shown.filter((message) => message.from === "santa").length;
  const seen = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded) {
      seen.current = null;
      return;
    }
    // A reply landing is felt; the conversation loading from the phone is not.
    if (seen.current !== null && santaShown > seen.current) success();
    seen.current = santaShown;
  }, [santaShown, loaded]);

  const send = useCallback(
    async (text: string) => {
      const body = text.trim();
      const sender = owner.current;
      if (!body || !sender) return;
      const sentAt = Date.now();
      const mine: ChatMessage = { id: Crypto.randomUUID(), from: "me", text: body, at: sentAt, status: "sending" };
      const lines = [...linesForSanta(messages, sentAt), { from: "me" as const, text: body }].slice(-16);
      // Felt the moment Send is pressed, before anything has travelled.
      impact();
      setNow(sentAt);
      update((all) => [...all, mine]);
      const settle = (status: "sent" | "failed") =>
        update((all) => all.map((message) => (message.id === mine.id ? { ...message, status } : message)));
      try {
        const answer = await sendSantaMessage({ lines });
        // Someone else signed in while Santa was writing: this reply is not theirs.
        if (owner.current !== sender) return;
        const reply: ChatMessage = {
          id: Crypto.randomUUID(),
          from: "santa",
          text: answer.reply,
          at: revealAt(sentAt, replyDelay(), Date.now()),
        };
        update((all) => [
          ...all.map((message) => (message.id === mine.id ? { ...message, status: "sent" as const } : message)),
          reply,
        ]);
        setAccount((before) =>
          before.state === "ready"
            ? {
                state: "ready",
                status: {
                  ...before.status,
                  messagesUsed: answer.messagesUsed,
                  messagesLimit: answer.messagesLimit,
                  canSend: answer.canSend,
                },
              }
            : before,
        );
      } catch (error) {
        if (owner.current !== sender) return;
        settle("failed");
        if (error instanceof ApiError && error.status === 401) setAccount({ state: "signedOut" });
        // 403 is the plan's limit: show the new allowance.
        else if (error instanceof ApiError && error.status === 403) void refresh();
      }
    },
    [messages, update, refresh],
  );

  /** Sends a message that did not go through again, in its place at the end of the conversation. */
  const retry = useCallback(
    (id: string) => {
      const failed = messages.find((message) => message.id === id && message.status === "failed");
      if (!failed) return;
      update((all) => all.filter((message) => message.id !== id));
      void send(failed.text);
    },
    [messages, update, send],
  );

  const clear = useCallback(() => update(() => []), [update]);

  return {
    account,
    loaded,
    messages: shown,
    waiting,
    receipt: receiptFor(messages, now),
    typing: santaIsTyping(messages, now),
    send,
    retry,
    clear,
    refresh,
  };
}
