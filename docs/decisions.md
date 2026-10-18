# Decisions

## SOS location and delivery (item 21)

SOS is an explicit hold-and-countdown action, independent of background location permissions. The detail/map show the server's saved location snapshot and its original timestamp, never implying live tracking. Realtime and push carry only an event ID; the detail screen reads the protected REST endpoint. Recipients can open a notification even after routine location sharing has been disabled.

## 2026-09-29: Safe Walk uses explicit location sharing

The owner sees eligible friends (current location viewers), chooses observers and starts from a single dedicated screen. A friend opens a push or realtime notification to the session detail, which loads the protected REST DTO and links to the existing map. Location refresh continues through the existing foreground sharing subscription, so the safety feature never silently requests background tracking or bypasses the user's sharing setting. A confirmation prevents accidental arrival taps.

## 2026-09-28: Push permission and registration follow login

The native app requests notification permission after authentication, gets an Expo device token with `Constants.easConfig.projectId` or `EXPO_PUBLIC_EAS_PROJECT_ID`, and registers it through the generated API contract. Denied permission is not requested repeatedly; Settings explains the error and offers a retry. Web and Expo Go cannot register device push tokens. Push-tap routing validates both the event shape and the current recipient before navigating to the existing friends/status screens. Logout revokes the server session and its registered tokens.

## 2026-09-28: Foreground heartbeat uses a separate device signal

When the app becomes active, it sends a server-timestamped heartbeat and the available battery percentage; missing battery is sent as null. Location updates also mark activity on the backend, but heartbeat does not request location permission or turn on sharing. The existing profile pages show only fields returned by the privacy-filtered REST endpoint. Relative time is recalculated locally while the page is open; no background tracking is introduced.

## 2026-09-28: Native map with a web location list

The mobile map uses `react-native-maps` markers and a focused person card; Expo web uses an accessible list for the same protected location DTO because the native map module has no web map provider. Socket notifications only invalidate the location snapshot. A reconnect/focus reload uses REST as the authority, and stale responses cannot overwrite later map loads.

## 2026-09-28: Foreground-only explicit location sharing (item 13)

In item 13 the user enabled location sharing after foreground permission was granted. Item 20 replaced the row-as-setting with an explicit server mode and added the optional background mode. The foreground position subscription is still active only while the app is in use. Turning sharing off deletes the last point; permission failure is shown in Settings.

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

## 2026-09-23: Status photos use protected API URLs

Unlike public avatars, status photos inherit the publication's live group visibility. The generated status DTO therefore exposes a relative authenticated API path. React Native image requests attach the current in-memory access token, while status metadata and image mutations continue through the shared OpenAPI client and multipart API layer.

## 2026-09-25: Reaction mutations patch feed summaries locally

The backend returns the canonical `reactionCount` and `viewerReaction` after each set, replacement, or deletion. One feature-local Effector event applies that summary to the matching feed item without reloading pagination. The feed contract includes `viewerReaction`, avoiding a reaction-list request for every card; realtime synchronization remains outside this item.

## 2026-09-25: Comments live on the existing status detail screen

Comments reuse `/statuses/[id]` instead of adding a second modal or route, keeping status context, reactions, and discussion together on small screens. The generated contract supplies comment DTOs and canonical mutation counts. Effector appends/removes the returned row locally and patches only the matching feed summary; full feed refetch and realtime synchronization are unnecessary for this item.
## 2026-09-29: Фоновая геолокация с явным согласием (пункт 20)

Только явный выбор режима «Всегда» после разрешения ОС запускает Expo Location task. Конфигурация задачи содержит ID аккаунта и серверную ревизию режима в SecureStore (без координат и токенов); отправка идёт через существующий авторизованный OpenAPI client с refresh. После перезапуска настройка сверяется с сервером и разрешением ОС; отсутствие привязанной к устройству конфигурации (в том числе после logout) понижает серверный режим до foreground вместо скрытого перезапуска. Для iOS refresh token доступен фоновому процессу после первой разблокировки устройства. При отказе/отзыве разрешения задача останавливается; серверный режим понижается до foreground либо выключается. Точки не ставятся в локальную очередь: при отсутствии сети обновление пропускается, на карте показывается время и устаревшая точка.
