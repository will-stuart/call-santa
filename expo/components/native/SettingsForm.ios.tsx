import { Button, Form, HStack, Image, Label, ProgressView, Section, Spacer, Text } from "@expo/ui/swift-ui";
import { accessibilityLabel, disabled, foregroundStyle } from "@expo/ui/swift-ui/modifiers";
import { NativeHost } from "@/components/native";
import { useThemeColors } from "@/lib/theme";
import type { SettingsFormProps } from "./SettingsForm";
export function SettingsForm({ email, groups, problem }: SettingsFormProps) {
  const colors = useThemeColors();
  return <NativeHost style={{ flex: 1 }}><Form>{email ? <Section title="Account"><Text>{email}</Text></Section> : null}{groups.map(group => <Section key={group.title} title={group.title}>{group.rows.map(row => <Button key={row.label} onPress={row.onPress} role={row.destructive ? "destructive" : "default"} modifiers={[disabled(Boolean(row.loading || row.disabled)), accessibilityLabel(row.label), foregroundStyle(row.destructive ? colors.destructive : colors.foreground)]}><HStack spacing={12}><Label title={row.label} systemImage={row.systemImage} /><Spacer />{row.loading ? <ProgressView /> : row.selected ? <Image systemName="checkmark" /> : null}</HStack></Button>)}</Section>)}{problem ? <Section><Text>{problem}</Text></Section> : null}</Form></NativeHost>;
}
