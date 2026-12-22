import { Button, Image } from "@expo/ui/swift-ui";
import { accessibilityLabel, buttonBorderShape, buttonStyle, disabled, frame } from "@expo/ui/swift-ui/modifiers";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import type { ReactNode } from "react";
import { Platform, TextInput, View } from "react-native";

import { NativeHost } from "@/components/native";
import { useThemeColors } from "@/lib/theme";

import { composer, type ComposerProps } from "./Composer.shared";

// Below iOS 26 the glass styles fall back to a plain text button, so pick the bordered pair there.
const liquidGlass = parseInt(String(Platform.Version), 10) >= 26;
const field = { flex: 1, minHeight: composer.height, borderRadius: composer.height / 2, justifyContent: "center" } as const;

// The message field floats on Apple's glass material; a text field is the system's own, so only its ground is set here.
function Field({ children }: { children: ReactNode }) {
  if (isLiquidGlassAvailable()) return <GlassView style={field}>{children}</GlassView>;
  return (
    <BlurView tint="systemThinMaterial" style={[field, { overflow: "hidden" }]}>
      {children}
    </BlurView>
  );
}

/** Where a message to Santa is written: a glass text field and Apple's round send button in the brand red. */
export function Composer({ value, onChangeText, onSend, canSend, placeholder, maxLength }: ComposerProps) {
  const colors = useThemeColors();
  const inner = Math.round(composer.height * 0.6);
  return (
    <View className="flex-row items-end gap-stack">
      <Field>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          selectionColor={colors.primary}
          accessibilityLabel={placeholder}
          multiline
          maxLength={maxLength}
          style={{
            maxHeight: composer.maxHeight,
            paddingHorizontal: 18,
            paddingTop: 13,
            paddingBottom: 13,
            fontSize: composer.fontSize,
            lineHeight: composer.lineHeight,
            color: colors.foreground,
          }}
        />
      </Field>
      <NativeHost matchContents>
        <Button
          onPress={onSend}
          modifiers={[
            buttonStyle(liquidGlass ? "glassProminent" : "borderedProminent"),
            buttonBorderShape("circle"),
            disabled(!canSend),
            accessibilityLabel("Send"),
          ]}
        >
          <Image systemName="arrow.up" size={18} modifiers={[frame({ width: inner, height: inner })]} />
        </Button>
      </NativeHost>
    </View>
  );
}
