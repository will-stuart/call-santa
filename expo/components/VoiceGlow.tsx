import { Canvas, Fill, Shader } from "@shopify/react-native-skia";
import { useEffect } from "react";
import { useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeOut, useDerivedValue, useSharedValue, withTiming } from "react-native-reanimated";

import { useSceneClock } from "@/components/ui/scene";
import { compileShader } from "@/components/ui/skia";
import { followLevel, speechLevel } from "@/lib/voice-envelope";
import { useReduceMotion } from "@/lib/motion";
import { lights, useAppColorScheme } from "@/lib/theme";

export interface VoiceGlowProps {
  /** Show the light: true from the first ring until the call ends. Off the call there is no glow. */
  active: boolean;
  /** The call is connected: the light follows the voices. While ringing it only ripples low. */
  live: boolean;
  /** Loudness of each side right now, 0 to 1. */
  levels: () => { caller: number; santa: number; callerBands?: [number, number, number]; santaBands?: [number, number, number] };
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// Two lights rising from the bottom edge. Each has its own top line, which is not level: it is a sum of waves that
// travel across the screen at speeds that never line up, so the light is taller in some places than others and the
// tall places drift sideways. A louder voice lifts the whole line and deepens its waves.
const glow = compileShader(
  "voice glow",
  `uniform float2 res;
uniform float t;
uniform float caller;
uniform float santa;
uniform float3 callerBands;
uniform float3 santaBands;
uniform float strength;
uniform float3 gold;
uniform float3 coat;

float waves(float u, float t, float a, float b, float c) {
  return 0.46 * sin(u * 5.3 + t * a) + 0.32 * sin(u * 9.7 - t * b + 1.7) + 0.22 * sin(u * 2.6 + t * c + 4.1);
}

half4 main(float2 xy) {
  float u = xy.x / res.x;
  float d = res.y - xy.y;
  float wS = waves(u, t, 0.71, 1.13, 0.37);
  float wC = waves(1.0 - u, t + 9.0, 1.31, 0.83, 0.53);
  float fS = mix(santaBands.x, santaBands.y, smoothstep(0.0, 0.5, u)) + santaBands.z * sin(u * 11.0);
  float fC = mix(callerBands.x, callerBands.y, smoothstep(0.0, 0.5, u)) + callerBands.z * cos(u * 13.0);
  float hS = res.y * (0.06 + 0.34 * santa) * (1.0 + (0.06 + 0.34 * santa) * wS + 0.35 * santa * fS);
  float hC = res.y * (0.04 + 0.44 * caller) * (1.0 + (0.04 + 0.44 * caller) * wC + 0.45 * caller * fC);
  float aS = exp(-(d * d) / (hS * hS) * 2.4) * (0.12 + 0.78 * santa) * strength;
  float aC = exp(-(d * d) / (hC * hC) * 2.4) * (0.05 + 0.90 * caller) * strength;
  float a = 1.0 - (1.0 - aS) * (1.0 - aC);
  float3 c = (coat * aS + gold * aC) / max(aS + aC, 0.0001);
  return half4(c * a, a);
}`,
);

const coat = rgb(lights.coat);
const gold = rgb(lights.gold);

/**
 * The light at the bottom of the call screen, shown only during a call. Candle gold rises with the caller's voice
 * and Santa's coat red with his, so the screen shows who is being heard. Decoration only: it takes no touches and
 * is hidden from VoiceOver.
 */
export function VoiceGlow({ active, live, levels }: VoiceGlowProps) {
  const { width, height } = useWindowDimensions();
  const t = useSceneClock(3);
  const reduce = useReduceMotion();
  const scheme = useAppColorScheme();
  const callerBands = useSharedValue([0, 0, 0]);
  const santaBands = useSharedValue([0, 0, 0]);
  const caller = useSharedValue(0);
  const santa = useSharedValue(0);

  // During a call, read both voices every frame and let the light chase them.
  useEffect(() => {
    if (!live) {
      callerBands.value = [0, 0, 0];
      santaBands.value = [0, 0, 0];
      caller.value = withTiming(0, { duration: 200 });
      santa.value = withTiming(0, { duration: 200 });
      return;
    }
    let frame = 0;
    let previous = 0;
    const read = (timestamp: number) => {
      const now = levels();
      const elapsed = previous ? timestamp - previous : 16;
      previous = timestamp;
      const gain = reduce ? 0.4 : 1;
      caller.value = followLevel(caller.value, speechLevel(now.caller) * gain, elapsed);
      santa.value = followLevel(santa.value, speechLevel(now.santa) * gain, elapsed);
      callerBands.value = now.callerBands ?? [0, 0, 0];
      santaBands.value = now.santaBands ?? [0, 0, 0];
      frame = requestAnimationFrame(read);
    };
    frame = requestAnimationFrame(read);
    return () => cancelAnimationFrame(frame);
  }, [live, levels, caller, santa, callerBands, santaBands, reduce]);

  const uniforms = useDerivedValue(() => ({
    res: [width, height],
    t: t.value,
    caller: caller.value,
    santa: santa.value,
    callerBands: callerBands.value,
    santaBands: santaBands.value,
    strength: scheme === "dark" ? 1 : 0.75,
    gold,
    coat,
  }));

  if (!active) return null;
  return (
    <Animated.View
      entering={FadeIn.duration(600)}
      exiting={FadeOut.duration(400)}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
    >
      <Canvas style={{ flex: 1 }}>
        <Fill>
          <Shader source={glow} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </Animated.View>
  );
}
