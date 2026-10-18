# Pulse Mobile

## Development

1. Start the backend and PostgreSQL in the separate `alive-backend` repository.
2. Copy `.env.example` to `.env` only when the default API URL is not reachable from the target device.
3. Run `npm run generate:api` while the backend is available.
4. Run `npm start`, `npm run android`, `npm run ios`, or `npm run web`. Expo uses port `8090` by default in these scripts.

Use `EXPO_PUBLIC_API_URL=http://10.0.2.2:3200` for the standard Android emulator. A physical device needs the development machine's LAN address.

For push notifications, use an iOS/Android development build on a physical device, with push credentials configured in Expo and an EAS project linked to the build. The app uses the build's EAS project ID; for a local native build without EAS metadata, set `EXPO_PUBLIC_EAS_PROJECT_ID` in `.env`. Expo Go and web do not register push tokens. Notification permission is requested after authentication; Settings displays the current result and a retry action.
