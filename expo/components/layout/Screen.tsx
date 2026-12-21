import { Stack, useRouter } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import type { ReactNode } from "react";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, ScrollView, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import type { HeaderAction } from "@/components/native/types";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

// Quick view's stand-in for the iPhone's glass back button; the phone draws the system one.
const webBack = {
  width: 44,
  height: 44,
  borderRadius: 22,
  marginLeft: 16,
  alignItems: "center",
  justifyContent: "center",
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.14)",
  backgroundColor: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(14px) saturate(1.6)",
} as ViewStyle;

export interface ScreenProps {
  /** Shown in the native bar; leave out on a screen whose content names it. */
  title?: string;
  /** The big collapsing title, for screens that scroll. */
  largeTitle?: boolean;
  /** Buttons and menus in the native bar's trailing edge. */
  actions?: HeaderAction[];
  /** Full-bleed decoration behind everything, edge to edge. */
  background?: ReactNode;
  /** Pinned to the bottom, above the home indicator: the screen's main action. */
  footer?: ReactNode;
  /** False for a screen that fits one view and centres its content. */
  scroll?: boolean;
  children: ReactNode;
}

/**
 * The frame every screen is built in: the native header with its title and toolbar actions, the safe areas, one
 * readable content column with the app's margins, an optional full-bleed background and a pinned footer.
 */
export function Screen({ title, largeTitle, actions, background, footer, scroll = true, children }: ScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const fixed = !scroll;
  const router = useRouter();
  const webCanGoBack = Platform.OS === "web" && router.canGoBack();

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: title ?? "",
          headerLargeTitleEnabled: Boolean(largeTitle),
          // A fixed screen lets its background run under a clear bar; a scrolling one keeps the system's bar.
          headerTransparent: fixed,
          headerShadowVisible: false,
          ...(webCanGoBack
            ? {
                headerLeft: () => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Back"
                    onPress={() => router.back()}
                    className="active:opacity-70"
                    style={webBack}
                  >
                    <SymbolView {...symbolProps("chevron.left")} size={22} tintColor={colors.foreground} />
                  </Pressable>
                ),
              }
            : {}),
          ...(fixed
            ? { headerStyle: { backgroundColor: "transparent" } }
            : Platform.OS === "web"
              ? { headerStyle: { backgroundColor: colors.background } }
              : {}),
        }}
      />
      {actions?.length ? <HeaderActions actions={actions} /> : null}
      {background ? (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
          {background}
        </View>
      ) : null}
      {scroll ? (
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            readable,
            { paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.group },
          ]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[readable, { flex: 1, paddingTop: headerHeight, paddingHorizontal: space.margin }]}>
          {children}
        </View>
      )}
      {footer ? (
        <View
          style={[
            readable,
            { paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + space.inset },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}
