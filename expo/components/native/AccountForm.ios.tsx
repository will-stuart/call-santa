import { Form, Section, Text, TextField, SecureField, Button } from "@expo/ui/swift-ui";
import { accessibilityLabel, autocorrectionDisabled, keyboardType, textContentType, textInputAutocapitalization } from "@expo/ui/swift-ui/modifiers";
import { NativeHost } from "@/components/native";
import type { AccountFormProps } from "./AccountForm";
export function AccountForm({ fields = [], notice, problem, links = [] }: AccountFormProps) {
  return <NativeHost style={{ flex: 1 }}><Form>
    {fields.length ? <Section>{fields.map(field => {
      const modifiers = [accessibilityLabel(field.label), autocorrectionDisabled(), textInputAutocapitalization("never"), textContentType(field.email ? "emailAddress" : field.newPassword ? "newPassword" : "password")];
      return field.password ? <SecureField key={field.label} placeholder={field.label} onTextChange={field.onChange} modifiers={modifiers} /> : <TextField key={field.label} placeholder={field.value || field.label} onTextChange={field.onChange} modifiers={[...modifiers, keyboardType(field.email ? "email-address" : "default")]} />;
    })}</Section> : null}
    {notice ? <Section><Text>{notice}</Text></Section> : null}
    {problem ? <Section><Text>{problem}</Text></Section> : null}
    {links.length ? <Section>{links.map(link => <Button key={link.label} label={link.label} systemImage={link.systemImage} onPress={link.onPress} />)}</Section> : null}
  </Form></NativeHost>;
}
