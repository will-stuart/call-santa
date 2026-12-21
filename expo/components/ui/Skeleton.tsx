import { useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface SkeletonProps {
  /** What is loading, read out by VoiceOver in place of the block. */
  accessibilityLabel?: string;
  className?: string;
  /** The size of the content this stands in for, so nothing moves when it arrives. */
  style?: StyleProp<ViewStyle>;
}

/** A softly pulsing block in the shape of content that is still loading. Use it wherever a screen waits. */
export function Skeleton({ accessibilityLabel = "Loading", className, style }: SkeletonProps) {
  const reduce = useReduceMotion();
  const pulse = useSharedValue(0.9);
  useEffect(() => {
    if (reduce) {
      pulse.value = 0.7;
      return;
    }
    pulse.value = withRepeat(withTiming(0.4, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse, reduce]);
  const animated = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      className={cn("rounded-full bg-muted", className)}
      style={[style, animated]}
    />
  );
}
