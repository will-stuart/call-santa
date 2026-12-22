import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import type { ChatMessage } from "@/lib/santa-chat";
import { useAppleColors, useThemeColors } from "@/lib/theme";

const bubble = { maxWidth: "80%", minHeight: 40, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 } as const;

/** One text message, as the iPhone's own Messages draws it: mine in Santa red on the right, Santa's in grey on the left. */
export function MessageBubble({ message, onRetry }: { message: ChatMessage; onRetry?: () => void }) {
  const colors = useThemeColors();
  const system = useAppleColors();
  const reduce = useReduceMotion();
  const mine = message.from === "me";
  const failed = message.status === "failed";
  const body = (
    <View
      style={[
        bubble,
        { backgroundColor: mine ? colors.primary : colors.secondary, opacity: message.status === "sending" ? 0.7 : 1 },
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
    <Animated.View
      entering={reduce ? undefined : FadeInDown.duration(240)}
      style={{ alignItems: mine ? "flex-end" : "flex-start", marginTop: 6 }}
    >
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

/** The quiet line under my newest message once it has reached the North Pole. */
export function Delivered() {
  return (
    <Text className="text-muted-foreground" style={{ fontSize: 13, lineHeight: 18, marginTop: 4, textAlign: "right" }}>
      Delivered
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
export function TypingBubble() {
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
      entering={reduce ? undefined : FadeInDown.duration(240)}
      accessible
      accessibilityLabel="Santa is typing"
      accessibilityLiveRegion="polite"
      style={{ alignItems: "flex-start", marginTop: 6 }}
    >
      <View style={[bubble, { backgroundColor: colors.secondary, flexDirection: "row", alignItems: "center", gap: 5 }]}>
        {[0, 1, 2].map((index) => (
          <Dot key={index} beat={beat} index={index} color={colors.mutedForeground} still={reduce} />
        ))}
      </View>
    </Animated.View>
  );
}
