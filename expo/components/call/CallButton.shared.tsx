import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { fonts } from "@/lib/theme";

export type CallButtonProps = {
  /** Read by VoiceOver, and shown under the circle unless `caption` replaces it. */
  label: string;
  caption?: string;
  icon: SFSymbol;
  /** Material name for Quick view and Android. */
  android: AndroidSymbol;
  /** Fills the circle: green to call, red to hang up. Left out, the circle is clear glass. */
  color?: string;
  /** Diameter in points. */
  size?: number;
  onPress?: () => void;
  /**
   * Hold to talk: called when a finger lands and when it lifts. Apple's button reports taps only, so a button with
   * these is drawn on Apple's glass material instead of as a system button.
   */
  onHoldStart?: () => void;
  onHoldEnd?: () => void;
};

/** A round call control with its caption underneath; the platform files supply the circle. */
export function CallButtonFrame({ label, caption, children }: Pick<CallButtonProps, "label" | "caption"> & { children: ReactNode }) {
  return (
    <View style={{ alignItems: "center", gap: 8, minWidth: 92 }}>
      {children}
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no"
        className="text-center text-muted-foreground"
        style={{ fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 }}
      >
        {caption ?? label}
      </Text>
    </View>
  );
}
