import { useEffect } from "react";
import { useNativeState, Form, Section, Text, TextField, SecureField, Button, HStack, Label, ProgressView } from "@expo/ui/swift-ui";
import { accessibilityLabel, disabled, autocorrectionDisabled, keyboardType, textContentType, textInputAutocapitalization } from "@expo/ui/swift-ui/modifiers";
import { NativeHost } from "@/components/native";
import { useAppleColors } from "@/lib/theme";
import type { AccountField, AccountFormProps } from "./AccountForm";
export function AccountForm({ fields = [], notice, problem, links = [] }: AccountFormProps) {
  const system = useAppleColors();
  return <NativeHost style={{ flex: 1 }} seedColor={system.link}><Form>
    {fields.length ? <Section>{fields.map(field => <NativeAccountField key={field.label} field={field} />)}</Section> : null}
    {notice ? <Section><Text>{notice}</Text></Section> : null}
    {problem ? <Section><Text>{problem}</Text></Section> : null}
    {links.length ? <Section>{links.map(link => <Button key={link.label} onPress={link.onPress} modifiers={[disabled(Boolean(link.loading || link.disabled))]}><HStack spacing={8}>{link.loading ? <ProgressView /> : null}<Label title={link.label} systemImage={link.systemImage} /></HStack></Button>)}</Section> : null}
  </Form></NativeHost>;
}

function NativeAccountField({ field }: { field: AccountField }) {
  const text = useNativeState(field.value);
  useEffect(() => { text.set(field.value); }, [field.value, text]);
  const modifiers = [accessibilityLabel(field.label), autocorrectionDisabled(), textInputAutocapitalization("never"), textContentType(field.email ? "emailAddress" : field.newPassword ? "newPassword" : "password")];
  return field.password ? <SecureField text={text} placeholder={field.label} onTextChange={field.onChange} modifiers={modifiers} /> : <TextField text={text} placeholder={field.label} onTextChange={field.onChange} modifiers={[...modifiers, keyboardType(field.email ? "email-address" : "default")]} />;
}
