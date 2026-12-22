import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Call Santa looks like one of Apple's own apps: the system's backgrounds, labels and greys in light and dark.
// Only two things are the brand's: Santa's coat red on the main action, and the glow that moves with the voices.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff", foreground: "#000000", card: "#f2f2f7", cardForeground: "#000000",
    primary: "#a92130", primaryForeground: "#ffffff", secondary: "#e5e5ea", secondaryForeground: "#000000",
    muted: "#e5e5ea", mutedForeground: "#636366", destructive: "#ff3b30", destructiveForeground: "#ffffff",
    border: "#c6c6c8", input: "#e5e5ea",
  },
  dark: {
    background: "#000000", foreground: "#ffffff", card: "#1c1c1e", cardForeground: "#ffffff",
    primary: "#c0303a", primaryForeground: "#ffffff", secondary: "#2c2c2e", secondaryForeground: "#ffffff",
    muted: "#2c2c2e", mutedForeground: "#98989f", destructive: "#ff453a", destructiveForeground: "#ffffff",
    border: "#38383a", input: "#2c2c2e",
  },
} as const;

// Apple's system colours for settings and account forms: the grouped ground and destructive red. Links, ticks and
// other tinted controls take Santa's coat red, lightened in dark so it reads on a dark group.
// The groups themselves are drawn by the system; these only match what surrounds and tints them.
export const apple = {
  light: { groupedBackground: "#f2f2f7", group: "#ffffff", link: "#a92130", destructive: "#ff3b30" },
  dark: { groupedBackground: "#000000", group: "#1c1c1e", link: "#e8525c", destructive: "#ff453a" },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

export function useAppleColors() {
  return apple[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      // The bar takes the screen's own colour, so only the glass buttons float on it.
      card: colors.background,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// The call glow's lights, named for where they come from: candle gold for the caller, Santa's coat for Santa.
export const lights = { gold: "#e8b43c", coat: "#c0303a" } as const;

// A phone's own two colours: green picks up, red hangs up. Both carry a white glyph.
export const phone = { answer: "#2a9d4a", end: "#d93a40" } as const;
