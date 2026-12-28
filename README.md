# SKY MUSIC

Cross-platform Flutter music app prototype for Android and iOS. The app currently includes a dark SkyTok-inspired interface, local favorites, search, recent play history, a mini player, and streaming playback for the included public demo audio URLs.

## Important catalog status

The app does **not** claim universal access to commercial music. Commercial tracks require contracts and/or approved provider playback integrations. Provider APIs often permit search/metadata without granting full in-app streaming rights. Implement adapters only for providers whose developer terms and playback APIs authorize the intended use. Do not scrape websites or reuse private stream URLs.

`TrackSource` separates demo, local, licensed catalog, and provider tracks. A backend should issue short-lived authorized playback URLs; never put provider secrets in the mobile client.

## Stack

- Flutter / Dart
- `just_audio` for playback
- `shared_preferences` for prototype favorites
- `supabase_flutter` declared for future backend integration
- `url_launcher` for external links

## Build

Install Flutter stable (Dart SDK >=3.4) and Android/iOS toolchains, then:

```sh
flutter pub get
flutter analyze
flutter test
flutter build apk --debug
flutter build ios --no-codesign
```

An iOS build requires macOS with Xcode. Android builds require Android SDK and Java.

## Next production steps

1. Create Supabase project; configure Auth, database, RLS, and Storage.
2. Implement server-side catalog adapters for licensed providers.
3. Configure provider OAuth flows and entitlements; keep secrets server-side.
4. Add native background playback, notification/lock-screen controls, audio focus, and audio session tests.
5. Add offline downloads only where licenses permit, including expiry and DRM rules.
6. Add privacy policy, terms, account deletion, crash reporting, accessibility, and store metadata.
7. Verify each provider's branding and no-ad requirements. The app itself includes no ad SDK or ad placements.

## Configuration

No credentials are committed. Production Supabase URL/key and provider client IDs must be supplied through environment-specific configuration. Do not commit service-role keys.

## Cloud APK build from a phone or tablet

This repository includes `.github/workflows/android-apk.yml`. Upload the project to a GitHub repository, open **Actions → Build SKY MUSIC APK → Run workflow**, and wait for the run to finish. Download `sky-music-android-release` from the run's Artifacts section. The workflow generates the Android platform folder, runs `flutter pub get` and `flutter analyze`, then builds a release APK.

This workflow has not been executed in this environment. A successful APK build and device installation still need to be confirmed in GitHub Actions and on an Android device.
