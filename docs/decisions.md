# Decisions

## 2026-09-22: OpenAPI is the repository boundary

The mobile repository generates TypeScript types from the backend `/openapi.json` endpoint. There is no shared package or direct backend source import.

## 2026-09-22: Health state uses the normal feature architecture

The first backend request is implemented as a small Effector feature. This verifies the API client and state-management path without introducing authentication or other out-of-scope behavior.

## 2026-09-22: TypeScript remains on 5.9 for OpenAPI generation

Expo SDK 57 recommends TypeScript 6, while `openapi-typescript` 7 supports TypeScript 5.x. The project pins TypeScript 5.9 and excludes only that package from Expo's version recommendation until the generator supports TypeScript 6.

## 2026-09-22: Semantic colors are resolved at runtime

One provider resolves system, light, or dark mode into semantic tokens. NativeWind remains responsible for layout while theme-dependent color values use the centralized tokens. This avoids duplicated light/dark class trees and allows an immediate theme switch.

## 2026-09-22: Refresh credentials persist, access credentials do not

The access token is held only in memory. The refresh token is stored with Expo SecureStore on iOS/Android and restores the session after restart. The web development target uses browser local storage because Expo SecureStore has no web implementation. The shared API transport serializes concurrent refresh attempts and retries a failed authenticated request once.

## 2026-09-22: Profile state is separate from auth identity

The auth model retains the minimal session identity returned by `/auth/me`. A dedicated profile model owns nullable profile fields, edits, other-user loading, and avatar upload. This avoids coupling profile lifecycle to token restoration while keeping server-backed state in Effector.
