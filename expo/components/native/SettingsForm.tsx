import { Text, View } from "react-native";
import { GlassButton } from "@/components/ui/GlassButton";
import type { GlassButtonProps } from "@/components/ui/GlassButton";
export type SettingsGroup = { title: string; rows: (GlassButtonProps & { selected?: boolean; destructive?: boolean })[] };
export type SettingsFormProps = { email?: string; groups: SettingsGroup[]; problem?: string | null };
export function SettingsForm({ email, groups, problem }: SettingsFormProps) {
  return <View className="gap-group">{email ? <Text className="text-foreground">{email}</Text> : null}{groups.map(group => <View key={group.title} className="gap-item"><Text accessibilityRole="header" className="text-muted-foreground">{group.title}</Text>{group.rows.map(row => <GlassButton key={row.label} {...row} systemImage={row.selected ? "checkmark" : row.systemImage} fullWidth />)}</View>)}{problem ? <Text className="text-destructive" accessibilityLiveRegion="polite">{problem}</Text> : null}</View>;
}
