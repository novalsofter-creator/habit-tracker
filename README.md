# 🌱 Habit Tracker — трекер привычек с графиками прогресса

Учебный fullstack-проект для предмета **«Frontend и Backend разработка»**.
Пользователь регистрируется, создаёт привычки, ежедневно отмечает выполнение и видит
прогресс на интерактивных графиках, в стриках (сериях дней) и достижениях.

![Страница статистики](docs/screenshots/statistics.png)

---

## Содержание

1. [Возможности](#возможности)
2. [Технологический стек](#технологический-стек)
3. [Архитектура](#архитектура)
4. [Структура проекта](#структура-проекта)
5. [Быстрый старт](#быстрый-старт)
6. [Переменные окружения](#переменные-окружения)
7. [REST API](#rest-api)
8. [Схема базы данных и ER-диаграмма](#схема-базы-данных-и-er-диаграмма)
9. [Тесты](#тесты)
10. [Безопасность](#безопасность)
11. [Скриншоты](#скриншоты)
12. [Документация для защиты](#документация-для-защиты)

---

## Возможности

### Аутентификация
- Регистрация (имя, email, пароль) и вход.
- JWT access-token (7 дней), пароли — bcrypt-хеш.
- Защищённые маршруты на клиенте (`ProtectedRoute`) и на сервере (`requireAuth`).
- Автоматическое восстановление сессии при перезагрузке страницы.
- Выход из аккаунта, обработка истёкшего токена (401 → выход).

### Привычки
- CRUD: название, описание, эмодзи, цвет, частота (ежедневно / выбранные дни недели), цель на день.
- Архивация и возврат из архива.
- Список «Активные / Архив».

### Ежедневные отметки
- Экран «Сегодня» — только привычки, запланированные на текущий день.
- Отметка и снятие отметки одним кликом, оптимистичное обновление UI.
- Отметка прошлых дней через календарь привычки.
- Анимация «салют» и пульс при выполнении.

### Статистика
- Карточки метрик: текущий стрик, лучший стрик, % выполнения, всего выполнений.
- Линейный график % выполнения по дням с переключением 7 / 30 / 90 дней.
- Столбчатая диаграмма выполнения по дням недели (90 дней).
- Кольцевая диаграмма распределения выполнений по привычкам.
- Тепловая карта активности за год (стиль GitHub contributions).
- Прогресс-бары по каждой привычке.

### Дополнительно
- Тёмная и светлая темы с сохранением выбора.
- Достижения-бейджи: 7 дней подряд, 30 дней подряд, 100 выполнений, идеальная неделя и др.
- Мотивационная цитата дня на дашборде и лендинге.
- Экспорт всех отметок в CSV (с BOM для Excel).
- Адаптивность: мобильная нижняя навигация, планшет, ПК.
- Skeleton-загрузка, toast-уведомления, пустые состояния, модальные окна, `aria`-атрибуты и фокус с клавиатуры.

---

## Технологический стек

| Слой | Технологии |
|------|------------|
| Frontend | React 18, Vite 6, React Router 6, Tailwind CSS 3, Chart.js 4 + react-chartjs-2, Axios, Context API, Framer Motion |
| Backend | Node.js, Express 4, Prisma ORM 6, SQLite, JWT (jsonwebtoken), bcryptjs, Zod |
| Безопасность | helmet, CORS whitelist, express-rate-limit, валидация Zod, bcrypt, `.env` |
| Тесты | Jest + Supertest (unit + интеграционные) |
| Инструменты | nodemon, concurrently, ESLint-дружелюбный стиль кода |

---

## Архитектура

Клиент-серверная архитектура, слоистая структура на бэкенде:

```
React SPA (Vite)
   │  axios + JWT в заголовке Authorization
   ▼
Express (app.js)
   ├── middleware: helmet → cors → json → rate-limit → requireAuth → validate(zod)
   ├── routes        — только маршрутизация (/api/...)
   ├── controllers   — разбор req/res, без бизнес-логики
   ├── services      — бизнес-логика (auth, habits, stats, streak)
   └── prisma        — доступ к данным через ORM
   ▼
SQLite (server/prisma/dev.db)
```

- **routes → controllers → services** — без «спагетти»: контроллеры тонкие, сервисы не знают про Express.
- **Расчёт стриков** вынесен в `services/streak.service.js` и написан «чистыми» функциями — легко тестировать.
- **Ошибки** централизованы в `middleware/errorHandler.js` и всегда возвращают единый JSON-формат.
- **Состояние на клиенте**: `AuthContext` (пользователь + токен), `ThemeContext` (тема), `ToastContext` (уведомления). Данные страниц — в хуках `useHabits`, `useStatistics`.

---

## Структура проекта

```
habit-tracker/
├── package.json                 # скрипты запуска всего проекта
├── README.md
├── docs/
│   ├── API.md                   # подробная документация API
│   ├── DEFENSE.md               # материалы для защиты проекта
│   └── screenshots/
├── client/                      # React + Vite
│   ├── index.html
│   ├── vite.config.js           # прокси /api → http://127.0.0.1:4000
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx              # маршруты
│       ├── index.css            # Tailwind + базовые классы
│       ├── api/
│       │   └── client.js        # axios-инстанс, интерсепторы, скачивание CSV
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   ├── ThemeContext.jsx
│       │   └── ToastContext.jsx
│       ├── hooks/
│       │   ├── useHabits.js
│       │   └── useStatistics.js
│       ├── utils/
│       │   ├── cn.js
│       │   ├── date.js
│       │   └── quotes.js
│       ├── components/
│       │   ├── layout/          # AppLayout, Navbar, MobileNav, AuthLayout, ProtectedRoute
│       │   ├── ui/              # Button, Card, Modal, Icons, Skeleton, EmptyState, ...
│       │   ├── habits/          # HabitRow, HabitCard, HabitFormModal, HabitCalendarModal, ConfettiBurst
│       │   └── stats/           # графики, Heatmap, Achievements, chartSetup
│       └── pages/               # Landing, Login, Register, Dashboard, Habits, Statistics, Settings, NotFound
└── server/                      # Express + Prisma
    ├── .env.example
    ├── jest.config.js
    ├── prisma/
    │   ├── schema.prisma
    │   ├── seed.js              # демо-данные за 90 дней
    │   └── dev.db               # создаётся при db push (в .gitignore)
    ├── src/
    │   ├── server.js            # запуск сервера, graceful shutdown
    │   ├── app.js               # express-приложение, middleware
    │   ├── lib/prisma.js
    │   ├── routes/              # auth, habits, stats, index
    │   ├── controllers/         # auth, habit, stats
    │   ├── services/            # auth, habit, stats, streak
    │   ├── middleware/          # auth, validate, errorHandler, rateLimiters
    │   ├── validators/          # zod-схемы
    │   └── utils/               # ApiError, asyncHandler, date
    └── tests/
        ├── setupEnv.js
        ├── globalSetup.js
        ├── streak.test.js       # unit-тесты стриков
        └── auth.test.js         # интеграционные тесты auth/habits/stats
```

---

## Быстрый старт

Требуется **Node.js 18+** (проверено на Node 26) и npm.

```bash
# 1. Установить зависимости бэкенда и фронтенда
npm install
npm run install:all

# 2. Создать .env и применить схему БД + seed
cd server
cp .env.example .env
cd ..
npm run db:setup        # prisma generate + db push + seed

# 3. Запустить оба dev-сервера одной командой
npm run dev
```

Откройте **http://localhost:5173**

- API: http://127.0.0.1:4000
- Проверка здоровья: http://127.0.0.1:4000/api/health

Альтернатива — два терминала:

```bash
npm run dev:server      # Express на :4000
npm run dev:client      # Vite на :5173
```

### Демо-аккаунт

| Email | Пароль |
|-------|--------|
| `demo@habit.app` | `demo1234` |

Seed создаёт 5 привычек и ~296 отметок за последние 90 дней — графики сразу выглядят наполненными.
На странице входа есть кнопка **«Войти в демо-аккаунт»**.

### Полезные команды

```bash
npm run build           # production-сборка клиента (client/dist)
npm run test            # Jest + Supertest
cd server && npm run db:seed   # пересоздать демо-данные
cd server && npm run db:push   # применить изменения схемы
```

---

## Переменные окружения

`server/.env.example`:

```dotenv
PORT=4000
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
DATABASE_URL="file:./dev.db"
JWT_SECRET=change-me-to-a-long-random-string
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Клиент по умолчанию обращается к относительному `/api` (Vite проксирует на :4000).
Для другого адреса API задайте `VITE_API_URL` в `client/.env` (см. `client/.env.example`).

---

## REST API

Полная документация с примерами: **[docs/API.md](docs/API.md)**.

| Метод | URL | Назначение |
|-------|-----|-----------|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход, выдача JWT |
| GET | `/api/auth/me` | Текущий пользователь 🔒 |
| GET | `/api/habits` | Список привычек 🔒 |
| POST | `/api/habits` | Создать привычку 🔒 |
| GET | `/api/habits/:id` | Одна привычка 🔒 |
| PUT | `/api/habits/:id` | Обновить привычку 🔒 |
| DELETE | `/api/habits/:id` | Удалить привычку 🔒 |
| PATCH | `/api/habits/:id/archive` | Архивировать / вернуть 🔒 |
| POST | `/api/habits/:id/toggle` | Отметить/снять день 🔒 |
| GET | `/api/habits/:id/logs` | Отметки привычки за период 🔒 |
| GET | `/api/stats/overview` | Метрики и стрики 🔒 |
| GET | `/api/stats/chart?range=7\|30\|90` | Данные линейного графика 🔒 |
| GET | `/api/stats/weekdays` | Данные по дням недели 🔒 |
| GET | `/api/stats/heatmap` | Тепловая карта за год 🔒 |
| GET | `/api/stats/achievements` | Бейджи 🔒 |
| GET | `/api/stats/export` | CSV-экспорт 🔒 |

🔒 — нужен заголовок `Authorization: Bearer <token>`.

Формат ошибки:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте введённые данные",
    "details": [{ "path": "password", "message": "Пароль должен быть не короче 6 символов" }]
  }
}
```

---

## Схема базы данных и ER-диаграмма

Модели (Prisma, SQLite):

- **User** — `id`, `name`, `email` (unique), `passwordHash`, `createdAt`.
- **Habit** — `id`, `userId`, `title`, `description`, `emoji`, `color`, `frequency` (`DAILY` / `CUSTOM`), `targetDays` (`"1,3,5"` — ISO-дни недели), `goal`, `isArchived`, `createdAt`.
- **HabitLog** — `id`, `habitId`, `date`, `completed`, `createdAt`; уникальный индекс `(habitId, date)`.

Связи: `User 1—N Habit` (каскадное удаление), `Habit 1—N HabitLog` (каскадное удаление).
Дата отметки хранится как UTC-полночь — так уникальность «одна отметка на день» работает стабильно.

```mermaid
erDiagram
    USER ||--o{ HABIT : "создаёт"
    HABIT ||--o{ HABIT_LOG : "имеет отметки"

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        datetime createdAt
    }

    HABIT {
        string id PK
        string userId FK
        string title
        string description
        string emoji
        string color
        string frequency "DAILY | CUSTOM"
        string targetDays "например 1,3,5"
        int goal
        boolean isArchived
        datetime createdAt
    }

    HABIT_LOG {
        string id PK
        string habitId FK
        datetime date
        boolean completed
        datetime createdAt
    }
```

> Уникальный составной индекс: `@@unique([habitId, date])` — одна запись на привычку в день.
> Индексы: `Habit.userId`, `HabitLog.date`.

---

## Тесты

```bash
npm test
# или
cd server && npm test
```

- `tests/streak.test.js` — unit-тесты: текущий стрик, «сегодня ещё не отмечено», пропуск дня, расписание `CUSTOM`, лучший стрик.
- `tests/auth.test.js` — интеграционные (Supertest): регистрация, дубликат email, валидация, вход, `/me`, доступ без токена, CRUD привычки, toggle, будущая дата, доступ к чужой привычке, статистика.

Тестовая БД — отдельный файл `server/prisma/test.db`, создаётся автоматически в `globalSetup`.

Результат на момент сдачи: **22 теста, все проходят**.

---

## Безопасность

| Угроза | Мера |
|--------|------|
| SQL-инъекции | Prisma ORM: только параметризованные запросы |
| XSS | React экранирует вывод; нет `dangerouslySetInnerHTML`; helmet + CSP |
| Brute-force | `express-rate-limit`: 20 попыток входа за 15 минут, общий лимит на API |
| Пароли | bcrypt (10 раундов), в ответах API `passwordHash` отсутствует |
| Подделка токена | JWT подписан секретом из `.env`, срок жизни 7 дней |
| Чужие данные | каждая операция проверяет `userId` привычки |
| Секреты | только `.env` (в `.gitignore`), в репозитории `.env.example` |
| Тяжёлые запросы | `express.json({ limit: '100kb' })` |
| Ошибки | стек не уходит клиенту, логируется только на сервере |

**JWT и хранение:** токен хранится в `localStorage` и передаётся в `Authorization`.
Это простой и понятный для учебного проекта вариант; для продакшена лучше
`httpOnly` Secure cookie + CSRF-защита (подробнее — в `docs/DEFENSE.md`).

---

## Скриншоты

| Дашборд | Статистика |
|---------|------------|
| ![Дашборд](docs/screenshots/dashboard.png) | ![Статистика](docs/screenshots/statistics.png) |

Тёмная тема: ![Статистика в тёмной теме](docs/screenshots/statistics-dark.png)

> Лендинг, вход, список привычек и календарь — по аналогии; добавьте свои скриншоты в `docs/screenshots/`.

---

## Документация для защиты

- **[docs/API.md](docs/API.md)** — каждый эндпоинт: метод, URL, тело, ответ, ошибки.
- **[docs/DEFENSE.md](docs/DEFENSE.md)** — краткое описание архитектуры, ответы на 10 вероятных вопросов преподавателя, идеи развития проекта.

---

## Лицензия

Учебный проект. Свободно используйте код в образовательных целях.
