import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Screen } from "@/components/layout";
import { LiveTime } from "@/components/native";
import type { HeaderAction } from "@/components/native/types";
import { CallButton } from "@/components/call/CallButton";
import { CallHeader } from "@/components/call/CallHeader";
import { GlassButton } from "@/components/ui/GlassButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { VoiceGlow } from "@/components/VoiceGlow";
import { applySampleDataParam } from "@/lib/sample-data";
import { signOut, useSession } from "@/lib/supabase-auth";
import { fonts, phone, space, useThemeColors } from "@/lib/theme";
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
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id ?? null;
  const { reload } = c;
  // Store screenshots open this screen with `lovable-sample-data=1` to show a made-up family.
  const sample = applySampleDataParam(useLocalSearchParams()["lovable-sample-data"]);

  // Signing in or out on this phone changes whose allowance is shown. Wait until the phone knows who is signed in,
  // so the Sign in button never flashes up for someone who already is.
  useEffect(() => {
    if (sessionLoading) return;
    void reload();
  }, [userId, sessionLoading, reload, sample]);
  const loading = sessionLoading || c.account.state === "loading";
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
            {
              label: "Delete account",
              icon: "trash",
              destructive: true,
              onPress: () => router.push("/delete-account"),
            },
          ],
        },
      ]
    : [];

  // From the first ring until the call has ended, the screen is a phone call, not the welcome page.
  const onCall = c.phase !== "idle";
  const line = allowance(c.account);

  const idle = c.phase === "idle" && !loading;
  const footerKey = live
    ? "live"
    : c.phase === "ringing"
      ? "ringing"
      : !idle
        ? "none"
        : c.account.state === "ready"
          ? ready?.canCall
            ? "call"
            : "plan"
          : c.account.state;

  const canCall = ready?.canCall === true;

  return (
    <Screen
      scroll={false}
      // A call shows only the call: the menu comes back when it ends.
      actions={onCall ? [] : actions}
      background={<VoiceGlow active={live || c.phase === "ringing"} live={live} levels={c.levels} />}
      footerKey={footerKey}
      footerHeight={116}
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
            <CallButton label="End" icon="phone.down.fill" android="call_end" color={phone.end} size={64} onPress={c.hangUp} />
          </View>
        ) : c.phase === "ringing" ? (
          <View className="items-center">
            <CallButton label="End" icon="phone.down.fill" android="call_end" color={phone.end} onPress={c.hangUp} />
          </View>
        ) : !idle ? null : canCall ? (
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
      {onCall ? (
        <View className="flex-1" style={{ paddingTop: space.inset }}>
          <CallHeader
            name="Santa"
            status={c.phase === "ringing" ? "Calling the North Pole…" : c.phase === "ended" ? "Call ended" : undefined}
            timer={
              live && c.startedAt ? (
                <LiveTime date={c.startedAt} format="timer" size={20} color={colors.mutedForeground} />
              ) : undefined
            }
            detail={live && c.muted ? "Muted. Hold the middle button to talk." : (c.notice ?? undefined)}
          />
        </View>
      ) : (
        <View className="flex-1 items-center justify-center gap-inset" style={{ paddingBottom: 96 }}>
          <Image
            source={wordmark}
            accessibilityLabel="Call Santa"
            contentFit="contain"
            style={{ width: "78%", maxWidth: 320, aspectRatio: 1849 / 469 }}
          />
          {loading ? (
            <Skeleton accessibilityLabel="Checking with the North Pole" style={{ width: 220, height: 28 }} />
          ) : (
            <Animated.Text
              key={line}
              entering={FadeIn.duration(260)}
              accessibilityLiveRegion="polite"
              // Animated.Text takes no className, so the colour and alignment are set here.
              style={{ fontFamily: fonts.medium, fontSize: 22, lineHeight: 28, color: colors.foreground, textAlign: "center" }}
            >
              {line}
            </Animated.Text>
          )}
          {ready && !c.voiceAvailable ? (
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
      )}
    </Screen>
  );
}
