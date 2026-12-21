import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { fonts, hairline, useThemeColors } from "@/lib/theme";

const icon = require("../../assets/icon.png");

export interface CallHeaderProps {
  /** Who is on the line. */
  name: string;
  /** The small line above the name: "Calling…", "Call ended". Left out while `timer` is shown. */
  status?: string;
  /** The running call time, shown in place of `status` once the call connects. */
  timer?: ReactNode;
  /** One quiet line under the name, such as "Muted". */
  detail?: string;
}

/** The top of a phone call, as the iPhone's own call screen sets it: a small picture, the call's state, the name. */
export function CallHeader({ name, status, timer, detail }: CallHeaderProps) {
  const colors = useThemeColors();
  return (
    <Animated.View entering={FadeIn.duration(260)} className="gap-item">
      <View className="flex-row items-center gap-item">
        <Image
          source={icon}
          accessibilityIgnoresInvertColors
          style={{ width: 64, height: 64, borderRadius: 32, borderWidth: hairline, borderColor: colors.border }}
        />
        <View className="flex-1">
          <View style={{ minHeight: 25, justifyContent: "center" }}>
            {timer ?? (
              <Text
                accessibilityLiveRegion="polite"
                numberOfLines={1}
                className="text-muted-foreground"
                style={{ fontFamily: fonts.regular, fontSize: 20, lineHeight: 25 }}
              >
                {status}
              </Text>
            )}
          </View>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            className="text-foreground"
            style={{ fontFamily: fonts.semibold, fontSize: 34, lineHeight: 41 }}
          >
            {name}
          </Text>
        </View>
      </View>
      {detail ? (
        <Text
          accessibilityLiveRegion="polite"
          className="text-muted-foreground"
          style={{ fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 }}
        >
          {detail}
        </Text>
      ) : null}
    </Animated.View>
  );
}
