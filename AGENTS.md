
## Voice calls
- `@elevenlabs/react` v1+: `useConversation` must be inside `ConversationProvider` (wrapped in `src/pages/Index.tsx`). Why: v1 hooks throw outside the provider.
- Agent TTS model and turn-taking are set in the ElevenLabs agent, not via client overrides. Why: unpermitted overrides make sessions fail to connect.
- Concurrent calls are capped in `elevenlabs-conversation-token` via `MAX_CONCURRENT_CALLS` (default 10). Why: exceeding ElevenLabs concurrency bills burst minutes at 2x, breaking the margin target.
- Call transcripts live only in memory; only an opt-in short summary is stored in `santa_memories`. Why: privacy promise.
- Assemble call prompts with `buildSantaPrompt` in `src/lib/santaPrompt.ts`, placing safety instructions after family context; provider-backed behavioral tests must use this same builder. Why: call behavior and evaluations must share the instructions actually sent to Santa.
- Behavioral tests may use a public-agent text-only WebSocket fallback when sandbox WebRTC fails; report voice as unverified. Why: this checks provider replies and guardrails without claiming microphone or turn-taking coverage.
- Santa's ElevenLabs agent keeps voice recording off, 1-day retention, child-safety guardrails and the skip_turn tool on. Why: privacy promise on the Privacy page and patient listening for young kids depend on them.

## Billing
- Unlimited (no call/minute limit) accounts come from the `PREMIUM_OVERRIDE_EMAILS` secret via `check-subscription` returning `unlimited: true`. Why: keeps personal emails out of public source.

## Stack
- The web app runs on TanStack Start: pages are file routes in `src/routes/` that render the page components in `src/pages/`, and shared providers live in `src/routes/__root.tsx`. Why: migrated from Vite + React Router so a mobile app can share the project.
- Navigation imports come from `@/lib/router-compat`, not `react-router-dom` or bare `@tanstack/react-router` hooks. Why: the shim keeps `navigate("/path")` call sites working; the native API silently ignores string arguments.
- Server logic that only needs the caller's own access runs as server functions in `src/lib/*.functions.ts` (auth via `attachSupabaseAuth` in `src/start.ts`); anything needing the service-role key stays in `supabase/functions/`. Why: the service-role key is not available to the site's own runtime.
- Styling is Tailwind v4 with tokens in `src/styles.css` (oklch values, `color-mix` for alpha); there is no `tailwind.config.ts`. Why: v4 is configured in CSS.
- No service worker is registered; `public/sw.js` is a kill-switch for old installs and must stay at that path. Why: returning visitors' browsers only replace the old offline cache by re-fetching the same URL.

## Phone app
- The iPhone app lives in `expo/` (Expo Router) with calling and native account/appearance settings; family context editing and billing stay on the website. Why: the owner wants complete mobile account management without duplicating family administration.
- The phone reads and writes only through operations in `src/routes/api/public/` (generated client `expo/lib/api.gen.ts`); call limits for it live in `src/lib/santa-call.server.ts` and reuse `buildSantaPrompt`. Why: installed builds depend on that contract, and the server must enforce limits the phone cannot be trusted with.
- Every phone screen is built in `Screen` from `expo/components/layout` (native header, toolbar actions, background, footer); do not hand-build headers per screen. Why: owner asked for one reusable foundation.
- The voice engine and ringtone load behind native-module checks in `expo/lib/voice.tsx` and `expo/lib/ringtone.ts`. Why: a missing native module crashes the app at launch.
- Phone UI is built only from Apple's native controls: SwiftUI through `@expo/ui/swift-ui` in `.ios.tsx` files, the native stack header with `Stack.Toolbar`, and system glass; a plain `.tsx` sibling is only Quick view's stand-in. No hand-drawn buttons, bars or menus; the one exception is hold-to-talk on `GlassView`, because SwiftUI's `Button` reports taps only. Why: owner's rule that the app looks and behaves like a stock iOS app.
- The microphone permission text in `expo/app.json` is set on both the `expo-audio` and WebRTC plugins; never set `expo-audio`'s `microphonePermission` to `false`. Why: `false` strips the text from the iOS build, and iOS then kills the app the moment a call opens the microphone.
- `@livekit/react-native` and `@livekit/react-native-webrtc` in `expo/package.json` are pinned to exact versions that import the same Apple WebRTC framework name; upgrade them only together. Why: a mismatch fails the iOS build with "could not build module 'livekit_react_native'".

- Mobile account flows live in app-owned helpers and shared native forms; confirmation/recovery links are captured at the root before navigation. Why: generated authentication bindings must remain replaceable and warm email links must retain their payload.
