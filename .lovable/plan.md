# Complete mobile accounts and responsive call feedback

## Goal
Let people manage their Call Santa account entirely from the mobile app, see clear Apple-native feedback while actions run, and feel the call wave respond immediately to both voices.

Use the same account and existing preferences as the website. Do not add display names, avatars, or new profile fields. Keep family context editing and billing on the website.

## 1. Complete the account flow
- Keep the existing email/password sign-in and add **Create account** and **Forgot password?** inside the app.
- Signup collects email, password, and password confirmation, with links to the existing Terms and Privacy Policy.
- Show a **Check your email** screen after signup when confirmation is required. Include resend confirmation and a return to sign-in. Do not treat signup alone as a signed-in session.
- Add forgotten-password email requests, followed by a reset-password screen that accepts a verified recovery session and lets the user set and confirm a new password.
- Handle email links when the app is already open or starts from closed. Give expired or invalid links an explanation and a way to request another.
- Add a native person/avatar toolbar button at the top left of the idle calling screen, opening a native Settings sheet. Keep account controls out of the live call layout.
- Settings shows the current account email, an **Edit account** action, and native grouped rows for Appearance, Privacy, Terms, Sign out, and Delete account. Use SwiftUI Form, Section, navigation rows, and DisclosureGroup only where content genuinely expands; do not hand-draw settings cards or chevrons.
- Edit account contains email and password management. Whether it also contains editable names/photos is pending the avatar question; do not add profile fields or photo storage until that choice is confirmed.
- Present settings and account editing with system sheet/navigation behavior and native close/back/save toolbar actions, reusing the shared layout foundation. The uploaded examples are design references, not app assets; do not copy unrelated organization, event, notification, device, or public-profile features.
- Email changes show a pending confirmation state until the service verifies the change. Signed-in password changes require the current password; recovery resets do not.
- Retain the existing deletion flow and confirmation. Include it in regression checks without changing subscription or deletion rules in this task.

## 2. System-default appearance
- The app currently pins dark appearance and uses the same dark palette for both light and dark. Change the native shell to automatic and provide a genuine light palette alongside the existing dark palette.
- Add a native Appearance screen with **Automatic**, **Light**, and **Dark** choices and a system checkmark on the selection. Default to Automatic and follow system changes while it is selected.
- Persist an explicit appearance preference through the existing account data with owner-only access, rather than relying on browser/device storage. Inspect the existing preferences structure first; if it has no suitable field, add only the minimal appearance preference needed.
- Apply the choice consistently to native sheets, glass controls, text fields, headers, status bar, logos, and the call wave. Make the light-mode glow visible without overpowering text.
- Respect Dynamic Type, contrast and accessibility appearance settings.

## 3. Give account buttons real processing states
- Extend the shared Apple-native glass button with loading and disabled states, using SwiftUI's native progress indicator inside the button.
- Show the spinner immediately with a short action label, such as **Signing in…**, **Creating account…**, or **Sending email…**.
- Keep button dimensions stable. Block duplicate submissions while waiting, preserve entered information on failure, and show a useful retryable error.
- Apply the same shared behavior to sign-in, signup, resend confirmation, recovery, email/password changes, sign-out, and account deletion.
- Make busy states understandable to VoiceOver. Quick view gets equivalent visible feedback, but remains a browser stand-in for the native controls.

## 4. Make the call wave more responsive and less repetitive
### First verify the microphone signal
The current voice wrapper reads input and output volume from ElevenLabs. The current wave starts a new 110 ms smoothing animation on every frame and uses time-driven sine waves for its shape. These are confirmed code paths, not proof of the exact device-level cause.

- Measure the actual input/output level behavior during a native call before changing gain. Check quiet speech, normal speech, silence, mute, and Santa speaking.
- Confirm microphone readings arrive reliably and are not stale or unexpectedly zero. If they fail, repair that measurement path before tuning the visual effect.
- Keep diagnostic values transient and limited to audio levels; do not record voice or transcripts.

### Change the response
- Replace repeatedly restarted smoothing with a frame-rate-independent envelope: fast rise on speech, slightly slower settling between syllables.
- Map quiet voices into a clearly visible range while preserving differences between quiet, normal, and loud speech. Avoid amplifying background hiss or flattening every utterance at maximum height.
- Use real speech dynamics to drive wave height, brightness, and left-to-right variation. Explore the installed SDK's frequency-band readings for richer shapes if supported by the existing native package pair; do not fabricate audio data.
- Keep gentle ambient movement subordinate to actual speech, and make silence noticeably calmer. Caller and Santa keep distinct gold/red responses.
- Clear stale levels when muted or disconnected. Keep the glow limited to ringing and live calls, never welcome/account screens.
- Respect Reduce Motion and keep the call controls readable and tappable.

## Technical details
- Reuse the shared `Screen` layout, native stack navigation, and platform-specific glass controls under `expo/`.
- Put account flow logic in app-owned helpers rather than modifying generated authentication/client files by hand.
- Before implementation, verify Lovable Cloud email authentication, confirmation settings, existing profile creation behavior, and redirect configuration. Enable email authentication idempotently; retain the current confirmation policy rather than silently turning it off.
- Use the existing app scheme for approved mobile confirmation/recovery callbacks, with strict callback validation and the authentication SDK's supported session exchange. Keep recovery screens public and separate recovery state from ordinary signed-in account changes.
- If an HTTPS recovery fallback is needed, add a public website `/reset-password` page that actually updates the password; never land a recovery link on the homepage without a reset form.
- Reuse existing account/profile access rules. No identity/profile-field changes are planned unless the avatar answer changes that scope. An appearance preference may need a minimal field if no existing preference structure can hold it; verify signup provisions existing account data correctly.
- Preserve the exact compatible LiveKit/WebRTC versions and microphone permission text. No voice-agent prompt, call limits, billing, or retention changes.

## Verification
- Add small tests for account-state transitions and recovery-session gating, duplicate-submit protection, and audio envelope rules: finite bounded output, quiet speech visibility, fast attack, release to silence, and clearing on mute/end.
- Check signup, pending confirmation, resend, invalid credentials, forgotten password, expired recovery links, password mismatch, current-password rejection, email-change confirmation, sign-out, and deletion navigation.
- Exercise email confirmation and recovery end-to-end with a dedicated test account and mailbox where available. Report any mailbox-dependent checks that cannot be completed.
- Check Quick view for layout, keyboard handling, settings-sheet navigation, visible waiting/error states, and all three appearance choices. Verify the preference survives reloading and Automatic reacts to system appearance changes.
- Check native controls on the iPhone simulator, then verify the microphone-driven effect in an actual native call. Synthetic audio checks alone cannot prove responsiveness on an iPhone.
- Run the relevant checks and tests before reporting completion. If a real call is blocked, report the reached verification stage rather than claiming it works.

## Release
The mobile changes need a new TestFlight upload to reach the installed app. The automatic native-shell appearance change requires rebuilding the app and closing/reopening it; a JavaScript refresh alone is not sufficient. Publish the website only if a callback/fallback page or shared server behavior changes. Test email links and a real call in the new TestFlight version before App Store submission.
