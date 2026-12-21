import { SymbolView } from "expo-symbols";
import { Pressable, type ViewStyle } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { CallButtonFrame, type CallButtonProps } from "./CallButton.shared";

export type { CallButtonProps };

// Quick view's stand-in, since a browser cannot draw Apple's controls. CallButton.ios.tsx is what the iPhone shows.
export function CallButton({ label, caption, icon, android, color, size = 72, onPress, onHoldStart, onHoldEnd }: CallButtonProps) {
  const colors = useThemeColors();
  return (
    <CallButtonFrame label={label} caption={caption}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        onPressIn={onHoldStart}
        onPressOut={onHoldEnd}
        className="active:opacity-80"
        style={
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.16)",
            backgroundColor: color ?? "rgba(255,255,255,0.1)",
            backdropFilter: "blur(14px) saturate(1.6)",
          } as ViewStyle
        }
      >
        <SymbolView
          {...symbolProps(icon, { android })}
          size={Math.round(size * 0.42)}
          tintColor={color ? colors.primaryForeground : colors.foreground}
        />
      </Pressable>
    </CallButtonFrame>
  );
}
