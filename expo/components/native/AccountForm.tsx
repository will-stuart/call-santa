import { TextInput, View } from "react-native";
import type { GlassButtonProps } from "@/components/ui/GlassButton";
import { useThemeColors } from "@/lib/theme";
import { Group, GroupNote, GroupRow } from "./Grouped";
export type AccountField = { label: string; value: string; onChange: (value: string) => void; password?: boolean; newPassword?: boolean; email?: boolean };
export type AccountFormProps = { fields?: AccountField[]; notice?: string | null; problem?: string | null; links?: GlassButtonProps[] };
export function AccountForm({ fields = [], notice, problem, links = [] }: AccountFormProps) {
  const colors = useThemeColors();
  return <View style={{ gap: 28 }}>
    {fields.length ? <Group>{fields.map(field => <TextInput key={field.label} accessibilityLabel={field.label} placeholder={field.label} placeholderTextColor={colors.mutedForeground} value={field.value} onChangeText={field.onChange} secureTextEntry={field.password} autoCapitalize="none" autoCorrect={false} keyboardType={field.email ? "email-address" : "default"} autoComplete={field.email ? "email" : field.newPassword ? "new-password" : "current-password"} textContentType={field.email ? "emailAddress" : field.newPassword ? "newPassword" : "password"} style={{ minHeight: 52, paddingHorizontal: 16, fontSize: 17, color: colors.foreground }} />)}</Group> : null}
    {notice ? <GroupNote>{notice}</GroupNote> : null}
    {problem ? <GroupNote problem>{problem}</GroupNote> : null}
    {links.length ? <Group>{links.map(link => <GroupRow key={link.label} label={link.label} systemImage={link.systemImage} onPress={link.onPress} loading={link.loading} disabled={link.disabled} link />)}</Group> : null}
  </View>;
}
