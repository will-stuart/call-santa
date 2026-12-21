import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { lights } from "@/lib/theme";

export interface VoiceGlowProps {
  /** A call is live: the glow follows the voices. Otherwise it rests low and breathes. */
  live: boolean;
  /** Loudness of each side right now, 0 to 1. */
  levels: () => { caller: number; santa: number };
}

// rgba() strings: an 8-digit hex is not read the same way on every platform.
function soft(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
const clear = (hex: string) => soft(hex, 0);

/**
 * The light at the bottom of the call screen. Candle gold rises with the caller's voice and Santa's coat red
 * with his, so the screen shows who is being heard. Decoration only: it takes no touches and is hidden from VoiceOver.
 */
export function VoiceGlow({ live, levels }: VoiceGlowProps) {
  const { height } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const band = Math.round(height * 0.62);
  const caller = useSharedValue(0);
  const santa = useSharedValue(0);
  const breath = useSharedValue(0);

  // At rest the glow breathes slowly, like tree lights.
  useEffect(() => {
    if (reduceMotion) {
      breath.value = 0.5;
      return;
    }
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
    return () => cancelAnimation(breath);
  }, [breath, reduceMotion]);

  // During a call, read both voices every frame and let the light chase them.
  useEffect(() => {
    if (!live) {
      caller.value = withTiming(0, { duration: 500 });
      santa.value = withTiming(0, { duration: 500 });
      return;
    }
    let frame = 0;
    const read = () => {
      const now = levels();
      // Speech sits low on the 0 to 1 scale; lift it so quiet children still move the light.
      caller.value = withTiming(Math.min(1, now.caller * 2.4), { duration: 110 });
      santa.value = withTiming(Math.min(1, now.santa * 2.4), { duration: 110 });
      frame = requestAnimationFrame(read);
    };
    frame = requestAnimationFrame(read);
    return () => cancelAnimationFrame(frame);
  }, [live, levels, caller, santa]);

  const goldStyle = useAnimatedStyle(() => ({
    opacity: 0.5 + caller.value * 0.5,
    transform: [{ translateY: band * (0.72 - caller.value * 0.55) }],
  }));
  const coatStyle = useAnimatedStyle(() => ({
    opacity: 0.6 + breath.value * 0.2 + santa.value * 0.2,
    transform: [{ translateY: band * (0.5 - breath.value * 0.05 - santa.value * 0.42) }],
  }));

  const layer = { position: "absolute", left: 0, right: 0, bottom: 0, height: band } as const;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, overflow: "hidden" }}
    >
      <Animated.View style={[layer, coatStyle]}>
        <LinearGradient colors={[clear(lights.coat), soft(lights.coat, 0.45), soft(lights.coat, 1)]} style={{ flex: 1 }} />
      </Animated.View>
      <Animated.View style={[layer, goldStyle]}>
        <LinearGradient
          colors={[clear(lights.gold), soft(lights.gold, 0.25), soft(lights.gold, 0.9)]}
          style={{ flex: 1 }}
        />
      </Animated.View>
    </View>
  );
}

