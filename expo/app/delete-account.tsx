import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Alert, Platform, Text, View } from "react-native";

import { Screen, ScreenHeading } from "@/components/layout";
import { GlassButton } from "@/components/ui/GlassButton";
import { ApiError, deleteAccount, getCallStatus } from "@/lib/api.gen";
import { signOut } from "@/lib/supabase-auth";
import { fonts, phone } from "@/lib/theme";

// Quick view runs in a browser, where the system alert does not exist.
declare const window: { confirm(message: string): boolean };

const removed = [
  "Your family notes for Santa",
  "Your call history and Santa's memory notes",
  "Your sign-in, on this phone and on the website",
];

function confirmDelete(onConfirm: () => void) {
  const title = "Delete your account?";
  const message = "Everything is removed for good. This can't be undone.";
  if (Platform.OS === "web") {
    if (window.confirm(`${title} ${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: "Delete account", style: "destructive", onPress: onConfirm },
  ]);
}

export default function DeleteAccountScreen() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // Set when a Season Pass is still running: where to cancel it.
  const [planUrl, setPlanUrl] = useState<string | null>(null);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      await deleteAccount();
      await signOut();
      router.replace("/");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setProblem("Your Season Pass is still running. Cancel it first, then come back here to delete your account.");
        const status = await getCallStatus().catch(() => null);
        setPlanUrl(status?.manageUrl ?? null);
      } else if (error instanceof ApiError && error.status === 401) {
        setProblem("Sign in again, then delete your account.");
      } else {
        setProblem("Your account couldn't be deleted just now. Nothing was removed. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      grouped
      footer={
        <View className="gap-item">
          {planUrl ? (
            <GlassButton
              label="Cancel Season Pass"
              systemImage="arrow.up.right"
              fullWidth
              onPress={() => void WebBrowser.openBrowserAsync(planUrl)}
            />
          ) : null}
          <GlassButton
            label={busy ? "Deleting…" : "Delete my account"}
            loading={busy}
            systemImage="trash"
            prominent
            tint={phone.end}
            fullWidth
            onPress={() => confirmDelete(() => void run())}
          />
        </View>
      }
    >
      <View className="gap-group">
        <ScreenHeading title="Delete account" detail="This removes your Call Santa account for good." />
        <View className="gap-item">
          {removed.map((item) => (
            <Text key={item} className="text-foreground" style={{ fontFamily: fonts.regular, fontSize: 17, lineHeight: 24 }}>
              {`\u2022  ${item}`}
            </Text>
          ))}
        </View>
        {problem ? (
          <Text
            accessibilityLiveRegion="polite"
            className="text-destructive"
            style={{ fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 }}
          >
            {problem}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
