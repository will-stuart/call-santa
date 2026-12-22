import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { TabBarSpace, useTabBarHidden } from "@/lib/tab-bar";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

// The stand-in bar's height and the gap under it; the bar floats over the screen, so screens keep this much clear.
const BAR_SPACE = 62 + 16;

// Quick view's stand-in for the iPhone's Liquid Glass tab bar.
export default function TabsLayout() {
  const colors = useThemeColors();
  const hidden = useTabBarHidden();
  return (
    <TabBarSpace.Provider value={hidden ? 0 : BAR_SPACE}>
      <Tabs
        screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary }}
        tabBar={(props) => (hidden ? null : <FloatingTabBar {...props} />)}
      >
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ color, size }) => (
                <SymbolView name={{ web: tab.md } as never} tintColor={color} size={size} />
              ),
            }}
          />
        ))}
      </Tabs>
    </TabBarSpace.Provider>
  );
}
