import { SymbolView } from "expo-symbols";
import { Pressable, TextInput, View, type TextStyle, type ViewStyle } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

import { composer, type ComposerProps } from "./Composer.shared";

// Quick view's stand-in, since a browser cannot draw Apple's glass. Composer.ios.tsx is what the iPhone shows.
export function Composer({ value, onChangeText, onSend, canSend, placeholder, maxLength }: ComposerProps) {
  const colors = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const glass = {
    backgroundColor: dark ? "rgba(44,44,46,0.82)" : "rgba(255,255,255,0.86)",
    borderWidth: 0.5,
    borderColor: dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)",
    backdropFilter: "blur(24px) saturate(180%)",
    boxShadow: dark ? "0 6px 22px rgba(0,0,0,0.4)" : "0 6px 22px rgba(0,0,0,0.08)",
  } as ViewStyle;
  return (
    <View className="flex-row items-end gap-stack">
      <View style={[glass, { flex: 1, minHeight: composer.height, borderRadius: composer.height / 2, justifyContent: "center" }]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel={placeholder}
          multiline
          // A browser text area starts two lines tall; the phone's field starts at one and grows.
          numberOfLines={1}
          maxLength={maxLength}
          style={
            {
              maxHeight: composer.maxHeight,
              paddingHorizontal: 18,
              paddingVertical: 12,
              fontSize: composer.fontSize,
              lineHeight: composer.lineHeight,
              color: colors.foreground,
              outlineWidth: 0,
            } as TextStyle
          }
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send"
        accessibilityState={{ disabled: !canSend }}
        disabled={!canSend}
        onPress={onSend}
        className="active:opacity-80"
        style={{
          width: composer.height,
          height: composer.height,
          borderRadius: composer.height / 2,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: canSend ? colors.primary : colors.secondary,
        }}
      >
        <SymbolView
          {...symbolProps("arrow.up")}
          size={22}
          tintColor={canSend ? colors.primaryForeground : colors.mutedForeground}
        />
      </Pressable>
    </View>
  );
}
