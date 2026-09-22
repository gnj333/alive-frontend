# Pulse Mobile

## Development

1. Start the backend and PostgreSQL in the separate `alive-backend` repository.
2. Copy `.env.example` to `.env` only when the default API URL is not reachable from the target device.
3. Run `npm run generate:api` while the backend is available.
4. Run `npm start`, `npm run android`, `npm run ios`, or `npm run web`.

Use `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000` for the standard Android emulator. A physical device needs the development machine's LAN address.
