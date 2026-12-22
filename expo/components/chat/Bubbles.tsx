import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  type EntryExitAnimationFunction,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { tempo, useReduceMotion } from "@/lib/motion";
import type { ChatMessage, Receipt } from "@/lib/santa-chat";
import { useAppleColors, useThemeColors } from "@/lib/theme";

const ROUND = 20;
// The corner where two bubbles from one person meet is tucked in, as in the iPhone's own Messages.
const TUCKED = 8;
const bubble = { maxWidth: "78%", minHeight: 40, paddingHorizontal: 14, paddingVertical: 9 } as const;

/** A new bubble rises from the message box and settles; it is solid almost at once, so it reads as sent, not as fading in. */
const arrive: EntryExitAnimationFunction = () => {
  "worklet";
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 18 }, { scale: 0.94 }] },
    animations: {
      opacity: withTiming(1, { duration: 90 }),
      transform: [
        { translateY: withSpring(0, { dampingRatio: 1, duration: tempo.card }) },
        { scale: withSpring(1, { dampingRatio: 1, duration: tempo.card }) },
      ],
    },
  };
};

/** Only a message that has just appeared moves; a conversation read back from the phone is simply there. */
function useArrival(at: number) {
  const reduce = useReduceMotion();
  const [fresh] = useState(() => Date.now() - at < 2_000);
  if (!fresh) return undefined;
  return reduce ? FadeIn.duration(150) : arrive;
}

/** One text message, as the iPhone's own Messages draws it: mine in Santa red on the right, Santa's in grey on the left. */
export function MessageBubble({
  message,
  top,
  startsGroup,
  endsGroup,
  onRetry,
}: {
  message: ChatMessage;
  top: number;
  startsGroup: boolean;
  endsGroup: boolean;
  onRetry?: () => void;
}) {
  const colors = useThemeColors();
  const system = useAppleColors();
  const entering = useArrival(message.at);
  const mine = message.from === "me";
  const failed = message.status === "failed";
  const joinedAbove = startsGroup ? ROUND : TUCKED;
  const joinedBelow = endsGroup ? ROUND : TUCKED;
  const body = (
    <View
      style={[
        bubble,
        {
          backgroundColor: mine ? colors.primary : colors.secondary,
          borderRadius: ROUND,
          borderCurve: "continuous",
          ...(mine
            ? { borderTopRightRadius: joinedAbove, borderBottomRightRadius: joinedBelow }
            : { borderTopLeftRadius: joinedAbove, borderBottomLeftRadius: joinedBelow }),
        },
      ]}
    >
      <Text
        selectable
        style={{ fontSize: 17, lineHeight: 22, fontWeight: "400", color: mine ? colors.primaryForeground : colors.foreground }}
      >
        {message.text}
      </Text>
    </View>
  );
  return (
    <Animated.View entering={entering} style={{ alignItems: mine ? "flex-end" : "flex-start", marginTop: top }}>
      {failed && onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Not delivered: ${message.text}. Send again`}
          onPress={onRetry}
          className="active:opacity-60"
          style={{ alignItems: "flex-end", maxWidth: "100%" }}
        >
          {body}
          <Text style={{ fontSize: 13, lineHeight: 18, marginTop: 4, minHeight: 26, color: system.destructive }}>
            Not delivered. Tap to send again.
          </Text>
        </Pressable>
      ) : (
        body
      )}
    </Animated.View>
  );
}

const receiptLabel: Record<Receipt, string> = { sending: "Sending…", delivered: "Delivered", read: "Read" };

/** "Sending…" breathes while the message is on its way, so the wait is visibly alive. */
function Breathing({ on, children }: { on: boolean; children: React.ReactNode }) {
  const reduce = useReduceMotion();
  const breath = useSharedValue(1);
  useEffect(() => {
    if (!on || reduce) {
      breath.value = 1;
      return;
    }
    breath.value = withRepeat(withTiming(0.45, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(breath);
  }, [breath, on, reduce]);
  const style = useAnimatedStyle(() => ({ opacity: breath.value }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** The quiet line under my newest message: it appears with the bubble and follows the message to Santa. */
export function ReceiptLine({ receipt }: { receipt: Receipt }) {
  const label = receiptLabel[receipt];
  return (
    <View
      accessible
      accessibilityLabel={label}
      accessibilityLiveRegion="polite"
      style={{ minHeight: 18, marginTop: 4, alignItems: "flex-end" }}
    >
      {/* Keyed by its words, so each step eases in where the last one stood and nothing below it moves. */}
      <Animated.View key={receipt} entering={FadeIn.duration(180)}>
        <Breathing on={receipt === "sending"}>
          <Text className="text-muted-foreground" style={{ fontSize: 13, lineHeight: 18 }}>
            {label}
          </Text>
        </Breathing>
      </Animated.View>
    </View>
  );
}

function timeLabel(at: number): string {
  const when = new Date(at);
  const time = when.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const days = Math.ceil((midnight.getTime() - at) / 86_400_000);
  if (days <= 0) return `Today ${time}`;
  if (days === 1) return `Yesterday ${time}`;
  return `${when.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })} ${time}`;
}

/** When this part of the conversation happened, centred above it. */
export function TimeLine({ at, top }: { at: number; top: number }) {
  return (
    <Text className="text-center text-muted-foreground" style={{ fontSize: 13, lineHeight: 18, marginTop: top }}>
      {timeLabel(at)}
    </Text>
  );
}

function Dot({ beat, index, color, still }: { beat: SharedValue<number>; index: number; color: string; still: boolean }) {
  const style = useAnimatedStyle(() => {
    if (still) return { opacity: 0.6 };
    // Each dot brightens a third of a beat after the one before it.
    const phase = (beat.value + 1 - index / 3) % 1;
    return { opacity: 0.3 + 0.7 * Math.max(0, 1 - Math.abs(phase - 0.25) * 4) };
  });
  return <Animated.View style={[{ width: 9, height: 9, borderRadius: 4.5, backgroundColor: color }, style]} />;
}

/** Santa is writing: three dots in his bubble. */
export function TypingBubble({ top }: { top: number }) {
  const colors = useThemeColors();
  const reduce = useReduceMotion();
  const beat = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    beat.value = withDelay(
      120,
      withRepeat(withSequence(withTiming(1, { duration: 1100, easing: Easing.linear }), withTiming(0, { duration: 0 })), -1),
    );
    return () => cancelAnimation(beat);
  }, [beat, reduce]);
  return (
    <Animated.View
      entering={reduce ? FadeIn.duration(150) : arrive}
      accessible
      accessibilityLabel="Santa is typing"
      accessibilityLiveRegion="polite"
      style={{ alignItems: "flex-start", marginTop: top }}
    >
      <View
        style={[
          bubble,
          { backgroundColor: colors.secondary, borderRadius: ROUND, borderCurve: "continuous", flexDirection: "row", alignItems: "center", gap: 5 },
        ]}
      >
        {[0, 1, 2].map((index) => (
          <Dot key={index} beat={beat} index={index} color={colors.mutedForeground} still={reduce} />
        ))}
      </View>
    </Animated.View>
  );
}
