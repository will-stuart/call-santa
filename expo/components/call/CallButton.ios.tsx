import { Button, Image } from "@expo/ui/swift-ui";
import { accessibilityLabel, buttonBorderShape, buttonStyle, frame } from "@expo/ui/swift-ui/modifiers";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, View } from "react-native";

import { NativeHost } from "@/components/native";
import { useThemeColors } from "@/lib/theme";

import { CallButtonFrame, type CallButtonProps } from "./CallButton.shared";

export type { CallButtonProps };

// Below iOS 26 the glass styles fall back to a plain text button, so pick the bordered pair there.
const liquidGlass = parseInt(String(Platform.Version), 10) >= 26;

/** Apple's own round button: Liquid Glass, filled with `color` when it has one. */
export function CallButton(props: CallButtonProps) {
  const { label, caption, icon, color, size = 72, onPress, onHoldStart } = props;
  if (onHoldStart) return <HoldButton {...props} />;
  const style = color ? (liquidGlass ? "glassProminent" : "borderedProminent") : liquidGlass ? "glass" : "bordered";
  // The system adds its own padding around the label, so the symbol's frame is smaller than the circle.
  const inner = Math.round(size * 0.6);
  return (
    <CallButtonFrame label={label} caption={caption}>
      <NativeHost seedColor={color} matchContents>
        <Button onPress={onPress} modifiers={[buttonStyle(style), buttonBorderShape("circle"), accessibilityLabel(label)]}>
          <Image systemName={icon} size={Math.round(size * 0.36)} modifiers={[frame({ width: inner, height: inner })]} />
        </Button>
      </NativeHost>
    </CallButtonFrame>
  );
}

// Apple's button has no "finger down, finger up" signal, so hold to talk sits on Apple's interactive glass material.
function HoldButton({ label, caption, icon, size = 72, onHoldStart, onHoldEnd }: CallButtonProps) {
  const colors = useThemeColors();
  const shape = { width: size, height: size, borderRadius: size / 2, overflow: "hidden" } as const;
  const press = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPressIn={onHoldStart}
      onPressOut={onHoldEnd}
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
    >
      <SymbolView name={icon} size={Math.round(size * 0.42)} tintColor={colors.foreground} />
    </Pressable>
  );
  return (
    <CallButtonFrame label={label} caption={caption}>
      {isLiquidGlassAvailable() ? (
        <GlassView isInteractive style={shape}>
          {press}
        </GlassView>
      ) : (
        <View style={[shape, { backgroundColor: colors.card }]}>{press}</View>
      )}
    </CallButtonFrame>
  );
}
