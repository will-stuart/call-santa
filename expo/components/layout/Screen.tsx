import { Stack, useRouter } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import type { ReactNode } from "react";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, ScrollView, View, type ViewStyle } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import type { HeaderAction } from "@/components/native/types";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabBarSpace } from "@/lib/tab-bar";
import { space, useAppleColors, useThemeColors } from "@/lib/theme";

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
  leadingActions?: HeaderAction[];
  /** Full-bleed decoration behind everything, edge to edge. */
  background?: ReactNode;
  /** Pinned to the bottom, above the home indicator: the screen's main action. */
  footer?: ReactNode;
  /** Names what the footer holds now. When it changes, the new footer fades in instead of snapping. */
  footerKey?: string;
  /** Room kept for the footer even while it is empty, so the content above never jumps as buttons come and go. */
  footerHeight?: number;
  /** False for a screen that fits one view and centres its content. */
  scroll?: boolean;
  /** Apple's grouped background instead of the app's own, for settings and account screens. */
  grouped?: boolean;
  /** The screen is one native form: grouped background, and on the iPhone the form runs edge to edge and scrolls itself. */
  form?: boolean;
  /** Presented as a sheet with its own close action: no back button. */
  modal?: boolean;
  children: ReactNode;
}

/**
 * The frame every screen is built in: the native header with its title and toolbar actions, the safe areas, one
 * readable content column with the app's margins, an optional full-bleed background and a pinned footer.
 */
export function Screen({
  title,
  largeTitle,
  actions,
  leadingActions,
  background,
  footer,
  footerKey,
  footerHeight,
  scroll: scrollProp = true,
  grouped,
  form,
  modal,
  children,
}: ScreenProps) {
  const colors = useThemeColors();
  const system = useAppleColors();
  const flush = Boolean(form) && Platform.OS === "ios";
  const scroll = flush ? false : scrollProp;
  const ground = grouped || form ? system.groupedBackground : colors.background;
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBar = useTabBarSpace();
  const fixed = !scroll;
  const router = useRouter();
  const nativeBack = Platform.OS === "ios" && router.canGoBack() && !leadingActions?.length && !modal;
  const webCanGoBack = Platform.OS === "web" && router.canGoBack() && !modal;

  return (
    <View className="flex-1" style={{ backgroundColor: ground }}>
      <Stack.Screen
        options={{
          title: title ?? "",
          headerLargeTitleEnabled: Boolean(largeTitle),
          // A fixed screen lets its background run under a clear bar; a scrolling one keeps the system's bar.
          headerTransparent: fixed,
          headerShadowVisible: false,
          ...(nativeBack || modal ? { headerBackVisible: false } : {}),
          // Off the iPhone the actions sit in `headerRight`, which stays put unless it is cleared when they go.
          ...(actions?.length ? {} : { headerRight: undefined }),
          ...(Platform.OS === "web" && !leadingActions?.length && !webCanGoBack ? { headerLeft: modal ? () => null : undefined } : {}),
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
              ? { headerStyle: { backgroundColor: ground } }
              : {}),
        }}
      />
      {leadingActions?.length ? <HeaderActions actions={leadingActions} placement="left" /> : nativeBack ? <HeaderActions actions={[{ icon: "chevron.left", label: "Back", onPress: () => router.back() }]} placement="left" /> : null}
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
            { paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + tabBar + space.group },
          ]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[readable, { flex: 1, paddingTop: headerHeight, paddingHorizontal: flush ? 0 : space.margin }]}>
          {children}
        </View>
      )}
      {footer || footerHeight ? (
        <View
          style={[
            readable,
            { paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + tabBar + space.inset },
          ]}
        >
          <View style={{ minHeight: footerHeight, justifyContent: "flex-end" }}>
            {footer ? (
              <Animated.View key={footerKey ?? "footer"} entering={FadeIn.duration(260)}>
                {footer}
              </Animated.View>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}
