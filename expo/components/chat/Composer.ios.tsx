import { Button, Image } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  background,
  buttonStyle,
  clipShape,
  disabled,
  foregroundStyle,
  frame,
  glassEffect,
} from "@expo/ui/swift-ui/modifiers";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import type { ReactNode } from "react";
import { Platform, TextInput, View } from "react-native";

import { NativeHost } from "@/components/native";
import { useThemeColors } from "@/lib/theme";

import { composer, type ComposerProps } from "./Composer.shared";

// Liquid Glass arrived in iOS 26; older phones get a plain filled circle.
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

/** Where a message to Santa is written: a glass text field and a round glass send button of the same height. */
export function Composer({ value, onChangeText, onSend, canSend, placeholder, maxLength }: ComposerProps) {
  const colors = useThemeColors();
  const size = composer.height;
  // The glass sits on the symbol's own frame, so the circle is exactly as tall as the message field. Santa red
  // once there is something to send; clear glass with a grey arrow until then.
  const circle = liquidGlass
    ? glassEffect({
        glass: { variant: "regular", interactive: true, ...(canSend ? { tint: colors.primary } : {}) },
        shape: "circle",
      })
    : background(canSend ? colors.primary : colors.secondary);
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
        <Button onPress={onSend} modifiers={[buttonStyle("plain"), disabled(!canSend), accessibilityLabel("Send")]}>
          <Image
            systemName="arrow.up"
            size={20}
            modifiers={[
              foregroundStyle(canSend ? colors.primaryForeground : colors.mutedForeground),
              frame({ width: size, height: size }),
              circle,
              clipShape("circle"),
            ]}
          />
        </Button>
      </NativeHost>
    </View>
  );
}
