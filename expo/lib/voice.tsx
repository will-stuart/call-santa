import { useCallback, useMemo, type ReactNode } from "react";
import { frequencyBands } from "./voice-envelope";
import { NativeModules, Platform } from "react-native";

// Santa's voice line. The engine needs native call parts that only exist once the phone app has been rebuilt with
// them, so it is loaded behind a check: without them the app still opens and the call screen says why it cannot ring.
type Sdk = typeof import("@elevenlabs/react-native");

function loadSdk(): Sdk | null {
  const hasNativeParts =
    Platform.OS === "web" ||
    (NativeModules["LivekitReactNativeModule"] != null && NativeModules["WebRTCModule"] != null);
  if (!hasNativeParts) return null;
  try {
    return require("@elevenlabs/react-native") as Sdk;
  } catch {
    return null;
  }
}

const sdk = loadSdk();

export const voiceAvailable = sdk !== null;

export interface VoiceHandlers {
  onConnect: () => void;
  onDisconnect: () => void;
  onError: () => void;
}

export interface VoiceStart {
  token: string;
  prompt: string;
  firstMessage: string;
}

export interface Voice {
  connected: boolean;
  /** Santa is talking; otherwise he is listening. */
  santaSpeaking: boolean;
  muted: boolean;
  setMuted: (muted: boolean) => void;
  start: (options: VoiceStart) => Promise<void>;
  end: () => void;
  /** Loudness of each side right now, 0 to 1. */
  levels: () => { caller: number; santa: number; callerBands?: [number, number, number]; santaBands?: [number, number, number] };
}

export function VoiceProvider({ children }: { children: ReactNode }) {
  if (!sdk) return <>{children}</>;
  const Provider = sdk.ConversationProvider;
  return <Provider>{children}</Provider>;
}

const silent = { caller: 0, santa: 0 };

function useUnavailableVoice(_handlers: VoiceHandlers): Voice {
  return useMemo(
    () => ({
      connected: false,
      santaSpeaking: false,
      muted: false,
      setMuted: () => {},
      start: () => Promise.reject(new Error("Voice calls are not available in this build")),
      end: () => {},
      levels: () => silent,
    }),
    [],
  );
}

function makeUseVoice(lib: Sdk) {
  return function useSdkVoice(handlers: VoiceHandlers): Voice {
    const conversation = lib.useConversation({
      onConnect: handlers.onConnect,
      onDisconnect: handlers.onDisconnect,
      onError: handlers.onError,
    });
    const { startSession, endSession, setMuted: rawSetMuted, getInputVolume, getOutputVolume, getInputByteFrequencyData, getOutputByteFrequencyData } = conversation;
    const connected = conversation.status === "connected";

    // The engine throws when muting with no live call.
    const setMuted = useCallback(
      (muted: boolean) => {
        try {
          rawSetMuted(muted);
        } catch {
          /* no active call */
        }
      },
      [rawSetMuted],
    );

    const start = useCallback(
      async ({ token, prompt, firstMessage }: VoiceStart) => {
        await startSession({
          conversationToken: token,
          connectionType: "webrtc",
          overrides: { agent: { firstMessage, prompt: { prompt } } },
        });
      },
      [startSession],
    );

    const end = useCallback(() => {
      try {
        void endSession();
      } catch {
        /* already ended */
      }
    }, [endSession]);

    const levels = useCallback(() => {
      try {
        if (!connected) return silent;
        const caller = conversation.isMuted ? 0 : getInputVolume();
        const santa = getOutputVolume();
        // Loudness only on the phone. The engine's frequency reading asks the phone for 1,024 bands of each voice 25
        // times a second, which floods the app and stalls the call, so the bands are read in Quick view alone.
        if (Platform.OS !== "web") return { caller, santa };
        let callerBands: [number, number, number] = [0, 0, 0];
        let santaBands: [number, number, number] = [0, 0, 0];
        try {
          if (!conversation.isMuted) callerBands = frequencyBands(getInputByteFrequencyData());
          santaBands = frequencyBands(getOutputByteFrequencyData());
        } catch { /* retain real RMS levels if frequency analysis is unavailable */ }
        return { caller, santa, callerBands, santaBands };
      } catch {
        return silent;
      }
    }, [getInputVolume, getOutputVolume, getInputByteFrequencyData, getOutputByteFrequencyData, connected, conversation.isMuted]);

    return {
      connected,
      santaSpeaking: connected && conversation.isSpeaking,
      muted: conversation.isMuted,
      setMuted,
      start,
      end,
      levels,
    };
  };
}

export const useVoice: (handlers: VoiceHandlers) => Voice = sdk ? makeUseVoice(sdk) : useUnavailableVoice;
