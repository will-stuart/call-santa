import { createContext, useContext, useSyncExternalStore } from "react";

// Whether the Voice and Chat tab bar is tucked away, as it is during a call.
let hidden = false;
const listeners = new Set<() => void>();

export function setTabBarHidden(next: boolean) {
  if (hidden === next) return;
  hidden = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTabBarHidden(): boolean {
  return useSyncExternalStore(subscribe, () => hidden, () => hidden);
}

/**
 * Room a screen keeps at its bottom edge for a tab bar that floats over it. The phones report the system tab bar
 * through the safe area, so this is only set by Quick view's stand-in bar.
 */
export const TabBarSpace = createContext(0);

export function useTabBarSpace(): number {
  return useContext(TabBarSpace);
}
