import type { ButtonProps } from "@expo/ui/swift-ui";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, Text, type ColorValue, type ViewStyle } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

export type GlassButtonProps = {
  label: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  /** The screen's one primary action, filled with the accent. */
  prominent?: boolean;
  /** SF Symbol beside the label. */
  systemImage?: ButtonProps["systemImage"];
  /** Spans its container: long labels, and the single action under a screen's peak. */
  fullWidth?: boolean;
  /** Fill of a prominent button; defaults to the theme's primary. */
  tint?: ColorValue;
};

// Clear like the native glass button, so the preview shows its real contrast over content.
const glassBlur = { backdropFilter: "blur(14px) saturate(1.6)" } as ViewStyle;

// Web build, and the type every platform build shares: tsc resolves `./GlassButton` here.
// Metro serves GlassButton.ios.tsx on iOS and GlassButton.android.tsx on Android.
export function GlassButton({ label, onPress, prominent, systemImage, fullWidth, tint, loading, disabled }: GlassButtonProps) {
  const colors = useThemeColors();
  const ink = prominent ? colors.primaryForeground : colors.foreground;
  const scheme = useAppColorScheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={loading || disabled}
      accessibilityLabel={label}
      accessibilityState={{ busy: Boolean(loading), disabled: Boolean(loading || disabled) }}
      className="active:opacity-80"
      style={{
        minHeight: 50,
        borderRadius: 25,
        paddingHorizontal: 20,
        flexDirection: "row",
        gap: 8,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.14)",
        alignSelf: fullWidth ? "stretch" : "flex-start",
        backgroundColor: prominent
          ? (tint ?? colors.primary)
          : scheme === "dark"
            ? "rgba(255,255,255,0.08)"
            : "rgba(255,255,255,0.22)",
        ...(prominent ? null : glassBlur),
      }}
    >
      {loading ? <ActivityIndicator color={ink} accessibilityLabel="Processing" /> : systemImage ? <SymbolView {...symbolProps(systemImage)} size={20} tintColor={ink} /> : null}
      <Text style={{ fontSize: 17, fontWeight: "600", color: ink }}>
        {label}
      </Text>
    </Pressable>
  );
}
