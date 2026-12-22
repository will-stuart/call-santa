import type { AndroidSymbol, SFSymbol } from "expo-symbols";

interface AppTab {
  /** Route name under `app/(tabs)`. */
  name: string;
  title: string;
  /** iPhone icons (SF Symbols): outline at rest, filled when selected. */
  sf: { default: SFSymbol; selected: SFSymbol };
  /** Android and Quick view icon (Material Symbol name). */
  md: AndroidSymbol;
}

/** The app's two ways to reach Santa. Both tab layouts map over this list, so Quick view never drifts from the phones. */
export const tabs: AppTab[] = [
  { name: "(voice)", title: "Call", sf: { default: "phone", selected: "phone.fill" }, md: "call" },
  { name: "chat", title: "Message", sf: { default: "message", selected: "message.fill" }, md: "chat_bubble" },
];
