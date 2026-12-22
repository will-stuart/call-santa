import { Stack } from "expo-router";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { platformStackOptions } from "@/components/native";

/**
 * The navigation stack inside one tab, so `Screen` gets its native bar there. On the phones it also measures the
 * safe area inside the tab, which is how screens know to stay clear of the system tab bar.
 */
export function TabStack() {
  const stack = (
    <Stack screenOptions={{ headerShown: true, headerShadowVisible: false, ...platformStackOptions }}>
      <Stack.Screen name="index" options={{ title: "" }} />
    </Stack>
  );
  // Quick view keeps the preview's own safe area and adds room for its stand-in bar through TabBarSpace.
  return Platform.OS === "web" ? stack : <SafeAreaProvider>{stack}</SafeAreaProvider>;
}
