import { SymbolView } from "expo-symbols";
import { Children, type ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import type { SFSymbol } from "expo-symbols";

import { symbolProps } from "@/lib/symbols";
import { hairline, useAppleColors, useThemeColors } from "@/lib/theme";

/**
 * Quick view's and Android's stand-in for Apple's grouped form: a titled, rounded group of rows with inset
 * separators. On the iPhone the same screens are drawn by SwiftUI's own `Form` and `Section`.
 */
export function Group({ title, children }: { title?: string; children: ReactNode }) {
  const colors = useThemeColors();
  const system = useAppleColors();
  const rows = Children.toArray(children);
  return (
    <View style={{ gap: 8 }}>
      {title ? (
        <Text accessibilityRole="header" style={{ color: colors.mutedForeground, fontSize: 15, fontWeight: "600", paddingHorizontal: 16 }}>
          {title}
        </Text>
      ) : null}
      <View style={{ backgroundColor: system.group, borderRadius: 26, overflow: "hidden" }}>
        {rows.map((row, index) => (
          <View key={index}>
            {index ? <View style={{ height: hairline, marginLeft: 16, backgroundColor: colors.border }} /> : null}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

export interface GroupRowProps {
  label: string;
  systemImage?: SFSymbol;
  onPress?: () => void;
  /** Link rows take Apple's blue; plain rows the label colour. */
  link?: boolean;
  destructive?: boolean;
  selected?: boolean;
  /** Opens another screen: shows the disclosure chevron. */
  navigates?: boolean;
  loading?: boolean;
  disabled?: boolean;
}

export function GroupRow({ label, systemImage, onPress, link, destructive, selected, navigates, loading, disabled }: GroupRowProps) {
  const colors = useThemeColors();
  const system = useAppleColors();
  const ink = destructive ? system.destructive : link ? system.link : colors.foreground;
  const content = (
    <View style={{ minHeight: 52, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 }}>
      {systemImage ? <SymbolView {...symbolProps(systemImage)} size={22} tintColor={ink} /> : null}
      <Text style={{ flex: 1, color: ink, fontSize: 17, lineHeight: 22 }}>{label}</Text>
      {loading ? (
        <ActivityIndicator />
      ) : selected ? (
        <SymbolView {...symbolProps("checkmark")} size={18} tintColor={system.link} />
      ) : navigates ? (
        <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.border} />
      ) : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled || loading), selected }}
      disabled={Boolean(disabled || loading)}
      onPress={onPress}
      className="active:opacity-60"
    >
      {content}
    </Pressable>
  );
}

/** The small grey note under a group. */
export function GroupNote({ children, problem }: { children: ReactNode; problem?: boolean }) {
  const colors = useThemeColors();
  const system = useAppleColors();
  return (
    <Text accessibilityLiveRegion="polite" style={{ color: problem ? system.destructive : colors.mutedForeground, fontSize: 15, lineHeight: 20, paddingHorizontal: 16 }}>
      {children}
    </Text>
  );
}
