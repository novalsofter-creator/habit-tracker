# REST API — справочник

Базовый URL: `http://127.0.0.1:4000/api`

Все ответы — JSON (кроме CSV). Защищённые эндпоинты требуют заголовок:

```
Authorization: Bearer <JWT>
```

Единый формат ошибки:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте введённые данные",
    "details": [{ "path": "email", "message": "Некорректный email" }]
  }
}
```

| Код | Значение |
|-----|----------|
| 400 | Некорректные данные / недопустимая операция |
| 401 | Нет токена, токен истёк или неверные учётные данные |
| 403 | Запрещено (например, CORS origin) |
| 404 | Ресурс не найден (в т.ч. чужая привычка) |
| 409 | Конфликт (email уже занят) |
| 429 | Слишком много запросов (rate limit) |
| 500 | Внутренняя ошибка сервера |

Общие коды ошибок: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR`, `CORS_FORBIDDEN`.

---

## Health

### GET /api/health

Проверка доступности сервера. Без авторизации.

**Ответ 200**

```json
{ "status": "ok", "timestamp": "2026-12-13T18:00:00.000Z" }
```

---

## Аутентификация

### POST /api/auth/register

Создаёт пользователя и сразу выдаёт токен.

**Тело**

```json
{
  "name": "Иван Петров",
  "email": "ivan@example.com",
  "password": "secret123"
}
```

Ограничения: `name` 2–50 символов, корректный `email`, `password` 6–72 символа.

**Ответ 201**

```json
{
  "user": {
    "id": "clx1a2b3c4d5e6f7g8h9i0j1",
    "name": "Иван Петров",
    "email": "ivan@example.com",
    "role": "USER",
    "createdAt": "2026-12-13T18:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Ошибки**
- `400 VALIDATION_ERROR` — неверный формат полей.
- `409 CONFLICT` — email уже зарегистрирован.
- `429 RATE_LIMITED` — более 20 попыток за 15 минут.

---

### POST /api/auth/login

**Тело**

```json
{ "email": "demo@habit.app", "password": "demo1234" }
```

**Ответ 200** — как у регистрации (`user` + `token`).

**Ошибки**
- `400 VALIDATION_ERROR`
- `401 UNAUTHORIZED` — «Неверный email или пароль» (одинаково для обоих случаев).
- `429 RATE_LIMITED`

---

### GET /api/auth/me 🔒

Возвращает текущего пользователя. Используется для восстановления сессии.

**Ответ 200**

```json
{
  "user": {
    "id": "clx1a2b3c4d5e6f7g8h9i0j1",
    "name": "Демо Пользователь",
    "email": "demo@habit.app",
    "createdAt": "2026-09-15T00:00:00.000Z"
  }
}
```

**Ошибки**: `401 UNAUTHORIZED`.

---

## Привычки 🔒

Все эндпоинты требуют авторизации. Привычка другого пользователя недоступна — вернётся `404`.

### Модель привычки в ответах

```json
{
  "id": "cmxm5vbc90002n4q419h6niar",
  "userId": "clx1a2b3c4d5e6f7g8h9i0j1",
  "title": "Пить воду",
  "description": "8 стаканов воды в течение дня",
  "emoji": "💧",
  "color": "#0ea5e9",
  "frequency": "DAILY",
  "targetDays": null,
  "goal": 8,
  "isArchived": false,
  "createdAt": "2026-09-15T00:00:00.000Z",
  "completedToday": true,
  "scheduledToday": true,
  "currentStreak": 46,
  "totalCompleted": 86
}
```

`frequency`: `DAILY` (каждый день) или `CUSTOM` (дни из `targetDays`).
`targetDays`: строка ISO-дней недели через запятую, `1` = понедельник … `7` = воскресенье.

---

### GET /api/habits

**Query**

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|--------------|----------|
| `includeArchived` | `true` \| `false` | `false` | Включить архивные привычки |

**Ответ 200**

```json
{
  "habits": [
    {
      "id": "cmxm5vbc90002n4q419h6niar",
      "title": "Пить воду",
      "emoji": "💧",
      "color": "#0ea5e9",
      "frequency": "DAILY",
      "targetDays": null,
      "goal": 8,
      "isArchived": false,
      "description": "8 стаканов воды в течение дня",
      "createdAt": "2026-09-15T00:00:00.000Z",
      "completedToday": true,
      "scheduledToday": true,
      "currentStreak": 46,
      "totalCompleted": 86,
      "userId": "clx1a2b3c4d5e6f7g8h9i0j1"
    }
  ]
}
```

**Ошибки**: `400`, `401`.

---

### POST /api/habits

**Тело**

```json
{
  "title": "Медитация",
  "description": "10 минут утром",
  "emoji": "🧘",
  "color": "#10b981",
  "frequency": "CUSTOM",
  "targetDays": "1,3,5",
  "goal": 10
}
```

| Поле | Обязательно | Ограничения |
|------|-------------|-------------|
| `title` | да | 2–60 символов |
| `description` | нет | до 280 символов |
| `emoji` | нет | 1–8 символов, по умолчанию `✅` |
| `color` | нет | `#RRGGBB`, по умолчанию `#6366f1` |
| `frequency` | нет | `DAILY` \| `CUSTOM`, по умолчанию `DAILY` |
| `targetDays` | для `CUSTOM` | `"1,3,5"` (1–7 без повторов) |
| `goal` | нет | целое 1–100 |

**Ответ 201** — `{ "habit": { ... } }`

**Ошибки**
- `400 VALIDATION_ERROR` — например, `CUSTOM` без `targetDays`.
- `401 UNAUTHORIZED`

---

### GET /api/habits/:id

**Ответ 200** — `{ "habit": { ... } }`

**Ошибки**: `401`, `404 NOT_FOUND`.

---

### PUT /api/habits/:id

Обновляет переданные поля (частичное обновление разрешено).

**Тело** — те же поля, что при создании, любое подмножество.

```json
{ "title": "Пить 2 литра воды", "goal": 10 }
```

Если `frequency` меняется на `DAILY`, `targetDays` очищается автоматически.

**Ответ 200** — `{ "habit": { ... } }`

**Ошибки**: `400`, `401`, `404`.

---

### DELETE /api/habits/:id

Удаляет привычку и все её отметки (каскад).

**Ответ 200**

```json
{ "message": "Привычка удалена", "id": "cmxm5vbc90002n4q419h6niar" }
```

**Ошибки**: `401`, `404`.

---

### PATCH /api/habits/:id/archive

**Тело**

```json
{ "isArchived": true }
```

`isArchived` по умолчанию `true`. Передайте `false`, чтобы вернуть привычку из архива.

**Ответ 200** — `{ "habit": { ... } }`

**Ошибки**: `401`, `404`.

---

### POST /api/habits/:id/toggle

Ставит или снимает отметку за день. Если отметка есть — удаляется, если нет — создаётся.

**Тело** (всё необязательно)

```json
{ "date": "2026-12-10" }
```

- `date` — `YYYY-MM-DD`, по умолчанию сегодня.
- `completed` — явно задать состояние (`true` / `false`); без поля поведение — переключение.

Нельзя отметить будущий день или день до создания привычки — `400`.

**Ответ 200**

```json
{
  "habitId": "cmxm5vbc90002n4q419h6niar",
  "date": "2026-12-13",
  "completed": true,
  "currentStreak": 46
}
```

**Ошибки**
- `400 BAD_REQUEST` — «Нельзя отметить будущий день» / «Неверная дата».
- `401`, `404`.

---

### GET /api/habits/:id/logs

Отметки привычки — для календаря.

**Query**

| Параметр | Описание |
|----------|----------|
| `from` | `YYYY-MM-DD`, начало периода (необязательно) |
| `to` | `YYYY-MM-DD`, конец периода (необязательно) |

**Ответ 200**

```json
{
  "logs": [
    { "date": "2026-12-10", "completed": true },
    { "date": "2026-12-11", "completed": true }
  ]
}
```

**Ошибки**: `400`, `401`, `404`.

---

## Статистика 🔒

### GET /api/stats/overview

Общие метрики, глобальные стрики и статистика по каждой привычке (окно — последние 30 дней для процентов).

**Ответ 200**

```json
{
  "currentStreak": 90,
  "bestStreak": 90,
  "completionRate": 83,
  "totalCompletions": 296,
  "activeHabits": 5,
  "today": { "date": "2026-12-13", "scheduled": 3, "completed": 3, "rate": 100 },
  "habits": [
    {
      "id": "cmxm5vbc90002n4q419h6niar",
      "title": "Пить воду",
      "emoji": "💧",
      "color": "#0ea5e9",
      "frequency": "DAILY",
      "targetDays": null,
      "isArchived": false,
      "totalCompleted": 86,
      "currentStreak": 46,
      "bestStreak": 46,
      "completionRate": 100,
      "scheduledToday": true,
      "completedToday": true
    }
  ]
}
```

- `currentStreak` — дни подряд, когда выполнена хотя бы одна привычка.
- `completionRate` — % выполненных из запланированных за 30 дней.
- `habits[].completionRate` — по конкретной привычке за 30 дней.

**Ошибки**: `401`.

---

### GET /api/stats/chart?range=7|30|90

Данные для линейного графика.

**Query**: `range` — `7`, `30` (по умолчанию) или `90`.

**Ответ 200**

```json
{
  "range": 7,
  "points": [
    { "date": "2026-12-07", "label": "07.12", "scheduled": 5, "completed": 5, "rate": 100 },
    { "date": "2026-12-08", "label": "08.12", "scheduled": 4, "completed": 4, "rate": 100 },
    { "date": "2026-12-09", "label": "09.12", "scheduled": 5, "completed": 4, "rate": 80 }
  ]
}
```

**Ошибки**: `400 VALIDATION_ERROR` (range не из списка), `401`.

---

### GET /api/stats/weekdays

Выполнение по дням недели за последние 90 дней.

**Ответ 200**

```json
{
  "weekdays": [
    { "weekday": 1, "label": "Пн", "scheduled": 60, "completed": 48, "rate": 80 },
    { "weekday": 2, "label": "Вт", "scheduled": 52, "completed": 45, "rate": 87 }
  ]
}
```

**Ошибки**: `401`.

---

### GET /api/stats/heatmap

Активность за последние 365 дней (включая дни с нулём).

**Ответ 200**

```json
{
  "days": [
    { "date": "2025-12-14", "count": 0 },
    { "date": "2026-12-13", "count": 3 }
  ],
  "max": 5,
  "total": 296
}
```

**Ошибки**: `401`.

---

### GET /api/stats/achievements

Список бейджей и статус разблокировки.

**Ответ 200**

```json
{
  "totalCompletions": 296,
  "bestStreak": 90,
  "todayActive": true,
  "correctToday": 100,
  "achievements": [
    { "key": "first", "icon": "🌱", "title": "Первый шаг", "description": "Отметить первую привычку", "unlocked": true },
    { "key": "streak7", "icon": "🔥", "title": "7 дней подряд", "description": "Неделя без пропусков", "unlocked": true },
    { "key": "perfectWeek", "icon": "⭐", "title": "Идеальная неделя", "description": "7 дней по 100%", "unlocked": false }
  ],
  "unlockedCount": 5,
  "totalCount": 6
}
```

**Ошибки**: `401`.

---

### GET /api/stats/export

CSV со всеми отметками. Заголовки ответа:

```
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="habit-tracker-2026-12-13.csv"
```

Тело (с BOM `\uFEFF` для Excel):

```csv
date,habit,emoji,status
2026-09-15,Пить воду,💧,completed
2026-09-15,Медитация,🧘,completed
```

**Ошибки**: `401`.

---

## Администратор

Все эндпоинты раздела требуют заголовок `Authorization: Bearer <JWT>`
и роль `ADMIN`. Если роль другая — ответ `403 FORBIDDEN`.
Роль хранится в таблице `User` (`role`: `USER` или `ADMIN`).

### GET /api/admin/overview

Сводка по всей системе.

**Ответ 200**

```json
{ "users": 12, "admins": 1, "habits": 34, "completions": 1840 }
```

**Ошибки**: `401`, `403`.

---

### GET /api/admin/users

Список всех пользователей с активностью.

**Ответ 200**

```json
{
  "users": [
    {
      "id": "clx1a2b3c4d5e6f7g8h9i0j1",
      "name": "Демо Пользователь",
      "email": "demo@habit.app",
      "role": "USER",
      "createdAt": "2026-09-14T10:00:00.000Z",
      "habitsCount": 5,
      "completionsCount": 296
    }
  ]
}
```

**Ошибки**: `401`, `403`.

---

### PATCH /api/admin/users/:id/role

Меняет роль пользователя.

**Тело**

```json
{ "role": "ADMIN" }
```

**Ответ 200**

```json
{
  "user": {
    "id": "clx1a2b3c4d5e6f7g8h9i0j1",
    "name": "Иван Петров",
    "email": "ivan@example.com",
    "role": "ADMIN",
    "createdAt": "2026-12-13T18:00:00.000Z"
  }
}
```

**Ошибки**: `400 VALIDATION_ERROR` (роль не `USER`/`ADMIN`), `400` (снять роль с себя), `401`, `403`, `404`.

---

### DELETE /api/admin/users/:id

Удаляет пользователя. Привычки и отметки удаляются каскадом.

**Ответ 200**

```json
{ "message": "Пользователь удалён", "id": "clx1a2b3c4d5e6f7g8h9i0j1" }
```

**Ошибки**: `400` (удалить себя), `401`, `403`, `404`.

---

## Алгоритм стрика

Код: `server/src/services/streak.service.js`.

1. Идём от сегодняшнего дня назад.
2. Дни, когда привычка не запланирована (`CUSTOM`), пропускаем — они не рвут серию.
3. Запланированный и выполненный день → `streak += 1`.
4. Запланированный и невыполненный **прошлый** день → серия закончена.
5. Если сегодня ещё не отмечено — серия не рвётся: у пользователя есть время до конца дня.

Лучший стрик считается проходом по всем дням от даты создания привычки до сегодня с подсчётом максимальной серии.
