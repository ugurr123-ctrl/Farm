# Famivelle: iOS build preparation

- App and home-screen name: `Famivelle`.
- Bundle ID: `com.ugurbilgin.famivelle`.
- Marketing version: `1.0`, with each signed build numbered by Codemagic’s `PROJECT_BUILD_NUMBER`.
- Capacitor 8.6.3, Swift Package Manager, iOS 15+ target, and a shared `App` scheme.
- The app’s language picker provides English, Turkish, Spanish, German, French, Italian, Portuguese, and Arabic. The App Store listing can be localized separately.

## Simulator

Use Node 24 and run:

```sh
npm ci
npm run lint
npm run ios:sync
```

On a Mac with Xcode and an iOS simulator runtime:

```sh
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath build/ios-simulator \
  CODE_SIGNING_ALLOWED=NO build
```

The `ios-simulator` Codemagic workflow runs those checks and creates an unsigned
simulator ZIP. That artifact cannot be installed on a physical iPhone.

## Internal TestFlight

Register the bundle ID and create the matching Famivelle app record first.
Use the same Apple team for all identities. In Codemagic, check these references:

| Setting | Reference |
| --- | --- |
| App Store Connect integration | `party-box` |
| Famivelle App Store provisioning profile | `famivelle-appstore` |
| Existing same-team Apple Distribution certificate | `party-box-distribution` |

After verification, manually run `ios-testflight` on the preparation branch.
No workflow has automatic triggers. The signed workflow uploads an
**Internal Testing Only** build to App Store Connect: it does not add external
testers or submit the app for beta review or App Store review. Apple processing
and internal-tester assignment are separate from a successful Codemagic build.
A future public App Store release needs another, non-internal archive after
explicit approval and completion of release checks. No credentials are stored
in this repository.

## QA and release boundaries

- The installed bundle serves local web assets. Both fonts ship locally with
  their OFL licenses. No remote URL, server API, HealthKit, cloud family sharing,
  remote notifications, billing or other health integration was added by this
  iOS preparation.
- Distinguish local sample features from real family access, device sync,
  medication reminders, and purchases. Use fictional data for all initial tests.
- Before public release, verify iPhone/iPad layouts, local data behavior after
  relaunch, medicines and dates, privacy disclosures, support/privacy URLs,
  store screenshots, and actual behavior of each advertised feature. Do not
  infer App Store privacy or export answers from code or the Codemagic result alone.
- Preview assets in `scripts/ios-art/` are original vector render sources for
  the packaged icon and splash. No store screenshot is produced by this step.

Reference: [Capacitor SPM](https://capacitorjs.com/docs/v8/ios/spm),
[Codemagic signing](https://docs.codemagic.io/yaml-code-signing/signing-ios/),
and [Codemagic publishing](https://docs.codemagic.io/yaml-publishing/app-store-connect/).

## HealthKit branch: before signing or external distribution

- Enable HealthKit on the Famivelle App ID (`com.ugurbilgin.famivelle`) in Apple Developer. Do not enable clinical records, background delivery, or any write access. Regenerate a HealthKit-compatible App Store provisioning profile and make that profile available to the signing workflow. The older profile was issued before HealthKit; do not start a signed build using it and do not change other apps’ profiles or certificates.
- Run the unsigned iOS workflow first. Then test the signed internal build on a physical iPhone with test data: initially off, grant only steps and heart rate, deny the others, refresh after revocation, toggle off during a refresh, relaunch and confirm it stays off, navigate to another profile and the example household, and verify date/unit formatting and the device-local day boundary. The app can’t distinguish “permission denied” from “no readings.”
- My Apple Health only reads and displays available data on that same device. It does not monitor continuously, send alerts, or share between devices. Record permissions, privacy policy, and review notes should reflect the actual release.

## Medication notifications: physical-device QA

- Enable in Famivelle Settings and exercise both iOS permission responses, permission revocation in system Settings, background/locked delivery near the next scheduled time, and disabling while future reminders are queued. Do not use real medicine or patient information for QA.
- Verify daily and weekday schedules, simultaneous doses (one generic notification), completed or skipped doses, a snooze across midnight, removal, erasure, and the example household (no notifications). No remote push or health alarms.
- The local schedule is bounded to the next 14 calendar days, at most 60 distinct upcoming times. Open the app to refresh, particularly after changing time zones. A notification is never an instruction to take another dose or evidence that one was taken.
