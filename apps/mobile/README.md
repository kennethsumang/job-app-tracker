# Job App Tracker — Mobile (`apps/mobile`)

Online-first Flutter mobile application (Flutter 3.47+ / Dart 3.14+) built with Riverpod, Dio, GoRouter, Freezed, and Better Auth Google Sign-In.

See [docs/mobile-architecture.md](../../docs/mobile-architecture.md) for the full architecture and tech-stack guide.

## Prerequisites

- **Flutter 3.47+** / **Dart 3.14+**
- Running `apps/api` and PostgreSQL (`docker compose up -d && pnpm --filter job-app-tracker-api start:dev`)

## Local Setup

1. Create your local environment file:

   ```sh
   cp .env.example .env.dev
   ```

2. Install dependencies, generate Freezed/JSON models, and generate localizations:

   ```sh
   flutter pub get
   dart run build_runner build --delete-conflicting-outputs
   flutter gen-l10n
   ```

3. **Android Emulator OAuth note:** Because Google OAuth authorizes `http://localhost:3000/api/auth/callback/google` in local dev, forward port `3000` to the emulator before running:

   ```sh
   adb reverse tcp:3000 tcp:3000
   ```

4. Run the app:

   ```sh
   flutter run --dart-define-from-file=.env.dev
   ```

## Common Commands

```sh
flutter analyze                                           # static analysis
dart format --output=none --set-exit-if-changed lib test  # format check
flutter test                                              # unit & widget tests
dart run build_runner watch -d                            # watch codegen
```
