import { SymbolView } from "expo-symbols";
import { Pressable, TextInput, View, type TextStyle, type ViewStyle } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

import { composer, type ComposerProps } from "./Composer.shared";

// Quick view's stand-in, since a browser cannot draw Apple's glass. Composer.ios.tsx is what the iPhone shows.
export function Composer({ value, onChangeText, onSend, canSend, placeholder, maxLength }: ComposerProps) {
  const colors = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  // Glass as a browser can draw it: a clear, blurred body with a lit top edge and a soft shadow beneath.
  const lit = dark ? "inset 0 1px 0 rgba(255,255,255,0.22)" : "inset 0 1px 0 rgba(255,255,255,0.9)";
  const lift = dark ? "0 8px 28px rgba(0,0,0,0.5)" : "0 8px 28px rgba(0,0,0,0.12)";
  const glass = {
    backgroundColor: dark ? "rgba(58,58,60,0.55)" : "rgba(255,255,255,0.6)",
    backgroundImage: dark
      ? "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 60%)"
      : "linear-gradient(180deg, rgba(255,255,255,0.9), rgba(255,255,255,0.25) 70%)",
    borderWidth: 1,
    borderColor: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.06)",
    backdropFilter: "blur(24px) saturate(180%)",
    boxShadow: `${lit}, ${lift}`,
  } as ViewStyle;
  const sendGlass = {
    ...glass,
    ...(canSend
      ? {
          backgroundColor: colors.primary,
          backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.32), rgba(255,255,255,0) 58%)",
          borderColor: "rgba(255,255,255,0.28)",
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 22px ${colors.primary}66`,
        }
      : {}),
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
              // No browser focus ring: the phone's field shows only its caret, in Santa red.
              outlineStyle: "none",
              caretColor: colors.primary,
            } as unknown as TextStyle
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
        style={[
          sendGlass,
          { width: composer.height, height: composer.height, borderRadius: composer.height / 2, alignItems: "center", justifyContent: "center" },
        ]}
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
