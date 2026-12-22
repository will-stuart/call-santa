import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import { useTabBarHidden } from "@/lib/tab-bar";
import { tabs } from "@/lib/tabs";
import { useAppleColors, useThemeColors } from "@/lib/theme";

// The system tab bar: Liquid Glass on the iPhone. Quick view draws its own stand-in (_layout.web.tsx).
export default function TabsLayout() {
  const system = useAppleColors();
  const colors = useThemeColors();
  const hidden = useTabBarHidden();
  const platform = usePlatformTabsOptions();
  return (
    <NativeTabs
      {...platform}
      tintColor={system.link}
      indicatorColor={colors.secondary}
      labelVisibilityMode="labeled"
      hidden={hidden}
    >
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
