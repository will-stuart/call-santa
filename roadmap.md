# Roadmap — Santa 2026 upgrade
- [x] Allow positively framed gift-based behaviour motivation in app and agent; six live text checks passed (voice remains unverified)
- [x] Positive parent-supported behaviour reminders: app and ElevenLabs instructions updated; existing safeguards preserved
- [x] Five synthetic live text checks passed: parent reminders, nice-list encouragement, gift-threat redirection and no gift promises (sandbox WebRTC unavailable)
- [x] Mute + hold-to-talk buttons
- [x] Faster connect, cleaner mic, latest voice library
- [x] Santa prompt: interruption rules + v4 expressive tags
- [x] Busy-line cap to avoid burst pricing; calls end when minutes run out
- [x] Opt-in "Santa Remembers" notes
- [x] Agent: v4 Turbo expressive, Patient turn-taking, skip-turn, guardrails, no recording
- [ ] Supervised test call with the kids (waits on owner)

# Storybook Christmas redesign
- [x] Design tokens: warm storybook palette, textures, fonts
- [x] Proper Santa logo (one-line hat lettering, user-approved) → header, auth, dashboard, favicon
- [x] Light/dark logo variants via BrandLogo component (auto-swaps with theme)
- [x] Remove duplicate "Call Santa" text next to header logo
- [x] Landing page rewrite (hero, features, pricing, footer)
- [x] Header, Auth, dashboard call screen, Season Pass modal polish
- [x] Visual check in browser (landing + auth verified)

# iPhone calling app (expo/)
- [x] Phone backend operations: call status and limits, start call (pass + Santa's instructions), log and finish call; tested with a real account
- [x] Call screen: tap to call, ringtone, mute, hang up, time-limit cutoff (seen in Quick view; no real call placed yet)
- [x] Native Apple parts: glass buttons, native header toolbar and menu (user request; seen in Quick view only, not on an iPhone)
- [x] One shared screen layout (native header, title, toolbar actions, background, pinned footer) in expo/components/layout, reused by every screen (user request)
- [x] Voice-reactive glow at the bottom of the call screen: gold follows the caller, red follows Santa (user request; live reaction not yet seen on a call)
- [x] Dark Storybook Christmas theme, Fredoka type, app icon from the Call Santa mark
- [x] Phone sign-in screen and sign-out with the website's email and password accounts (button, form and wrong-password message seen in Quick view; a successful sign-in not yet exercised)
- [x] Phone-call controls: round green call button, red hang-up, mute, and a hold-to-talk button, as Apple's own round glass buttons (user request; seen in Quick view, not on an iPhone or a live call)
- [x] Top bar blends into the screen so only the glass back and menu buttons float on it; Quick view stand-ins drawn as glass circles
- [x] Project rule saved: the phone app uses only Apple's native controls (user request)
- [x] Call glow redrawn as rippling light that varies left to right and shows only during a call (user request; seen in Quick view with pretend voices, not on a live call)
- [x] Smoother loading across the phone app: loading placeholder, buttons and text fade in, steady layout, "Call ended" pause after a call (user request)
- [x] Delete account inside the phone app (menu > Delete account), for App Store review; also removes Santa's memory notes, which account deletion used to leave behind (screen and sign-in refusal checked; no real account deleted)
- [ ] See the new call buttons on an iPhone (the simulated iPhone had no installable build after this change)
- [ ] Opt-in "Santa Remembers" notes from phone calls
- [ ] Sharper 1024px app icon (current one is enlarged from the 512px web icon)
- [ ] Real voice call on an iPhone (waits on owner; needs the iPhone app rebuilt with the call engine)
- [ ] Installed app shows "NaN calls" and no buttons: the published website predates the phone's operations. Waits on owner publishing the website; app now shows a Try again state instead (fix needs a new app build)
- [x] App Store screenshot of the call screen: expo/assets/app-store/screenshot-1.png, captured in Quick view with a made-up family because the simulated iPhone could not open the sample link (user request)
