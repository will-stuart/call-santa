import { Text, View } from "react-native";


export interface ScreenHeadingProps {
  title: string;
  /** One line under the title, in the secondary ink. */
  detail?: string;
  align?: "left" | "center";
}

/** A screen's own heading in the app's storybook face, with one supporting line. */
export function ScreenHeading({ title, detail, align = "left" }: ScreenHeadingProps) {
  const textAlign = align;
  return (
    <View className="gap-stack" style={{ alignItems: align === "center" ? "center" : "flex-start" }}>
      <Text
        accessibilityRole="header"
        className="text-foreground"
        style={{ fontWeight: "600", fontSize: 34, lineHeight: 41, textAlign }}
      >
        {title}
      </Text>
      {detail ? (
        <Text className="text-muted-foreground" style={{ fontWeight: "400", fontSize: 17, lineHeight: 22, textAlign }}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}
