# Architecture

The mobile application is a standalone Expo Router project. Route files in `app` only connect navigation to feature or shared UI. Product logic belongs to feature-local Effector models in `src/features`.

All backend traffic goes through the shared `openapi-fetch` client. Its `paths` type is generated from the running backend OpenAPI endpoint and is never imported from backend source code.

NativeWind is the default static styling mechanism. Local React state remains appropriate for screen-only UI state; Effector owns cross-screen and server-backed state.

The theme provider owns the `system | light | dark` preference and resolves one centralized semantic token palette. Structural layout uses NativeWind; runtime semantic colors come from theme tokens. The preference is persisted through the shared secure-storage adapter.

The auth Effector model owns restoration state and the current user. Access tokens stay in memory; refresh tokens use Expo SecureStore on native platforms. The shared HTTP transport injects bearer tokens, performs a single shared refresh after `401`, retries the request, and clears the local session when refresh fails. `AuthGate` prevents protected navigation before restoration finishes.

The profile feature owns server-backed own/other profile state and mutations. Screens emit Effector events; feature effects call the generated OpenAPI client. Avatar selection stays in the edit screen, while multipart upload is implemented in the profile API layer.

The friends feature owns user search, friend requests, friends, blocks, and mutation pending identities. Successful relationship mutations update current search results, refresh only affected lists, and notify the profile model to reload the currently viewed user.
