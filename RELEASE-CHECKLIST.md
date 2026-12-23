# Famivelle release candidate checklist

Candidate branch: famivelle-keyubu-qa-20261223. Do not confuse with historical main or a published release.

## Verified in this candidate
- All eight existing app languages (English, Turkish, Spanish, German, French, Italian, Brazilian Portuguese, Arabic) cover cloud account/family/medication/dose and deletion flows. Arabic follows existing RTL direction; locale weekday labels use Intl. UI uses the app's coral palette, light/dark variables, prominent heading, larger touch targets and keyboard-focus styling.
- Email verification, family create/invite/accept, member roster, opt-in per-recipient medication/dose permissions, own CRUD and recipient read-only data flow use the verified authenticated gateway contract. No fabricated readings or accepted local fake invitations.
- Account deletion: explicit user checkbox + confirmation; POST verified own-account RPC with confirm_delete=true only; native clears Keychain on verified true/already absent response. Cloud data remains transient in memory; successful deletion clears it. Separate local-only records remain intact; existing local erase option is separate.
- Server deployment owner verified synthetic-account deletion, transfer to surviving member, revocation of old invites, no other-user deletion, own data cascade, empty group removal and replay false. The exact tested SQL migration is checked in.
- Tests: 30/30 original plus mocked API/auth/i18n and native boundary tests; TypeScript lint and Vite production build pass. Windows cannot compile Swift. These are not physical iPhone UI tests.

## Before store submission
- [ ] Unsigned native Xcode simulator compilation on free authorized CI (no signing/upload).
- [ ] Verify reviewed HTTPS gateway origin in signed Info.plist, no credentials or service-role secret in app bundle. Checked-in origin intentionally empty; QA CI explicitly passes verified origin.
- [ ] Signed physical iPhone install/OTP with synthetic accounts; create/join/invite, separate member consent/revoke, read only authorized plans/doses, sign out, account deletion and organizer transfer; verify tokens gone and local-only health history preserved. Test no network / denied auth, dark/light, narrow screens and Arabic RTL.
- [ ] Confirm correct Apple Developer signing, distribution profile, bundle ID, HealthKit entitlements, privacy nutrition labels, purpose strings, health-data handling/retention and account-deletion disclosure.
- [ ] Review all localized metadata and screenshots; screenshots from real app UI only, no fake features or health records presented as true.
- [ ] Authorized build/upload only after native/device checks. No paid CI or app-store publication implied by this source change.
