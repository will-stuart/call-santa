import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, View, type TextInputInstance } from "react-native";

import { Screen, ScreenHeading } from "@/components/layout";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { siteUrl } from "@/lib/site";
import { signIn } from "@/lib/supabase-auth";
import { fonts } from "@/lib/theme";

export default function SignInScreen() {
  const router = useRouter();
  const passwordRef = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return;
    const address = email.trim();
    if (!address || !password) {
      setProblem("Enter your email and password.");
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await signIn(address, password);
      if (router.canGoBack()) router.back();
      else router.replace("/");
    } catch (error) {
      const status = (error as { status?: number } | null)?.status;
      setProblem(
        status === 400
          ? "That email and password don't match. Check them and try again."
          : "Couldn't sign in just now. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Screen
        footer={
          <GlassButton
            label={busy ? "Signing in…" : "Sign in"}
            systemImage="arrow.right"
            prominent
            fullWidth
            onPress={() => void submit()}
          />
        }
      >
        <View className="gap-group">
          <ScreenHeading title="Sign in" detail="Use the email and password from your Call Santa account." />
          <View className="gap-item">
            <Input
              accessibilityLabel="Email"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              style={{ fontFamily: fonts.regular, fontSize: 17 }}
            />
            <Input
              ref={passwordRef}
              accessibilityLabel="Password"
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={() => void submit()}
              style={{ fontFamily: fonts.regular, fontSize: 17 }}
            />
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
          <Pressable
            accessibilityRole="link"
            className="min-h-[44px] justify-center active:opacity-70"
            onPress={() => void WebBrowser.openBrowserAsync(`${siteUrl}/auth?mode=signup`)}
          >
            <Text className="text-muted-foreground" style={{ fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 }}>
              No account yet? <Text className="text-foreground">Create one on the website</Text>
            </Text>
          </Pressable>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
