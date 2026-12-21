import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Platform, Pressable, Text, View, type ViewStyle } from "react-native";

import { materialSymbol, symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { AnchoredMenu } from "./AnchoredMenu";
import type { HeaderAction, HeaderActionsProps } from "./types";

// Quick view stands in for the iPhone toolbar's glass circle; the phone draws the real one (HeaderActions.ios.tsx).
const webGlass =
  Platform.OS === "web"
    ? ({
        width: 44,
        height: 44,
        minWidth: 44,
        borderRadius: 22,
        marginLeft: 8,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.14)",
        backgroundColor: "rgba(255,255,255,0.08)",
        backdropFilter: "blur(14px) saturate(1.6)",
      } as ViewStyle)
    : null;

// Stack.Toolbar draws nothing on Android for an SF Symbol, so the actions go in `headerRight` as top app bar buttons.
export function HeaderActions({ actions, tint, placement = "right" }: HeaderActionsProps) {
  const c = useThemeColors();
  const color = tint ?? c.foreground;
  return (
    <Stack.Screen
      options={{
        [placement === "left" ? "headerLeft" : "headerRight"]: () => (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {actions.map((action) => (
              <ActionButton key={action.label} action={action} color={color} ripple={c.muted} />
            ))}
          </View>
        ),
      }}
    />
  );
}

function ActionButton({ action, color, ripple }: { action: HeaderAction; color: string; ripple: string }) {
  const [open, setOpen] = useState(false);
  const overflow = action.menu && /^ellipsis(\.circle)?$/.test(action.icon);
  const android = action.android ?? (overflow ? "more_vert" : materialSymbol(action.icon));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={action.label}
      accessibilityState={action.menu ? { expanded: open } : undefined}
      onPress={action.menu ? () => setOpen(true) : action.onPress}
      android_ripple={{ color: ripple, borderless: true, radius: 24 }}
      style={[
        { minWidth: 48, height: 48, paddingHorizontal: android ? 0 : 12, alignItems: "center", justifyContent: "center" },
        webGlass,
      ]}
      className="active:opacity-60"
    >
      {android ? (
        <SymbolView {...symbolProps(action.icon, { android })} size={24} tintColor={color} />
      ) : (
        <Text style={{ fontSize: 14, fontWeight: "500", color }}>{action.label}</Text>
      )}
      {action.menu ? <AnchoredMenu open={open} onClose={() => setOpen(false)} items={action.menu} /> : null}
    </Pressable>
  );
}
