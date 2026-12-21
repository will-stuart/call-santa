# Upgrade Call Santa to TanStack Start, then add the calling app

## Goal
Move the website onto TanStack Start so a lightweight native iPhone calling app can be added in this same project. The website keeps everything it does today: landing page, sign-in, calling, family context, Season Pass and settings.

## Part 1: Upgrade the website (this turn, once approved)
1. Confirm the upgrade on its approval card, then check the current site builds cleanly. If it does not, stop before changing anything.
2. Swap the site's foundation to TanStack Start, keeping every page at the same address: `/`, `/auth`, `/privacy`, `/terms`, `/install`, `/settings`, `/dashboard`, plus the `/welcome` and `/children` redirects and the not-found page.
3. Keep the sign-in gate on `/settings` and `/dashboard` exactly as it is, and mechanically verify no protected page became public.
4. Carry over the Storybook Christmas look: the custom colours (green, gold, Santa red, white, snow), the Fredoka font, and the snowfall, float, ring and twinkle animations.
5. Carry over the page title, description, social sharing tags, favicon and iPhone home-screen icon.
6. Review the 7 backend functions (subscription check, checkout, billing portal, account deletion, Santa call pass, data export, call summary). Anything an outside service depends on stays where it is; the rest may move into the site. Deployed functions stay live as a fallback until the upgraded site is published and checked.
7. Rebuild, fix any type errors the stricter setup surfaces, and check the pages load and sign-in still works in the preview.

## What changes for visitors
- "Add to Home Screen" keeps working with the same icon.
- Offline loading is dropped: the app becomes online-only (calls already need a connection). Returning visitors update automatically on their next online visit.
- Nothing else should look or behave differently.

## Not touched
- Santa's ElevenLabs agent, prompts and safety rules.
- Prices, limits and Stripe setup.
- The database and its data.

## Part 2: Native calling app (your next message after the upgrade)
- An iPhone app built with Expo, in this project, just for calling Santa: sign in, tap to call, ringtone, mute and hang up.
- Uses the same accounts, family context, limits and Season Pass as the website.
- Editing context, billing and settings stay on the website.
- How closely it can match Apple's Liquid Glass controls is not yet checked; that is the first thing to look into in Part 2.

## Known caveats
- Voice calls cannot be fully tested in the sandbox; after the upgrade, please place one real call.
- ElevenLabs was refusing calls last week because of an overdue payment. If that is still unresolved, calls will fail after the upgrade for the same reason, not because of it.
- If anything looks wrong afterwards, the upgrade can be undone by reverting that message in chat history.

## Technical details
- Scan results: 9 flat routes + catch-all in `src/App.tsx`; providers `QueryClientProvider > AuthProvider > TooltipProvider`; one auth wrapper (`ProtectedRoute`); `useSearchParams` only in `src/pages/Auth.tsx` (kept working via the compat shim); stock `QueryClient` and `main.tsx`; no module-scope browser globals found.
- `vite-plugin-pwa` is removed and replaced by a kill-switch service worker at `public/sw.js`; the manifest and icons stay.
- `ConversationProvider` stays wrapped around the dashboard page; `@elevenlabs/react` is checked for server-render safety during the build gates.
- TypeScript goes strict (roughly 34+ untyped declarations to fix); Tailwind moves to v4 with a sweep for renamed utilities.
- Follows the `migrate-to-tanstack` skill end to end, including `.lovable/project.json` for the publish pipeline.
