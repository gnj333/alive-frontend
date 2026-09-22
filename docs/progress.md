# Progress

## Реализовано

- Пункт 4: поиск пользователей, заявки в друзья, друзья и блокировки.
- Social API полностью типизирован generated OpenAPI `paths`; ошибки преобразуются в `ApiError`.
- Friends Effector model хранит search/incoming/outgoing/friends/blocked, loading/error состояния и identity выполняемых действий; всё social-состояние очищается при logout.
- Поиск запускается явно, принимает запрос от одного символа и защищён от конкурирующих отправок.
- Маршруты `/friends`, `/user-search`, `/friend-requests/incoming` и `/friend-requests/outgoing` обрабатывают loading, empty, error, retry и success состояния.
- Friends hub ведёт в поиск и заявки, показывает друзей и оставляет доступной разблокировку пользователей.
- Профиль другого пользователя показывает актуальные relationship actions и блокировку; после блокировки выполняется безопасный возврат.
- Пункт 3: собственный профиль, редактирование и профиль другого пользователя.
- Profile Effector model загружает и обновляет server-backed профиль с loading/error/success состояниями.
- Форма React Hook Form + Zod изменяет display name, bio и mood; пустое значение очищает поле через `null`.
- `expo-image-picker` выбирает и кадрирует одно фото, profile API отправляет его multipart-запросом.
- Profile tab показывает avatar, имя, login, mood и bio; отдельный `/edit-profile` редактирует данные.
- Dynamic route `/user/[id]` использует идентификатор и актуальный generated OpenAPI contract.

## Изменённые таблицы

Mobile does not own database tables.

## Изменённые endpoint-ы

- Mobile consumes generated contracts for profile endpoints and all social endpoints: user search, incoming/outgoing requests, friends, and blocked users with their mutations.

## Известные ограничения

- Android emulators and physical devices must set `EXPO_PUBLIC_API_URL` and backend `S3_PUBLIC_URL` to addresses reachable from the device.
- Avatar files are not resized or compressed beyond image-picker quality/crop settings.
- Search currently loads the first 20 results; pagination UI is outside пункт 4.

## Проверено

- OpenAPI types regenerated with all current profile and social endpoints.
- `npm run typecheck`: passed with no TypeScript errors.
- `npx expo-doctor`: 21/21 checks passed, no issues detected.
- `npx expo export --platform web`: passed; production bundle exported to `dist`.
- Generated types refreshed from the verified backend process on port `3201`.
- The complete two-account REST flow used by these screens was manually verified through unblock.
- Expo web development server starts on port `8091`, serves the app shell and successfully bundles all 1617 modules.

## Следующий пункт

Пункт 5. Не начат.
