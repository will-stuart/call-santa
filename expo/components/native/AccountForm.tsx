import { Text, View } from "react-native";
import { Input } from "@/components/ui/Input";
import { GlassButton } from "@/components/ui/GlassButton";
import type { GlassButtonProps } from "@/components/ui/GlassButton";
export type AccountField = { label: string; value: string; onChange: (value: string) => void; password?: boolean; newPassword?: boolean; email?: boolean };
export type AccountFormProps = { fields?: AccountField[]; notice?: string | null; problem?: string | null; links?: GlassButtonProps[] };
export function AccountForm({ fields = [], notice, problem, links = [] }: AccountFormProps) {
  return <View className="gap-group">{fields.map(field => <Input key={field.label} accessibilityLabel={field.label} placeholder={field.label} value={field.value} onChangeText={field.onChange} secureTextEntry={field.password} autoCapitalize="none" autoCorrect={false} keyboardType={field.email ? "email-address" : "default"} autoComplete={field.email ? "email" : field.newPassword ? "new-password" : "current-password"} textContentType={field.email ? "emailAddress" : field.newPassword ? "newPassword" : "password"} />)}{notice ? <Text accessibilityLiveRegion="polite" className="text-foreground">{notice}</Text> : null}{problem ? <Text accessibilityLiveRegion="polite" className="text-destructive">{problem}</Text> : null}{links.map(link => <GlassButton key={link.label} {...link} />)}</View>;
}
