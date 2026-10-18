# Progress

## Реализовано

- Пункт 24: перепроверен путь согласие → точка → карта/realtime → выключение → heartbeat/activity → Family на действующем контракте. При недоступном GPS смена режима не меняет серверное согласие и не прерывает текущую фоновую задачу; после ошибки уже начатой смены клиент перечитывает серверный режим/ревизию. Realtime-уведомление больше не убирает все маркеры на время REST-перечитывания.

- Пункт 23: status flow проверен на двух аккаунтах с третьим посторонним. Socket-события статуса и reconnect теперь гарантируют повторное чтение ленты, если уведомление пришло во время уже выполняющегося запроса; открытый detail записывает просмотр один раз при повторной загрузке статуса, с явным retry при ошибке.

- Пункт 22: проверена цепочка auth → профиль → поиск → заявка → друзья → Family → privacy. Logout сразу закрывает экран авторизованного пользователя и очищает локальные токены до ожидания сети; при параллельном refresh дожидается ротации перед отзывом session. Повторный login/register защищён от двойной отправки. При истечении session social/group/profile/status stores очищаются как при ручном выходе. Friends/request/group screens обновляются при возврате на экран; после создания группы экран участников возвращает к списку групп.

- Пункт 21: экран SOS доступен из профиля: удержание 2 секунды, отменяемый 3-секундный отсчёт и отправка через generated OpenAPI client. Список своих и полученных событий, деталь с сохранённой точкой и её временем, карта снимка, завершение/отмена владельцем; переход из push, realtime оповещение и обновление списка. Данные очищаются при смене session; loading/error/retry и защита от повторного submit предусмотрены.

- Пункт 20: в настройках можно выбрать «Выключено», «Только при использовании» или «Всегда». Последний режим после отдельного разрешения ОС запускает native Expo Location task с видимым Android foreground service. Задача сверяет аккаунт и серверную ревизию, обновляет одну точку через авторизованный API/refresh; после logout/выключения и при отзыве разрешения останавливается. При перезапуске режим и задача сверяются с сервером. На карте последняя точка отмечается как устаревшая через 15 минут и всегда показано её время.

- Пункт 19: экран Safe Walk выбирает наблюдателей из друзей с действующим доступом к опубликованной геолокации, показывает активную прогулку и полученные прогулки; детали отображают свежую разрешённую точку, переход на карту и подтверждение «Я пришёл». Push открывает сессию, Socket.IO перечитывает данные через generated OpenAPI client, состояние очищается при logout.

- Пункт 18: `expo-notifications` регистрирует токен физического устройства после входа/восстановления session; экран настроек показывает состояние, ошибку разрешения и повторное подключение. Нажатие push открывает входящие заявки, друзей или статус, только если payload принадлежит текущему аккаунту. Logout на сервере отвязывает устройство. Типы API перегенерированы из `/openapi.json`.

- Пункт 17: отдельный Family Dashboard для собственных групп типа `family`: участники с аватаром, именем, последним доступным статусом, активностью, зарядом и признаком доступности геолокации. Переход из профиля и списка групп; из карточки человека — в профиль, активность и на выбранного человека на карте (только при доступной точке).
- При каждом открытии экран обновляет данные из существующих generated OpenAPI контрактов; ответы сервера независимо определяют видимость статуса, активности, заряда и местоположения. Есть состояния загрузки, пустой семьи, частичной ошибки и повторная попытка; данные разных аккаунтов не смешиваются.

- Пункт 16: вкладка «Активность» показывает последний доступный статус, время активности, последнее обновление местоположения и заряд; отдельный `/user/:id/activity` открывает тот же экран для другого пользователя. Из своего и чужого профиля есть переходы к активности; маршрут готов для перехода из Family Dashboard при реализации пункта 17.
- Статус и heartbeat загружаются независимо через существующие generated OpenAPI DTO и feature-local Effector model. Недоступные privacy-поля показываются как отсутствие доступных данных, ошибка одного запроса не скрывает второй блок; поддержаны загрузка, повторная попытка, обновление при фокусе и очистка при смене сессии.

- Пункт 15: при запуске/возврате приложения в foreground отправляется heartbeat с зарядом устройства или null; location update также отмечает активность на сервере. Карточка Digital Heartbeat на своём и чужом профиле показывает доступные поля, обновляет относительное время на открытом экране и обрабатывает загрузку/ошибку/закрытый доступ. Запросы и DTO используют generated OpenAPI контракт и Effector.

- Пункт 14: вкладка карты на iOS/Android с avatar-маркерами доступных пользователей и краткой карточкой (имя, видимый статус, время обновления, переход в профиль). Карта перечитывает защищённый `GET /locations` при открытии и reconnect; `location:updated` обновляет маркеры без перезапуска, а поздние ответы не возвращают старые координаты. Есть ручное обновление, loading/error/empty и web-список местоположений.

- Пункт 13: явная настройка геолокации в Settings. При включении запрашивается foreground permission и отправляется первая точка; приложение восстанавливает состояние с сервера и обновляет позицию только при активном приложении и включённой передаче. Выключение удаляет серверную точку и останавливает подписку. API типы получены из актуального OpenAPI, состояние и ошибки находятся в feature-local Effector model.

- Пункт 12: одно Socket.IO-подключение на авторизованную session с очисткой listeners на logout и повторной авторизацией при истечении access token. Создание/изменение статуса обновляет ленту, удаление убирает карточку; реакции и комментарии обновляются по защищённым viewer-specific REST-ответам в существующих Effector stores без полного refetch ленты. После reconnect лента перечитывается.

- Пункт 11: после загрузки чужого status detail клиент записывает просмотр отдельным запросом с сообщением об ошибке и повторной отправкой; просмотр feed-карточек не учитывается.
- Автор открывает список зрителей по кнопке «Кто просмотрел» на detail-экране. Список отображает имя/аватар, состояния loading/empty/error и повторную загрузку; запросы используют generated OpenAPI types, Effector и очищаются при выходе из аккаунта.
- Пункт 10: comments встроены в существующий status detail screen с формой React Hook Form/Zod, chronological list и удалением только собственного комментария через inline confirmation.
- Comments feature использует generated OpenAPI `paths`, feature-local Effector state, account-bound requests, loading/error/empty states и duplicate mutation guards.
- Create/delete сразу обновляют detail list и canonical count; feed patch-ит только соответствующий item и защищает локально изменённый count от более старого refresh response.
- Comment count в feed стал интерактивным и открывает обсуждение; form сохраняет введённый текст при ошибке и очищается только после подтверждённого success.
- Пункт 9: реакции ❤️, 👍, 🔥, 😂 и 😢 в feed и detail status.
- Feed получает `viewerReaction` из generated OpenAPI contract, показывает пять доступных действий и после mutation локально обновляет только соответствующий item через Effector без полного reload.
- Повторный выбор другой реакции заменяет текущую без изменения count; нажатие выбранной реакции удаляет её. Для каждого status отдельно отслеживаются pending и action error состояния.
- Detail screen загружает список реакций, показывает avatar/name/emoji и обрабатывает loading, retryable error и empty states.
- Вся reaction API типизация выведена из generated `paths`; late mutation success другого аккаунта не применяется после смены session.
- Request sequencing не позволяет старому reaction-list ответу перезаписать результат mutation, а feed сохраняет более новую локальную summary при завершении ранее начатого refresh.
- Пункт 8: полноценная feed-вкладка вместо health placeholder.
- Feed API и DTO выведены из generated OpenAPI `GET /feed`; handwritten response types не дублируются.
- Feature-local Effector model поддерживает initial load, focus refresh, pull-to-refresh, offset pagination, duplicate-request guards, ID deduplication и очистку при logout.
- Feed requests привязаны к account ID: session expiry очищает ленту, а поздние ответы предыдущего аккаунта игнорируются.
- `FlatList` показывает loading, empty, initial/error footer states и индикатор догрузки.
- Feed status card показывает avatar, display name/login, emoji, activity, mood, text, protected image, время и reaction/comment counts; карточка открывает существующий detail route.
- Protected status images на web загружаются через authenticated transport с token refresh; native сохраняет header-based image request.
- Пункт 7: создание, открытие, изменение и удаление собственного статуса.
- Status editor поддерживает activity, emoji, текст, mood, одно JPEG/PNG/WebP фото и выбор групп; группы с выключенным `showStatus` нельзя ошибочно выбрать как доступную аудиторию.
- Добавлены список собственных статусов и detail screen с owner controls, видимостью, inline-подтверждением удаления и loading/error/empty состояниями.
- Status Effector model хранит list/detail/mutation state, блокирует повторные mutations, обновляет данные после create/edit/delete и очищается при logout.
- Multipart API и все DTO используют заново сгенерированный OpenAPI contract; защищённые изображения запрашиваются с bearer token.
- Пункт 6: отдельный экран privacy каждой группы с настройками статуса, местоположения, активности и заряда.
- Настройки загружаются из Group DTO, редактируются через React Hook Form/Zod и сохраняются одним typed `PATCH /groups/:id`; loading, retry, submit error и duplicate-submit состояния обработаны.
- Group list ведёт в privacy screen, а generated OpenAPI types остаются единственным источником API DTO.
- Пункт 5: создание, просмотр, переименование и удаление групп, управление участниками.
- Group API типизирован generated OpenAPI `paths`; feature-local Effector model хранит список, детали, участников, актуальных друзей, ошибки и pending actions с очисткой при logout.
- Маршруты `/groups`, `/groups/create`, `/groups/[id]/edit` и `/groups/[id]/members` поддерживают прямое открытие, loading/error/empty состояния и retry.
- Create-форма React Hook Form + Zod предлагает пять типов и локализованное редактируемое название; после создания открывает участников новой группы.
- Удаление требует явного inline-подтверждения вторым действием; add/remove и submit защищены от повторного запуска.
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

- Пункт 24: нет, миграции не нужны.

- Пункт 23: нет.

- Пункт 22: нет.

- Mobile таблиц нет; backend добавил `sos_events` (`0015_workable_magneto`).

- Mobile таблиц не содержит; backend добавил `location_sharing` (`0014_conscious_slyde`).

- Mobile таблиц не содержит; backend добавил `safe_walk_sessions` и `safe_walk_observers`.

- На mobile нет; backend добавил `push_tokens`.

- Пункт 17: нет.

- Пункт 16: нет.

- Пункт 15: мобильный проект таблиц не содержит; backend добавил `user_heartbeats`.

- Пункт 14: нет.

Mobile does not own database tables.

## Изменённые endpoint-ы

- Пункт 24: нет; используется существующий generated OpenAPI-контракт location/heartbeat/groups/statuses.

- Пункт 23: нет; используется прежний generated OpenAPI-контракт.

- Пункт 22: нет; generated OpenAPI schema не менялась.

- Используются generated `POST/GET /sos`, `GET/PATCH /sos/{id}` и событие `sos:changed` с eventId.

- Сгенерированный контракт `GET/PUT /location/sharing`, обновлённый `PUT /location` (`revision`, `source`) и существующий `DELETE /location` (выключает режим).

- Используются generated контракты `POST/GET /safe-walks`, `GET /safe-walks/:id`, `POST /safe-walks/:id/finish`; realtime `safe-walk:changed` содержит sessionId.

- Mobile использует generated `PUT /push-tokens`; `POST /auth/logout` отвязывает токены сессии.

- Пункт 17: новых endpoint-ов нет; mobile использует существующие generated `GET /groups`, `GET /groups/{id}/members`, `GET /users/{id}/statuses`, `GET /users/{id}/heartbeat` и `GET /locations`.

- Пункт 16: новых endpoint-ов нет; используются `GET /users/:id/statuses` и `GET /users/:id/heartbeat`.

- Используются generated контракты `PUT /heartbeat`, `GET /users/:id/heartbeat`.

- `GET /locations`: generated DTO профиля и видимого статуса; `PUT/DELETE /location`: client обрабатывает realtime `location:updated` с userId.

- Используются сгенерированные контракты `GET /locations`, `PUT /location`, `DELETE /location`.

- Новых HTTP endpoints нет; client слушает `status:new/updated/deleted`, `reaction:changed`, `comment:new/deleted` по Socket.IO `/socket.io/`.

- Mobile использует `POST /statuses/:id/view` и `GET /statuses/:id/views` из сгенерированного контракта.
- Mobile consumes generated contracts for profile, social, group, status, feed, reaction and comment endpoints, включая `GET/POST /statuses/:id/comments` и `DELETE /statuses/:statusId/comments/:commentId`.

## Известные ограничения

- Пункт 24: проверка выдачи/отказа нативного permission, GPS, фонового обновления, устаревания маркера на устройстве и визуального отображения карты требует iOS/Android development build и устройства/эмулятора. Через запущенный API и Socket.IO проверен основной двухаккаунтный сценарий, web и Android bundle собираются.

- Пункт 23: нативный экран на устройстве/эмуляторе здесь недоступен; двухаккаунтный пользовательский сценарий проверен через реальные REST и Socket.IO запросы, web/Android bundles и запуск web. После изменения permissions, членства или дружбы уже открытая лента может сохранять кэшированные карточки до обновления/возврата на экран/reconnect, хотя сервер сразу отказывает в доступе.

- Пункт 22: интерактивные нативные переходы и восстановление SecureStore после перезапуска требуют устройства/эмулятора. На web восстановление session после перезагрузки проверено. При offline logout сервер не может немедленно отозвать прежнюю session, хотя токены на устройстве очищаются.

- Жест удержания, нативная карта и фактическая доставка Expo push требуют устройства с development build; в текущем окружении проверены сборки web/Android, web-сервер и двухаккаунтный HTTP/Socket.IO flow. На web карта показывает координаты и время, а не нативные тайлы.

- Фоновые координаты требуют нативной development build и разрешений устройства: Expo Go/web не подтверждают этот сценарий. ОС может остановить доставку после force quit, при энергосбережении или отсутствии сети; история и локальная очередь точек не ведутся. При выключении без сети локальная отправка останавливается сразу, но серверная точка удалится только после успешного повторного выключения через настройки. Отзыв разрешения без сети также не может немедленно удалить уже опубликованную точку на сервере.

- Push требует физического iOS/Android устройства, нативной сборки с настроенными EAS project ID и push credentials; в Expo Go и web регистрация устройства недоступна. Реальную доставку и переход по нажатию невозможно проверить без такого устройства.
- Safe Walk использует только foreground location sharing; при закрытом приложении движения не отправляются. Web показывает список доступных точек вместо нативной карты.

- Dashboard отображает группы Family, которыми владеет текущий пользователь (так работает текущий group API). Другой участник может видеть друзей в собственной Family-группе, но не открывать чужую группу как общую.
- Нативные переходы и отображение карты требуют устройства/эмулятора; в текущем окружении выполнены Expo web/Android сборки, запуск web и ручной REST-сценарий. При большом числе членов семьи экран делает отдельные запросы статуса и heartbeat для каждого участника.

- Переход из Family Dashboard будет подключён при создании самого dashboard в пункте 17. Нативный экран требует проверки на устройстве/эмуляторе; доступный в окружении ручной сценарий выполнен через API.

- Устройство/эмулятор нужны для проверки нативного battery API и foreground lifecycle. Заряд может быть недоступен (null); фоновая активность вне приложения не считывается.

- На web вместо native-карты показывается список местоположений. Проверка жестов и тайлов iOS/Android требует устройства или эмулятора; для самостоятельной Android-сборки вне Expo Go нужен ключ Google Maps SDK. Отзыв privacy без обновления координат отражается при открытии карты, ручном обновлении или reconnect.

- Background tracking не используется; обновления приходят только при открытом приложении.

- При потере сети пропущенные realtime-события восстанавливаются обновлением ленты после reconnect; история событий не хранится.

- Запись просмотра требует сети во время открытия detail; при неуспехе отправки доступна кнопка повторной попытки.
- Android emulators and physical devices must set `EXPO_PUBLIC_API_URL` and backend `S3_PUBLIC_URL` to addresses reachable from the device.
- Avatar files are not resized or compressed beyond image-picker quality/crop settings.
- Search currently loads the first 20 results; pagination UI is outside пункт 4.
- Reactions в пункте 9 синхронизируются между клиентами после refresh/reopen; realtime `reaction:changed` относится к пункту 12.
- Comments синхронизируются между клиентами после refresh/reopen; realtime `comment:new` и `comment:deleted` относятся к пункту 12.
- Comment list intentionally has no pagination and comments cannot be edited in пункте 10.
- Offset pagination may shift when a new status is inserted between pages; the client removes duplicate IDs, while cursor pagination remains outside MVP scope.
- Protected status images use the current in-memory access token; an image request made exactly while that token expires may need the screen to re-render after the shared API client refreshes the session.

## Проверено

- Пункт 24: frontend `npm run typecheck`, Expo web/Android exports; web-сервер на 8124 отвечает 200. Backend typecheck/build, сервер 3324, `/health`, `/docs`, `/openapi.json` — 200. A/B/C через REST + Socket.IO: без согласия PUT получает 409, foreground публикует точку, B видит её и получает обновление маркера, C не видит, выключение удаляет точку и рассылает уведомление, старая ревизия отвергается; heartbeat показывает nullable battery и независимо скрывает поля после отзыва permissions. Запросы групп/участников/статусов, используемые Family/Activity, тоже проверены. БД/API не менялись.

- Пункт 23: `npm run typecheck`, Expo web и Android exports, web dev на 8123 (200); backend typecheck/build и запущенный API на 3323. На A/B/C вручную через REST и Socket.IO пройдены visibility/feed/edit/delete/reaction/comment/views, denied/blocked/deleted friendship/group membership, удалённый статус и reconnect. B получил ожидаемые события, посторонний C — ни одного; автор увидел только один просмотр B. Миграции и перегенерация OpenAPI не нужны: API не изменялся.

- Пункт 22: frontend `npm run typecheck`, Expo web и Android exports успешны; Expo web dev на 8122 отвечает 200. Через headless Chrome пройдены регистрация A, выход, повторный вход, изменение профиля, поиск B, отправка заявки, возвращение к друзьям после принятия, создание Family, добавление B и сохранение четырёх privacy switches; перезагрузка браузера сохранила session. Через HTTP на двух аккаунтах проверены refresh/logout, принятие заявки, friendship и запрет B на изменение группы. Нативный SecureStore/переходы требуют устройства/эмулятора.

- Пункт 21: mobile TypeScript, Expo web и Android exports успешны, Expo web dev на 8121 отвечает 200; типы сгенерированы из работающего `/openapi.json` на 3299. Через REST/Socket.IO проверены семейный получатель и посторонний, отсутствие точки, сохранённая точка, завершение, выключение sharing и block. Для нативного жеста и push требуется устройство.

- Пункт 20: mobile TypeScript, Expo web/iOS/Android exports прошли; web dev на 8120 отвечает 200. Expo config introspection подтверждает iOS location background mode и Android background location/foreground service permissions. Типы перегенерированы с runtime OpenAPI на 3260. Двухаккаунтный REST-flow режима/приватности/выключения подтверждён через API; реальный фон, отзыв системного разрешения, logout и перезапуск нативной задачи требуют физических/эмулируемых iOS/Android устройств (локальный Android emulator недоступен).

- Пункт 19: generated OpenAPI типы обновлены с backend 3250; frontend TypeScript, Expo web и Android export проходят, dev web на 8119 отдаёт 200. Через REST с тремя аккаунтами и Socket.IO пройдены создание, realtime B, защищённая точка и finish; C не видит сессию, выключение sharing скрывает координаты, блокировка скрывает детали. Push и нативная карта требуют физического устройства/эмулятора.

- Пункт 18: types перегенерированы с работающего API на 3240; frontend TypeScript, web и Android exports прошли; Expo web dev на 8118 отдаёт 200. Ручной двухаккаунтный REST-сценарий регистрации токена, friend request, accept, реакции и комментария пройден; фальшивый токен удалён после ответа Expo. Настоящая push-доставка на устройство не проверена.

- Пункт 17: `npm run typecheck`, Expo web/Android exports успешны, Expo web запущен на 8117 и отдаёт 200, backend на 3231 отдаёт `/health`, `/docs`, `/openapi.json` с кодом 200. Четыре аккаунта вручную проверены через API: у B видны status/activity/battery/location, у C — только status, у постороннего нет доступа к группе и координатам. Новых миграций/API нет, generated schema остаётся актуальной.

- Пункт 16: frontend `npm run typecheck`, web и Android exports успешны; Expo web dev запущен на 8116, backend — на 3230. Вручную через API с тремя аккаунтами проверены собственные данные, статус без heartbeat у участника, отсутствие данных у постороннего и heartbeat с зарядом без статуса после переключения permissions. `/health`, `/docs`, `/openapi.json` отвечают 200. Структура БД и API не менялись.

- Пункт 15: типы перегенерированы с работающего backend на 3220; REST-сценарий privacy с тремя аккаунтами пройден. TypeScript, Expo web/Android export проходят, Expo web dev на 8101 отвечает 200; нативный lifecycle требует устройства.

- Пункт 14: generated schema обновлена из runtime OpenAPI на 3216; `npm run typecheck`, `npx expo export --platform web`, `npx expo export --platform android` прошли; web dev-сервер на 8099 отдаёт 200. На API 3217 вручную пройден сценарий A/B/C через REST и Socket.IO: B получает обновление координат и удаление маркера, C ничего не получает, отзыв permission исключает B из ответов и событий. Нативный UI требует проверки на устройстве/эмуляторе.

- Пункт 13: OpenAPI types перегенерированы из запущенного API на 3215; `npm run typecheck`, `npx expo export --platform web` проходят (1615 модулей), Expo web dev server на 8099 отвечает 200. REST сценарий с тремя аккаунтами проверен вручную, включая включение/обновление/выключение и privacy revocation. Запрос нативного разрешения и GPS требуют проверки на реальном устройстве/эмуляторе.

- Пункт 12: frontend TypeScript и production web export проходят (1604 модуля); backend и клиентский Socket.IO transport проверены вручную с двумя авторизованными клиентами и посторонним аккаунтом.

- Generated types обновлены с запущенного API на `3212`; frontend `npm run typecheck` и `npx expo export --platform web` проходят (1574 модуля), dev-сервер Expo на `8098` отдаёт приложение.
- Трёхаккаунтный HTTP-сценарий по контракту экрана подтверждён: первое открытие B отражается у автора A, повторное не дублирует запись, открытие автором не учитывается; чужой список и доступ постороннего запрещены, блокировка скрывает зрителя.
- OpenAPI types regenerated from the running backend with all current profile, social, and group endpoints.
- `npm run typecheck`: passed with no TypeScript errors.
- `npx expo-doctor`: 18/18 checks passed, no issues detected.
- `npx expo export --platform web`: passed; production bundle exported to `dist`.
- Generated types refreshed from the verified backend process on port `3201`.
- The complete two-account REST flow used by these screens was manually verified through unblock.
- The group REST flow was manually verified with three accounts: create, add/list/remove/re-add a friend, rename/delete, ownership masking, and non-friend rejection.
- Expo web development server starts on port `8091`, serves the app shell, and the production export bundles all 1542 modules.
- OpenAPI types regenerated from the updated runtime backend schema; group permission fields and PATCH body are used by handwritten API code without duplicate DTOs.
- Frontend TypeScript check passes after adding the privacy route, Effector flow and switch form.
- `npx expo-doctor` passes all 18 checks; web production export bundles the updated app successfully, and the Expo web development server starts on port `8092` against the verified API.
- OpenAPI types regenerated from the item-7 backend on port `3203`; handwritten status API types derive from generated `paths`.
- Frontend TypeScript check and Expo Doctor (18/18) pass; web production export bundles 1560 modules successfully.
- The three-account backend flow used by the screens was manually verified: image status create/read, group visibility, outsider and non-owner denial, live permission revocation, edit/remove image, list and delete.
- OpenAPI types regenerated from the item-8 backend on port `3204`; frontend feed API and card types use the generated `/feed` operation.
- Frontend TypeScript check and Expo Doctor (18/18) pass; web production export bundles 1559 modules successfully.
- Three-account feed flow verified against the running API: owner/member visibility, hidden outsider, direct status denial, author/count fields, and two-page pagination.
- OpenAPI types regenerated from the item-9 backend on port `3205`; handwritten reaction API and feed state use the generated operation types.
- Frontend TypeScript check and web production export pass; export bundles 1565 modules successfully.
- Expo web development server starts on port `8096` against the final item-9 API and serves the application shell.
- Three-account reaction flow verified against the running API: `HEART`, replacement with `FIRE` at stable count, owner list visibility, viewer/owner feed summaries, outsider denial and deletion.
- `npx expo-doctor` completed 17/18 checks; only existing Expo SDK patch-version drift remains (`expo`, `expo-image-picker`, `expo-linking`, `expo-router` each one patch behind the latest SDK recommendation).
- OpenAPI types regenerated from the item-10 backend on port `3207`; handwritten comment API types derive only from generated operations.
- Three-account REST flow verified against the running API: add/list, owner and commenter feed count, outsider denial, non-author deletion denial, own deletion and block privacy.
- Frontend TypeScript check and production web export pass; the export bundles 1571 modules successfully, and Expo web starts on port `8097` against the item-10 API and serves the app shell.
- `npx expo-doctor` passes 17/18 checks; the only remaining warning is the existing one-patch SDK drift for `expo`, `expo-image-picker`, `expo-linking`, and `expo-router`.

## Следующий пункт

Пункт 24 завершён. Следующий по плану — пункт 25; в рамках текущей работы не начат.
