# AGENTS.md — Pulse Mobile

## Purpose

This repository contains the mobile client for the Pulse / Alive MVP.

Stack:

- React Native
- Expo
- TypeScript
- Expo Router
- Effector
- effector-react
- patronum
- React Hook Form
- Zod
- NativeWind
- react-native-maps
- expo-location
- expo-image-picker
- expo-notifications
- expo-secure-store
- Socket.IO Client

The backend lives in a separate repository.

The mobile application communicates with it only through HTTP API and Socket.IO.

---

# 1. General rules

- Keep the code simple and readable.
- Do not overengineer.
- Do not introduce infrastructure or abstractions "for the future".
- Prefer explicit code over clever code.
- Before creating a new abstraction, check whether it is actually used in at least two places or clearly represents a domain concept.
- Do not rewrite working code without a concrete reason.
- Follow the existing structure and naming if the repository already has an established convention.
- Do not add packages when the task can reasonably be solved with the current stack.
- Do not implement features outside the current task.
- Do not add automated tests unless explicitly requested.
- Do not add Sentry, analytics, monitoring, SQLite, offline-first synchronization, Redux, Zustand, React Query, or another state manager unless explicitly requested.

---

# 2. TypeScript

TypeScript must remain strict.

Do not use:

```ts
any
```

unless interaction with an untyped third-party API makes it unavoidable.

Prefer:

```ts
unknown
```

and narrow the value.

Avoid:

```ts
as SomeType
```

when the value can be properly typed or validated.

Avoid non-null assertions:

```ts
value!
```

unless the invariant is obvious and documented.

Prefer inference for local variables.

Write explicit types for:

- component props;
- public domain models;
- API DTOs when not generated;
- function boundaries where inference is unclear;
- shared utilities.

Do not create duplicate types for the same concept in multiple features.

---

# 3. Components

## One component per file

Do not define more than one React component in the same file.

Bad:

```tsx
export function ProfileScreen() {
  return <ProfileHeader />;
}

function ProfileHeader() {
  return null;
}
```

Good:

```text
ProfileScreen.tsx
ProfileHeader.tsx
```

This applies to small helper components too if they are React components.

Pure non-React helper functions may remain in the same file only when they are tightly coupled and very small.

---

## Component size

A component should have one clear responsibility.

If a screen contains large independent sections, extract them.

Prefer:

```text
ProfileScreen
├── ProfileHeader
├── ProfileStats
├── ProfileActions
└── ProfileStatus
```

instead of one 400-line component.

Do not split trivial markup into dozens of meaningless components.

Split by responsibility, not by arbitrary line count.

---

## Component style

Use functional components only.

Prefer named exports.

```tsx
export function ProfileHeader(props: ProfileHeaderProps) {
  // ...
}
```

Avoid default exports except where Expo Router requires or strongly benefits from them.

Route files should be thin.

Example:

```tsx
import { ProfileScreen } from '@/features/profile/ui/ProfileScreen';

export default function ProfileRoute() {
  return <ProfileScreen />;
}
```

Do not put substantial business logic into Expo Router route files.

---

# 4. Styling

Use NativeWind as the default styling approach.

Prefer:

```tsx
<View className="flex-1 px-4 pt-4">
```

Do not mix multiple styling approaches without a reason.

Avoid inline static styles:

```tsx
<View style={{ padding: 16, flex: 1 }} />
```

Use `className` instead.

Inline `style` is acceptable only for genuinely dynamic values that cannot be expressed cleanly with NativeWind.

Example:

```tsx
<View style={{ width: progressWidth }} />
```

Use `StyleSheet.create` only when:

- a React Native API requires a style object;
- NativeWind cannot express the property cleanly;
- a highly dynamic/native-specific style becomes significantly clearer that way.

Do not create a `StyleSheet` for ordinary spacing, typography, flexbox, borders, or colors.

Keep visual constants centralized where appropriate.

Do not scatter arbitrary hex colors throughout screens.

---

# 5. File and naming conventions

React components:

```text
ProfileScreen.tsx
UserAvatar.tsx
StatusCard.tsx
```

Hooks:

```text
useLocationPermission.ts
useAppState.ts
```

Effector models:

```text
model.ts
```

API layer:

```text
api.ts
```

Schemas:

```text
schema.ts
```

Types:

```text
types.ts
```

Utilities:

```text
formatRelativeTime.ts
```

Use:

- PascalCase for components and types;
- camelCase for variables and functions;
- UPPER_SNAKE_CASE only for true constants;
- kebab-case only where the surrounding framework convention requires it.

Do not use vague file names such as:

```text
helpers.ts
utils.ts
common.ts
misc.ts
```

when a more specific name is possible.

---

# 6. Suggested feature structure

Prefer domain/feature-oriented code.

Example:

```text
src/
├── features/
│   ├── auth/
│   │   ├── api.ts
│   │   ├── model.ts
│   │   ├── schema.ts
│   │   ├── types.ts
│   │   └── ui/
│   │       ├── LoginScreen.tsx
│   │       └── RegisterScreen.tsx
│   │
│   ├── statuses/
│   ├── friends/
│   ├── groups/
│   ├── location/
│   └── safety/
│
├── entities/
├── shared/
└── models/
```

Do not move everything into `shared`.

Code belongs in `shared` only when it is genuinely domain-independent or reused across multiple features.

---

# 7. Effector rules

Effector is the primary application/domain state manager.

Use it for:

- auth/session;
- current user;
- feed;
- friends;
- groups;
- statuses;
- location state;
- activity state;
- notifications;
- cross-screen feature state.

Use local React state for local UI concerns:

```ts
const [isOpen, setIsOpen] = useState(false);
```

Do not put every modal, pressed state, or text input into Effector.

---

## Effector organization

Prefer feature-local models.

Example:

```text
features/statuses/model.ts
features/auth/model.ts
```

Do not create one giant `$appStore`.

Prefer small stores representing real concepts:

```ts
$currentUser
$feed
$isAuthenticated
$selectedGroup
```

Use `useUnit` from `effector-react`.

Prefer `sample` for orchestration.

Avoid using `.watch()` for application business logic.

Do not call API directly from React components.

Bad:

```tsx
const onPress = async () => {
  await fetch(...);
};
```

Prefer:

```tsx
const submit = useUnit(statusCreateRequested);

<Button onPress={submit} />
```

and handle async work inside the Effector model/effect.

---

# 8. API layer

There must be one shared HTTP client.

Do not scatter raw `fetch()` calls through components.

The client should handle:

- base URL;
- authorization header;
- JSON parsing;
- standard API errors;
- `401`;
- access token refresh;
- retrying the original request after successful refresh;
- logout when refresh fails.

Feature API files should expose domain-specific functions.

Example:

```ts
export async function getFeed(params: GetFeedParams) {
  return apiClient.get(...);
}
```

Do not return raw `Response` objects to UI code.

Prefer generated OpenAPI types if the project later introduces generation from the backend schema.

Do not directly import source code or TypeScript types from the backend repository.

---

# 9. Forms

Use:

- React Hook Form;
- Zod.

Validation rules should live in a schema rather than being manually duplicated across JSX.

Example:

```ts
const registerSchema = z
  .object({
    login: z.string().min(3),
    password: z.string().min(8),
    repeatPassword: z.string(),
  })
  .refine((value) => value.password === value.repeatPassword, {
    path: ['repeatPassword'],
    message: 'Пароли не совпадают',
  });
```

Do not make API calls from field components.

Screens/features own submission.

---

# 10. Screens

Every data-driven screen must intentionally handle:

- loading;
- empty;
- error;
- success.

Do not render an empty white screen while data is loading.

For submit actions:

- disable repeated submission;
- show visible progress;
- show understandable API errors.

Avoid large amounts of business logic in screen files.

A screen primarily composes:

- feature state;
- actions;
- child components.

---

# 11. Navigation

Use Expo Router.

Navigation decisions belong near the relevant feature/screen.

Do not build custom routing abstractions around Expo Router unless there is a concrete problem.

Route params must be typed where practical.

Avoid passing large domain objects through route params.

Pass identifiers and load the current data from state/API.

---

# 12. Authentication

Session secrets must use:

```text
expo-secure-store
```

Never store refresh tokens in plain AsyncStorage.

Do not log:

- password;
- access token;
- refresh token.

The UI must not decide whether protected data is authorized.

The backend is responsible for authorization.

---

# 13. Realtime

Socket.IO delivers realtime changes.

REST remains the source of truth.

Do not mutate server state only through socket events.

Socket events should update existing Effector stores where possible.

Avoid full feed reloads for every reaction/comment if a local entity can be updated safely.

Handle reconnect without creating duplicate listeners.

Every listener registered by a screen/module must be cleaned up correctly.

---

# 14. Location

Location collection must be explicit and tied to user permission/settings.

Do not silently enable location tracking.

When `shareLocation` is disabled:

- do not send location updates to the backend;
- stop unnecessary subscriptions.

Do not introduce route history, PostGIS logic, geofencing, or complex background tracking unless requested.

---

# 15. Media

For MVP:

- avatar;
- one image per status.

Keep media upload logic outside React presentation components.

Validate basic file type/size before upload when possible.

Do not build video/audio pipelines unless explicitly requested.

---

# 16. Reusable UI

Create a shared component only when it has a real reusable purpose.

Examples:

```text
Button
TextField
Avatar
Screen
ErrorState
EmptyState
LoadingState
```

Do not create generic abstractions such as:

```text
UniversalCard
BaseEntityRenderer
DynamicComponentFactory
```

unless the current product genuinely needs them.

Prefer small, explicit APIs.

---

# 17. Imports

Use a consistent alias such as:

```ts
@/
```

for `src` if already configured.

Import ordering should remain consistent.

Do not use very deep relative paths like:

```ts
../../../../shared/...
```

when aliases are available.

Avoid circular dependencies.

Use barrel files only as a deliberate public API for a module/feature.

Do not create `index.ts` everywhere automatically.

---

# 18. Error handling

Expected API errors should become understandable UI messages.

Do not show raw server stack traces or JSON dumps.

Unexpected errors may be logged to the development console, but do not add a monitoring service.

Keep errors close to the feature that can actually respond to them.

---

# 19. Comments

Comments should explain **why**, not restate **what** the code does.

Bad:

```ts
// Set loading to true
setLoading(true);
```

Useful:

```ts
// Prevent a second refresh request while the current token rotation is in progress.
```

Do not leave commented-out code.

---

# 20. Code quality

Before finishing a task:

- run TypeScript checks;
- run lint/format commands if configured;
- start the app;
- inspect changed screens;
- remove unused imports;
- remove dead code;
- remove temporary logs;
- ensure no secrets were committed.

Do not change unrelated files simply to reformat them.

---

# 21. MVP scope guard

Do not add without explicit instruction:

- SQLite;
- offline-first sync;
- Redux;
- Zustand;
- React Query;
- Sentry;
- analytics SDKs;
- automated tests;
- microservice-related code;
- Redis;
- queues;
- AI features;
- video/audio statuses;
- complex background activity tracking.

Before introducing anything new, ask:

> Is this necessary to complete the current user-facing task?

If not, do not add it.
