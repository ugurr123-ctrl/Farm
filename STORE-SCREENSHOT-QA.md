# Store screenshot and support/privacy QA

The screenshot workflow is intentionally a separate free unsigned simulator job on the authorized QA branch. It captures the real React/Capacitor app, not mock designs or replacement UI. Each capture uses the actual shipped screens via a capture-only entry, with neutral fictional sample data using the app's existing fictional-sample label. Cloud API origin is blank; no real account, healthcare record, network write, or HealthKit opt-in. The normal release entry src/main.tsx is never changed. Review screenshots before any store upload.

- 4 actual views: onboarding, Today, Calendar and Settings.
- 8 languages: English, Turkish, Spanish, German, French, Italian, Brazilian Portuguese, Arabic.
- iPhone and iPad because this app targets device families 1 and 2. Captures validate App Store 6.9-inch and 13-inch supported pixel dimensions and produce untouched native PNG plus no-alpha JPEG without overlays or crop. Each family uploads a separate artifact with manifest and simulator inventory.
- Official Apple screenshot requirements: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications.
- A successful run is not a signed app, real-device test, or publication. Inspect the output pixels and locale correctness; a capture process alone does not verify visual quality or simulator app launch after every screenshot.

The support and privacy HTML changes on this QA branch are candidate docs for the cloud-enabled release, not updates to the live support site. Coordinate publication with the active store build. The publisher is UGUR BILGIN; the publisher’s existing public support/privacy contact is support@partyboxapp.com (not mailbox-delivery tested). Confirm host and email processor disclosures, privacy nutrition labels, applicable jurisdictions, and backup/log retention before making the policy final. Never invent a retention period. This candidate preserves local-only use and explains explicit cloud opt-in, recipient permissions, auth/email, deletion vs local data clearing, and no automatic health uploads.
