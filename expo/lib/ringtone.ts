import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// The old-telephone ring while Santa picks up. Sound may stay quiet where the audio part is not in this build yet.
type AudioLib = typeof import("expo-audio");
type Player = ReturnType<AudioLib["createAudioPlayer"]>;

const audio: AudioLib | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExpoAudio") ? (require("expo-audio") as AudioLib) : null;

let player: Player | null = null;

export function startRinging(): void {
  if (!audio) return;
  try {
    player ??= audio.createAudioPlayer(require("../assets/phone-ring.mp3"));
    player.loop = true;
    void player.seekTo(0);
    player.play();
  } catch {
    /* ringing is decoration: the call goes on without it */
  }
}

export function stopRinging(): void {
  try {
    player?.pause();
  } catch {
    /* nothing playing */
  }
}
