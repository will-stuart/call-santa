import { useCallback, useMemo, type ReactNode } from "react";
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
  levels: () => { caller: number; santa: number };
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
    const { startSession, endSession, setMuted: rawSetMuted, getInputVolume, getOutputVolume } = conversation;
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
        return { caller: getInputVolume(), santa: getOutputVolume() };
      } catch {
        return silent;
      }
    }, [getInputVolume, getOutputVolume]);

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
