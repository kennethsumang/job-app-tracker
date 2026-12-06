# Job App Tracker Mobile (`job-app-tracker-mobile`)

Expo + React Native mobile client for Job App Tracker, built with Expo Router, Material Design 3 (`react-native-paper`), and Better Auth (`@better-auth/expo`) for Google OAuth 2.0 sign-in.

## Folder Structure

```text
apps/mobile/
├── app.json                 # App metadata, custom URI scheme ("jobapptracker"), native plugins
├── biome.json               # Extends @repo/biome-config/react
├── src/
│   ├── app/                 # Expo Router routes only (thin screen wrappers & <Stack.Protected> layouts)
│   │   ├── _layout.tsx      # Root providers, SplashScreen hydration gate, protected route guards
│   │   ├── (auth)/          # Unauthenticated screens (sign-in)
│   │   └── (tabs)/          # Authenticated bottom tab screens
│   ├── features/
│   │   └── auth/            # Google Sign-in feature (components, hooks, lib, screens, services, store)
│   ├── lib/                 # Runtime env validation, error humaniser, authenticated API client
│   ├── shared/              # Cross-feature constants and hooks
│   └── theme/               # Material Design 3 light/dark tokens aligned with apps/web
└── tests/                   # Jest unit & React Native Testing Library component tests
```

## Environment Setup

Copy the example environment file:

```sh
cp apps/mobile/.env.example apps/mobile/.env
```

| Variable                 | Default                            | Description                                                                              |
| ------------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_URL`    | `http://localhost:3000` (dev only) | Base URL of `job-app-tracker-api`. Production builds enforce `https://`.                 |
| `EXPO_PUBLIC_APP_SCHEME` | `jobapptracker`                    | Custom RFC 3986 URI scheme matching `app.json` `"scheme"` and the API's `MOBILE_SCHEME`. |

## Local Google Sign-In Testing

1. Ensure `apps/api` is running with `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `MOBILE_SCHEME="jobapptracker"`.
2. **iOS Simulator**: `http://localhost:3000` works directly.
3. **Android Emulator**: Forward the API port so Google OAuth's `http://localhost:3000/api/auth/callback/google` redirect works from the emulator:

   ```sh
   adb reverse tcp:3000 tcp:3000
   ```
4. Start Expo:

   ```sh
   pnpm --filter job-app-tracker-mobile dev
   ```

## Commands

```sh
pnpm --filter job-app-tracker-mobile test         # Run unit & component tests (Jest + RNTL)
pnpm --filter job-app-tracker-mobile check-types  # Strict TypeScript check
pnpm --filter job-app-tracker-mobile check        # Biome lint + format
```
