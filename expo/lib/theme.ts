import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Call Santa: a storybook Christmas card held up to tree lights. Mulled-wine ground, cream ink, Santa's coat red on
// the one action, and a glow of candle gold and coat red that moves with the voices on the call.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    // Apple's own light greys, so the light app sits on the system's ground rather than a tinted one.
    background: "#f2f2f7", foreground: "#32171d", card: "#ffffff", cardForeground: "#32171d",
    primary: "#a92130", primaryForeground: "#ffffff", secondary: "#e5e5ea", secondaryForeground: "#32171d",
    muted: "#e5e5ea", mutedForeground: "#636366", destructive: "#b62530", destructiveForeground: "#ffffff",
    border: "#c6c6c8", input: "#e5e5ea",
  },
  dark: {
    background: "#1f0d12",
    foreground: "#f6efe0",
    card: "#2d151b",
    cardForeground: "#f6efe0",
    primary: "#c0303a",
    primaryForeground: "#ffffff",
    secondary: "#3a2228",
    secondaryForeground: "#f6efe0",
    muted: "#3a2228",
    mutedForeground: "#c9b79a",
    destructive: "#e5484d",
    destructiveForeground: "#ffffff",
    border: "#44282f",
    input: "#3a2228",
  },
} as const;

// Apple's system colours for settings and account forms: the grouped ground, link blue and destructive red.
// The groups themselves are drawn by the system; these only match what surrounds and tints them.
export const apple = {
  light: { groupedBackground: "#f2f2f7", link: "#007aff", destructive: "#ff3b30" },
  dark: { groupedBackground: "#000000", link: "#0a84ff", destructive: "#ff453a" },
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

// Fredoka, the website's storybook face, loaded in app/_layout.tsx.
export const fonts = { regular: "Fredoka_400Regular", medium: "Fredoka_500Medium", semibold: "Fredoka_600SemiBold" } as const;
