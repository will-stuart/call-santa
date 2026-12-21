import { Platform } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/layout";
import { SettingsForm } from "@/components/native/SettingsForm";
import { useSession } from "@/lib/supabase-auth";
export default function EditAccountScreen() {
  const router = useRouter(); const { session } = useSession();
  return <Screen title="Edit account" scroll={Platform.OS !== "ios"}><SettingsForm email={session?.user.email} groups={[{ title: "Sign-in details", rows: [{ label: "Change email", systemImage: "envelope", onPress: () => router.push("/change-email") }, { label: "Change password", systemImage: "lock", onPress: () => router.push("/change-password") }] }]} /></Screen>;
}
