import { Button, HStack, Label, ProgressView } from "@expo/ui/swift-ui";
import { accessibilityLabel, buttonStyle, controlSize, disabled as disabledModifier, frame } from "@expo/ui/swift-ui/modifiers";
import { Platform } from "react-native";

import { NativeHost } from "@/components/native";

import type { GlassButtonProps } from "./GlassButton";

// Below iOS 26 the glass styles fall back to a plain text button, so pick the bordered pair there.
const liquidGlass = parseInt(String(Platform.Version), 10) >= 26;

// NativeHost's tint fills the prominent style; `tint` overrides it for this button only.
export function GlassButton({ label, onPress, prominent, systemImage, fullWidth, tint, loading, disabled }: GlassButtonProps) {
  const style = prominent ? (liquidGlass ? "glassProminent" : "borderedProminent") : liquidGlass ? "glass" : "bordered";
  const modifiers = [buttonStyle(style), controlSize("large"), disabledModifier(Boolean(loading || disabled)), accessibilityLabel(label)];

  if (fullWidth) {
    // The frame goes on the Label: on the Button it centers a small capsule in a wide invisible frame.
    return (
      <NativeHost seedColor={tint} matchContents={{ vertical: true }} style={{ alignSelf: "stretch" }}>
        <Button onPress={onPress} modifiers={modifiers}>
          <HStack spacing={8} modifiers={[frame({ maxWidth: Infinity })]}>
            {loading ? <ProgressView /> : null}
            <Label title={label} systemImage={loading ? undefined : systemImage} />
          </HStack>
        </Button>
      </NativeHost>
    );
  }
  return (
    <NativeHost seedColor={tint} matchContents>
      <Button onPress={onPress} modifiers={modifiers}>
        <HStack spacing={8}>{loading ? <ProgressView /> : null}<Label title={label} systemImage={loading ? undefined : systemImage} /></HStack>
      </Button>
    </NativeHost>
  );
}
