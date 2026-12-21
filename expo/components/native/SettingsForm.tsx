import { View } from "react-native";
import type { GlassButtonProps } from "@/components/ui/GlassButton";
import { Group, GroupNote, GroupRow } from "./Grouped";
export type SettingsGroup = { title: string; rows: (GlassButtonProps & { selected?: boolean; destructive?: boolean; navigates?: boolean })[] };
export type SettingsFormProps = { email?: string; groups: SettingsGroup[]; problem?: string | null };
export function SettingsForm({ email, groups, problem }: SettingsFormProps) {
  return <View style={{ gap: 28 }}>
    {email ? <Group title="Account"><GroupRow label={email} /></Group> : null}
    {groups.map(group => <Group key={group.title} title={group.title}>{group.rows.map(row => <GroupRow key={row.label} label={row.label} systemImage={row.systemImage} onPress={row.onPress} destructive={row.destructive} selected={row.selected} navigates={row.navigates} loading={row.loading} disabled={row.disabled} />)}</Group>)}
    {problem ? <GroupNote problem>{problem}</GroupNote> : null}
  </View>;
}
