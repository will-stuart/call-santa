import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError, finishCall, getCallStatus, logCallStarted, startCall, type GetCallStatusOutput } from "@/lib/api.gen";
import { impact, success, tick } from "@/lib/haptics";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { startRinging, stopRinging } from "@/lib/ringtone";
import { SAMPLE_CALL_ELAPSED_MS, sampleCallStatus, sampleDataOn, sampleLevels } from "@/lib/sample-data";
import { useVoice, voiceAvailable } from "@/lib/voice";

export type CallPhase = "idle" | "ringing" | "connected" | "ended";

export type Account =
  | { state: "loading" }
  | { state: "signedOut" }
  | { state: "offline" }
  | { state: "failed" }
  | { state: "ready"; status: GetCallStatusOutput };

const RING_MS = 1500;
// How long "Call ended" stays up, so the screen settles instead of snapping back.
const ENDED_MS = 1400;

/** One call to Santa from start to finish: the family's allowance, ringing, the live line and the ending. */
export function useCall() {
  const [account, setAccount] = useState<Account>({ state: "loading" });
  const [phase, setPhase] = useState<CallPhase>("idle");
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const callId = useRef<Promise<string | null> | null>(null);
  const connectedAt = useRef<number | null>(null);
  const maxSeconds = useRef(0);
  const hardStop = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settling = useRef(false);
  const sampleRing = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    if (sampleDataOn()) {
      setAccount({ state: "ready", status: sampleCallStatus });
      return;
    }
    try {
      const status = await getCallStatus();
      // A website that hasn't been published with the phone's operations answers with a page, not an allowance.
      if (typeof status?.canCall !== "boolean" || typeof status.callsLimit !== "number") {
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

  // A different person on this phone: show the loading state, not the last person's allowance.
  const reload = useCallback(async () => {
    setAccount({ state: "loading" });
    await refresh();
  }, [refresh]);

  // Saves how long the call lasted, once, then shows the new allowance.
  const settle = useCallback(async () => {
    if (settling.current) return;
    settling.current = true;
    if (hardStop.current) clearTimeout(hardStop.current);
    hardStop.current = null;
    stopRinging();
    const began = connectedAt.current;
    const pending = callId.current;
    connectedAt.current = null;
    callId.current = null;
    setStartedAt(null);
    try {
      if (!began) {
        setPhase("idle");
        await refresh();
        return;
      }
      // Hold "Call ended" until the new allowance is known, so the numbers never flick from old to new.
      setPhase("ended");
      const held = new Promise<void>((resolve) => setTimeout(() => resolve(), ENDED_MS));
      if (pending) {
        const id = await pending;
        const durationSeconds = Math.round((Date.now() - began) / 1000);
        if (id) await finishCall({ id, durationSeconds }).catch(() => {});
      }
      await Promise.all([refresh(), held]);
      setPhase("idle");
    } finally {
      settling.current = false;
    }
  }, [refresh]);

  const voice = useVoice({
    onConnect: () => {
      stopRinging();
      success();
      connectedAt.current = Date.now();
      setStartedAt(new Date());
      setPhase("connected");
      callId.current = logCallStarted()
        .then((log) => log.id)
        .catch(() => null);
    },
    onDisconnect: () => {
      void settle();
    },
    onError: () => {
      setNotice("Santa's line crackled. Please try again.");
      void settle();
    },
  });
  const { start, end, setMuted } = voice;

  // The call ends by itself when the plan's minutes run out.
  useEffect(() => {
    if (phase !== "connected" || maxSeconds.current <= 0) return;
    hardStop.current = setTimeout(() => {
      setNotice("Santa has to feed the reindeer now. That's all your minutes for this period.");
      end();
    }, maxSeconds.current * 1000);
    return () => {
      if (hardStop.current) clearTimeout(hardStop.current);
    };
  }, [phase, end]);

  const call = useCallback(async () => {
    if (phase !== "idle") return;
    tick();
    // Store screenshots: a pretend call that rings, then shows the live line. No one is called and nothing is saved.
    if (sampleDataOn()) {
      setNotice(null);
      setPhase("ringing");
      sampleRing.current = setTimeout(() => {
        sampleRing.current = null;
        setStartedAt(new Date(Date.now() - SAMPLE_CALL_ELAPSED_MS));
        setPhase("connected");
      }, RING_MS);
      return;
    }
    if (!voiceAvailable) {
      setNotice("Santa can only pick up in the installed iPhone app.");
      return;
    }
    setNotice(null);
    setPhase("ringing");
    startRinging();
    try {
      const [pass] = await Promise.all([startCall(), new Promise<void>((resolve) => setTimeout(() => resolve(), RING_MS))]);
      maxSeconds.current = pass.maxSeconds;
      await start(pass);
    } catch (error) {
      stopRinging();
      setPhase("idle");
      if (error instanceof ApiError && error.status === 401) setAccount({ state: "signedOut" });
      else if (error instanceof ApiError && error.status === 403) void refresh();
      else if (error instanceof ApiError && error.status === 429)
        setNotice("Santa's line is busy right now. Try again in a minute.");
      else if (error instanceof ApiError) setNotice("Santa couldn't be reached. Please try again.");
      else setNotice("Santa can't hear you. Allow the microphone, then try again.");
    }
  }, [phase, start, refresh]);

  const hangUp = useCallback(() => {
    impact();
    if (sampleRing.current) clearTimeout(sampleRing.current);
    sampleRing.current = null;
    setMuted(false);
    end();
    void settle();
  }, [end, setMuted, settle]);

  const toggleMute = useCallback(() => {
    tick();
    setMuted(!voice.muted);
  }, [setMuted, voice.muted]);

  // Hold to talk: the microphone opens while the button is held and closes when the finger lifts.
  const talkStart = useCallback(() => {
    tick();
    setMuted(false);
  }, [setMuted]);
  const talkEnd = useCallback(() => {
    setMuted(true);
  }, [setMuted]);

  const pretend = sampleDataOn() && phase === "connected";

  return {
    account,
    phase,
    startedAt,
    notice,
    voiceAvailable,
    santaSpeaking: pretend ? true : voice.santaSpeaking,
    muted: voice.muted,
    levels: pretend ? sampleLevels : voice.levels,
    call,
    hangUp,
    toggleMute,
    talkStart,
    talkEnd,
    refresh,
    reload,
  };
}
