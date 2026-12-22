import { Image } from "expo-image";
import { Redirect, useFocusEffect, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, Keyboard, KeyboardAvoidingView, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Delivered, MessageBubble, TypingBubble } from "@/components/chat/Bubbles";
import { Composer } from "@/components/chat/Composer";
import { Screen } from "@/components/layout";
import type { HeaderAction } from "@/components/native/types";
import { GlassButton } from "@/components/ui/GlassButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { type ChatMessage, MAX_MESSAGE_LENGTH } from "@/lib/santa-chat";
import { useSession } from "@/lib/supabase-auth";
import { useTabBarSpace } from "@/lib/tab-bar";
import { hairline, space, useThemeColors } from "@/lib/theme";
import { useSantaChat } from "@/lib/useSantaChat";

const icon = require("../../../assets/icon.png");

type Row =
  | { key: string; kind: "message"; message: ChatMessage }
  | { key: "delivered"; kind: "delivered" }
  | { key: "typing"; kind: "typing" };

/** True while the keyboard is up, when it covers the tab bar and the home indicator. */
function useKeyboardUp(): boolean {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === "ios";
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", () => setUp(true));
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => setUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return up;
}

export default function ChatScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabBar = useTabBarSpace();
  const keyboardUp = useKeyboardUp();
  const { session, loading: sessionLoading } = useSession();
  const chat = useSantaChat(session?.user.id ?? null, sessionLoading);
  const [draft, setDraft] = useState("");
  const list = useRef<FlatList<Row>>(null);

  // The allowance may have changed on the website or another phone since this screen was last open.
  const { refresh } = chat;
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      void refresh();
    }, [refresh]),
  );

  const ready = chat.account.state === "ready" ? chat.account.status : null;
  const loading = sessionLoading || chat.account.state === "loading" || !chat.loaded;
  const left = ready && !ready.unlimited ? Math.max(0, ready.messagesLimit - ready.messagesUsed) : null;
  const canWrite = Boolean(ready?.canSend);

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = chat.messages.map((message) => ({ key: message.id, kind: "message", message }));
    const last = chat.messages[chat.messages.length - 1];
    if (last?.from === "me" && last.status === "sent") out.push({ key: "delivered", kind: "delivered" });
    if (chat.typing) out.push({ key: "typing", kind: "typing" });
    return out;
  }, [chat.messages, chat.typing]);

  const send = () => {
    const text = draft.trim();
    if (!text || chat.waiting || !canWrite) return;
    setDraft("");
    void chat.send(text);
  };

  const clear = () => {
    // Quick view has no system alert; the phones confirm, because a cleared chat cannot be brought back.
    if (Platform.OS === "web") {
      chat.clear();
      return;
    }
    Alert.alert("Clear this chat?", "Your messages with Santa will be removed from this phone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear chat", style: "destructive", onPress: chat.clear },
    ]);
  };

  const actions: HeaderAction[] = chat.messages.length
    ? [{ icon: "ellipsis.circle", label: "More", menu: [{ label: "Clear chat", icon: "trash", destructive: true, onPress: clear }] }]
    : [];

  const note = (text: string) => (
    <Text className="text-center text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
      {text}
    </Text>
  );

  const bottom = loading ? null : chat.account.state === "signedOut" ? (
    <GlassButton label="Sign in" systemImage="person.crop.circle" prominent fullWidth onPress={() => router.push("/sign-in")} />
  ) : chat.account.state === "failed" ? (
    <GlassButton label="Try again" systemImage="arrow.clockwise" fullWidth onPress={() => void chat.refresh()} />
  ) : chat.account.state === "offline" ? (
    note("Santa's messages aren't connected in this preview.")
  ) : ready && !ready.canSend ? (
    <View className="gap-item">
      {note(`All ${ready.messagesLimit} free messages used. Season Pass has unlimited messages.`)}
      <GlassButton
        label="Get a Season Pass"
        systemImage="arrow.up.right"
        fullWidth
        onPress={() => void WebBrowser.openBrowserAsync(ready.manageUrl)}
      />
    </View>
  ) : (
    <View className="gap-stack">
      {left !== null && left <= 3 ? note(`${left} ${left === 1 ? "message" : "messages"} left`) : null}
      <Composer
        value={draft}
        onChangeText={setDraft}
        onSend={send}
        canSend={draft.trim().length > 0 && !chat.waiting}
        placeholder="Message Santa"
        maxLength={MAX_MESSAGE_LENGTH}
      />
    </View>
  );

  const empty = (
    <View className="flex-1 items-center justify-center gap-item" style={{ paddingVertical: space.pause }}>
      <Image
        source={icon}
        accessibilityIgnoresInvertColors
        style={{ width: 72, height: 72, borderRadius: 36, borderWidth: hairline, borderColor: colors.border }}
      />
      {loading ? (
        <Skeleton accessibilityLabel="Opening your chat with Santa" style={{ width: 220, height: 34 }} />
      ) : (
        <>
          <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: "600", textAlign: "center", color: colors.foreground }}>
            Send Santa a message
          </Text>
          {note(
            chat.account.state === "signedOut"
              ? "Sign in on this phone to text Santa."
              : chat.account.state === "failed"
                ? "The North Pole didn't answer."
                : "He writes back in a little while.",
          )}
        </>
      )}
    </View>
  );

  // Signed out there is no tab bar, so the app is the welcome screen alone.
  if (!sessionLoading && !session) return <Redirect href="/" />;

  return (
    <Screen
      scroll={false}
      actions={actions}
      leadingActions={[{ icon: "gearshape", label: "Settings", onPress: () => router.push("/settings") }]}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <FlatList
          ref={list}
          data={rows}
          keyExtractor={(row) => row.key}
          renderItem={({ item }) =>
            item.kind === "typing" ? (
              <TypingBubble />
            ) : item.kind === "delivered" ? (
              <Delivered />
            ) : (
              <MessageBubble
                message={item.message}
                onRetry={chat.waiting || !canWrite ? undefined : () => chat.retry(item.message.id)}
              />
            )
          }
          ListEmptyComponent={empty}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={{ flexGrow: 1, paddingTop: space.stack, paddingBottom: space.inset }}
        />
        <View style={{ paddingTop: space.stack, paddingBottom: keyboardUp ? space.stack : insets.bottom + tabBar + space.item }}>
          {bottom}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
