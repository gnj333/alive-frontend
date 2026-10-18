# Architecture

The mobile application is a standalone Expo Router project. Route files in `app` only connect navigation to feature or shared UI. Product logic belongs to feature-local Effector models in `src/features`.

All backend traffic goes through the shared `openapi-fetch` client. Its `paths` type is generated from the running backend OpenAPI endpoint and is never imported from backend source code.

NativeWind is the default static styling mechanism. Local React state remains appropriate for screen-only UI state; Effector owns cross-screen and server-backed state.

The theme provider owns the `system | light | dark` preference and resolves one centralized semantic token palette. Structural layout uses NativeWind; runtime semantic colors come from theme tokens. The preference is persisted through the shared secure-storage adapter.

The auth Effector model owns restoration state and the current user. Access tokens stay in memory; refresh tokens use Expo SecureStore on native platforms. The shared HTTP transport injects bearer tokens, performs a single shared refresh after `401`, retries the request, and clears the local session when refresh fails. `AuthGate` prevents protected navigation before restoration finishes.

The profile feature owns server-backed own/other profile state and mutations. Screens emit Effector events; feature effects call the generated OpenAPI client. Avatar selection stays in the edit screen, while multipart upload is implemented in the profile API layer.

The friends feature owns user search, friend requests, friends, blocks, and mutation pending identities. Successful relationship mutations update current search results, refresh only affected lists, and notify the profile model to reload the currently viewed user.

The groups feature owns group lists, current details, membership, privacy permissions, and current-friend snapshots. Dynamic group screens load by route ID so direct links do not depend on prior list navigation. Detail and membership stores retain the requested group ID and ignore late responses for previously opened groups; all group state resets on logout. Privacy edits use one explicit save for the complete server-backed permission set rather than independent switch requests.

The statuses feature owns the current user's list, loaded detail, and create/update/delete mutations in Effector. The editor reuses the groups store for visibility choices; image picker state remains local to the screen, while multipart serialization lives in the typed status API module. Status image URLs are protected relative API paths rather than public storage URLs. Native images attach the in-memory bearer token; Expo Web first loads the bytes through the shared authenticated transport so browser image rendering does not drop the authorization header.

The feed feature owns paginated items, `nextOffset`, request mode, and errors in a separate Effector model. Focus and pull-to-refresh replace the current page, load-more appends and deduplicates status IDs, and only one request per current account runs at a time. Requests carry the account ID; late responses from a logged-out or replaced session are ignored. The screen uses `FlatList` so pagination and pull-to-refresh do not create nested scroll containers.

The reactions feature owns the loaded detail list, per-status mutation pending state, and action errors. Successful mutations publish the canonical server summary to the feed store, which patches only the affected item instead of refetching pages. Status detail reloads only its small reaction list after a mutation; feed items receive `viewerReaction` directly from the generated contract and never issue per-card requests.

The comments feature owns the selected status discussion, create/delete mutations, pending IDs, and nearby action errors in its own Effector model. The existing status detail route composes the comment form and chronological list. Successful mutations apply returned rows/counts locally and publish the canonical count to the feed store; account-bound requests ignore late results after session replacement.
