# Famivelle cloud integration (historical mobile review)

Review base: Farm commit 956de6dc0fb337cbf7d8b1739b1694760bc67199.
This is a local source candidate, not a published or deployed mobile build.

- A small, separate Family-tab account panel is visible only when the iOS
  native bridge returns a valid configured HTTPS origin. Web and unconfigured
  builds retain the original local-only screens. The checked-in Debug and
  Release FAMIVELLE_API_ORIGIN values remain empty.
- Turkish and English account UI: email code sign-in/registration, refresh,
  local-device sign-out, create family, join by one-time code, organizer
  invitation copy, members and explicit per-person medication-plan + dose
  consent/revoke. The 48-hour invite validity is a verified backend contract.
- The collapsed advanced care panels allow explicit create/read/update/delete
  of the signed-in owner's server medication plans and dose logs. Shared
  recipient reads are restricted by RLS; no write for another owner. Received
  records are transient, read-only, cleared on another operation, family change,
  background, navigation, logout and after 30 seconds. No browser persistence.
- No existing local records are migrated or auto-uploaded. Read-only native
  Apple Health and local dose notifications remain separate from cloud records.
  The third measurement-sharing migration is intentionally not used.
- Native Swift Keychain tokens are device-only and origin-bound; access/refresh
  tokens never cross into the web layer. The bridge uses ephemeral URLSession,
  HTTPS only, no TLS bypass, redirects, cookie or custom host. Logout invokes
  /auth/v1/logout?scope=local. No secrets or credentials belong in source.
- Native request allowlists constrain all family/consent routes, method,
  query/filter/body columns, owner writes and single-record mutations. Explicit
  recipient GETs depend on server RLS. The native marker is not authentication.
- Remaining release requirements: unsigned Xcode compiler check, configured
  and verified HTTPS gateway in a separate reviewed build, physical iPhone
  sign-in and two-account sharing/revocation tests, verified own-account deletion
  workflow, organizer transfer on account deletion, comprehensive accessibility
  review, privacy and retention review. Current UI Turkish and English only
  (other app locales receive English fallback). No native compiler available
  in the Windows review environment. No app-store upload or billing.
- Test evidence: Windows TypeScript lint, original and mocked API/auth tests,
  native boundary static checks, Vite production build. These do not establish
  native runtime correctness. No real health information or email was used
  from this local worktree.

QA configuration: the unsigned Codemagic simulator build injects the verified Keyubu HTTPS origin only at build time. Checked-in Debug and Release settings stay blank; no store publishing. Server OTP, refresh/local logout, single-use invite, consent/revoke and live API tests passed.
