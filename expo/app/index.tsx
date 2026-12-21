import { Image } from "expo-image";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { Text, View } from "react-native";

import { Screen } from "@/components/layout";
import { LiveTime } from "@/components/native";
import type { HeaderAction } from "@/components/native/types";
import { CallButton } from "@/components/call/CallButton";
import { GlassButton } from "@/components/ui/GlassButton";
import { VoiceGlow } from "@/components/VoiceGlow";
import { signOut, useSession } from "@/lib/supabase-auth";
import { fonts, phone, useThemeColors } from "@/lib/theme";
import { useCall, type Account } from "@/lib/useCall";

const wordmark = require("../assets/wordmark.png");

function allowance(account: Account): string {
  switch (account.state) {
    case "loading":
      return "Checking with the North Pole…";
    case "signedOut":
      return "Sign in on this phone to call Santa.";
    case "offline":
      return "Santa's line isn't connected in this preview.";
    case "failed":
      return "The North Pole didn't answer.";
    case "ready": {
      const s = account.status;
      if (s.unlimited) return "Unlimited calls";
      if (s.blockedBy === "calls") return `All ${s.callsLimit} calls used`;
      if (s.blockedBy === "minutes") return `All ${s.minutesLimit} minutes used`;
      const calls = s.callsLimit - s.callsUsed;
      const minutes = Math.round((s.minutesLimit - s.minutesUsed) * 10) / 10;
      return `${calls} ${calls === 1 ? "call" : "calls"} and ${minutes} ${minutes === 1 ? "minute" : "minutes"} left`;
    }
  }
}

export default function CallScreen() {
  const colors = useThemeColors();
  const c = useCall();
  const router = useRouter();
  const { session } = useSession();
  const userId = session?.user.id ?? null;
  const { refresh } = c;

  // Signing in or out on this phone changes whose allowance is shown.
  useEffect(() => {
    void refresh();
  }, [userId, refresh]);
  const live = c.phase === "connected";
  const ready = c.account.state === "ready" ? c.account.status : null;
  const manageUrl = ready?.manageUrl;

  const actions: HeaderAction[] = manageUrl
    ? [
        {
          icon: "ellipsis.circle",
          label: "More",
          menu: [
            {
              label: "Family notes and plan",
              icon: "person.2",
              onPress: () => void WebBrowser.openBrowserAsync(manageUrl),
            },
            {
              label: "Sign out",
              icon: "rectangle.portrait.and.arrow.right",
              onPress: () => void signOut(),
            },
          ],
        },
      ]
    : [];

  const line = live
    ? c.muted
      ? "Muted. Hold to talk"
      : c.santaSpeaking
        ? "Santa is talking"
        : "Santa is listening"
    : c.phase === "ringing"
      ? "Ringing the North Pole…"
      : allowance(c.account);

  const canCall = ready?.canCall === true;

  return (
    <Screen
      scroll={false}
      actions={actions}
      background={<VoiceGlow live={live} levels={c.levels} />}
      footer={
        live ? (
          <View className="flex-row items-end justify-center gap-item">
            <CallButton
              label={c.muted ? "Unmute" : "Mute"}
              icon={c.muted ? "mic.slash.fill" : "mic.fill"}
              android={c.muted ? "mic_off" : "mic"}
              size={64}
              onPress={c.toggleMute}
            />
            <CallButton
              label="Hold to talk"
              icon="hand.tap.fill"
              android="touch_app"
              size={84}
              onHoldStart={c.talkStart}
              onHoldEnd={c.talkEnd}
            />
            <CallButton label="Hang up" icon="phone.down.fill" android="call_end" color={phone.end} size={64} onPress={c.hangUp} />
          </View>
        ) : c.phase === "ringing" ? (
          <View className="items-center">
            <CallButton label="Hang up" icon="phone.down.fill" android="call_end" color={phone.end} onPress={c.hangUp} />
          </View>
        ) : canCall ? (
          <View className="items-center">
            <CallButton label="Call Santa" icon="phone.fill" android="call" color={phone.answer} size={84} onPress={() => void c.call()} />
          </View>
        ) : c.account.state === "signedOut" ? (
          <GlassButton label="Sign in" systemImage="person.crop.circle" prominent fullWidth onPress={() => router.push("/sign-in")} />
        ) : c.account.state === "failed" ? (
          <GlassButton label="Try again" systemImage="arrow.clockwise" fullWidth onPress={() => void c.refresh()} />
        ) : ready && !ready.canCall && manageUrl ? (
          <GlassButton
            label={ready.plan === "seasonPass" ? "See your plan" : "Get a Season Pass"}
            systemImage="arrow.up.right"
            fullWidth
            onPress={() => void WebBrowser.openBrowserAsync(manageUrl)}
          />
        ) : null
      }
    >
      <View className="flex-1 items-center justify-center gap-inset" style={{ paddingBottom: 96 }}>
        <Image
          source={wordmark}
          accessibilityLabel="Call Santa"
          contentFit="contain"
          style={{ width: "78%", maxWidth: 320, aspectRatio: 1849 / 469 }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-center text-foreground"
          style={{ fontFamily: fonts.medium, fontSize: 22, lineHeight: 28 }}
        >
          {line}
        </Text>
        {live && c.startedAt ? (
          <LiveTime date={c.startedAt} format="timer" size={17} color={colors.mutedForeground} />
        ) : null}
        {!live && c.phase === "idle" && ready && !c.voiceAvailable ? (
          <Text className="text-center text-muted-foreground" style={{ fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 }}>
            Calls need the latest version of this app.
          </Text>
        ) : null}
        {c.notice ? (
          <Text className="text-center text-muted-foreground" style={{ fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 }}>
            {c.notice}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
