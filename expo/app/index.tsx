import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { Screen } from "@/components/layout";
import { GlassButton } from "@/components/ui/GlassButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/lib/supabase-auth";
import { useAppColorScheme } from "@/lib/theme";

// The full-colour logo, never recoloured: cream letters for dark, red letters for light, as on the website.
const wordmark = require("../assets/wordmark.png");
const wordmarkLight = require("../assets/wordmark-light.png");

/** Home: signed out it welcomes; signed in it is where a call or a message to Santa starts. */
export default function HomeScreen() {
  const scheme = useAppColorScheme();
  const router = useRouter();
  const { session, loading } = useSession();
  const state = loading ? "loading" : session ? "signedIn" : "signedOut";

  return (
    <Screen
      scroll={false}
      leadingActions={[{ icon: "gearshape", label: "Settings", onPress: () => router.push("/settings") }]}
      footerKey={state}
      footerHeight={116}
      footer={
        state === "signedIn" ? (
          <View className="gap-item">
            <GlassButton label="Call Santa" systemImage="phone.fill" prominent fullWidth onPress={() => router.push("/voice")} />
            <GlassButton label="Message Santa" systemImage="message.fill" fullWidth onPress={() => router.push("/chat")} />
          </View>
        ) : state === "signedOut" ? (
          <GlassButton label="Sign in" systemImage="person.crop.circle" prominent fullWidth onPress={() => router.push("/sign-in")} />
        ) : null
      }
    >
      <View className="flex-1 items-center justify-center gap-inset" style={{ paddingBottom: 96 }}>
        <Image
          source={scheme === "dark" ? wordmark : wordmarkLight}
          accessibilityLabel="Call Santa"
          contentFit="contain"
          style={{ width: "78%", maxWidth: 320, aspectRatio: 1849 / 469 }}
        />
        {state === "loading" ? (
          <Skeleton accessibilityLabel="Checking with the North Pole" style={{ width: 220, height: 28 }} />
        ) : (
          <Text className="text-center text-foreground" style={{ fontWeight: "500", fontSize: 22, lineHeight: 28 }}>
            {state === "signedIn" ? "Call Santa or send him a message." : "Sign in on this phone to call Santa."}
          </Text>
        )}
      </View>
    </Screen>
  );
}
