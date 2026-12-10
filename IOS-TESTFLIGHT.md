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
