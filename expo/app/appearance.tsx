import { Platform } from "react-native";
import { Screen } from "@/components/layout";
import { SettingsForm } from "@/components/native/SettingsForm";
import { useAppearance, type AppearancePreference } from "@/lib/appearance";
export default function AppearanceScreen() {
  const { preference, busy, problem, choose } = useAppearance();
  const values: AppearancePreference[] = ["automatic", "light", "dark"];
  return <Screen title="Appearance" scroll={Platform.OS !== "ios"}><SettingsForm groups={[{ title: "Appearance", rows: values.map(value => ({ label: value === "automatic" ? "Automatic" : value === "light" ? "Light" : "Dark", systemImage: value === "automatic" ? "circle.lefthalf.filled" : value === "light" ? "sun.max" : "moon", selected: preference === value, disabled: busy, loading: busy && preference === value, onPress: () => void choose(value) })) }]} problem={problem} /></Screen>;
}
