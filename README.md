# scantap.review

Веб-платформа, движок динамических NFC/QR-редиректов и встроенный векторный препресc-редактор табличек для типографии (совместимость со старым CorelDRAW X4/X5).

## Стек

- **Framework:** Next.js 16 (App Router, TypeScript, чистый Node.js SSR без `middleware.ts`/`proxy.ts`)
- **Стили:** Tailwind CSS v4 (публичный сайт в дизайн-системе Dovetail `#0a0a0a` / `#141414` / `#6798ff`, мультиязычность `RU / RO / EN`)
- **База данных:** PostgreSQL (Neon / Vercel Marketplace Postgres / Supabase / Prisma Postgres) + Drizzle ORM
- **Векторный экспорт:** `qrcode` (чистые векторные пути), `opentype.js` (шрифты в кривые / Outlines), `pdf-lib` (PDF 1.4 в миллиметрах, формат `60×60 мм` квадрат / круг Ø60 мм + Google & TripAdvisor), `jszip` (массовый экспорт и раскладка на лист)

## Переменные окружения (Vercel и локальный запуск)

Скопируйте `.env.example` в `.env.local` для локальной разработки и добавьте те же переменные в настройках проекта на Vercel (**Settings → Environment Variables**):

| Переменная | Обязательна | Назначение |
| --- | --- | --- |
| `DATABASE_URL` | Да | Строка подключения к PostgreSQL (Neon, Supabase, Prisma Postgres). При наличии также поддерживается `DATABASE_URL_POOLED`. |
| `ADMIN_SECRET_PATH` | Да | Секретный URL-префикс админ-панели (например, `studio-k9x4m2p8q7v1z5`). Без этой переменной админ-панель и вход полностью отключены (`404`). |
| `ADMIN_USERNAME` | Нет | Опциональный логин (никнейм) администратора. Если не задан, вход на `/${ADMIN_SECRET_PATH}/login` работает только по единому код-паролю. |
| `ADMIN_PASSWORD` | Да* | Пароль администратора (*если не задан `ADMIN_PASSWORD_HASH`). |
| `ADMIN_PASSWORD_HASH` | Нет | Опциональный `scrypt`-хеш пароля формата `scrypt:<salt>:<hex>`. Если задан, используется вместо `ADMIN_PASSWORD`. |
| `SESSION_SECRET` | Да | Случайная строка (от 32 символов) для подписи `HttpOnly` cookie устройства и крипто-хэширования IP. Генерация: `openssl rand -hex 32`. |
| `NEXT_PUBLIC_SITE_URL` | Нет | Канонический домен для генерации QR/NFC-ссылок (по умолчанию `https://scantap.review`). |
| `TELEGRAM_BOT_TOKEN` | Нет | Токен Telegram-бота для уведомлений о новых заказах из корзины (при отсутствии используется безопасная заглушка с логированием). |
| `TELEGRAM_CHAT_ID` | Нет | ID чата / канала Telegram для отправки деталей заказа (при отсутствии тихо пропускается). |

Генерация `ADMIN_PASSWORD_HASH`:

```bash
node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex');console.log('scrypt:'+s+':'+c.scryptSync(process.argv[1],s,64).toString('hex'))" "ваш-сложный-пароль"
```

> **Важно:** никогда не добавляйте реальные пароли, токены или `.env*` файлы в Git.

## Локальный запуск и миграция БД

1. Установите зависимости:

```bash
npm install
```

2. Создайте `.env.local` на основе `.env.example` и укажите все переменные.

3. Примените схему базы данных к PostgreSQL (создадутся `venues`, `plaques`, `auth_lockouts`, `auth_audit_logs`, `admin_sessions`):

```bash
# Быстрое применение схемы через drizzle-kit:
npx dotenv -e .env.local -- npm run db:push

# Либо запуск сгенерированных SQL-миграций из папки drizzle/:
npx dotenv -e .env.local -- npm run db:migrate
```

4. Запустите dev-сервер:

```bash
npm run dev
```

## Деплой на Vercel

1. Подключите GitHub-репозиторий `cernaloid-ux/scantap.review` к проекту в Vercel (Framework Preset: `Next.js`, Root Directory: `.`).
2. Подключите PostgreSQL (например, **Neon Postgres** из Vercel Marketplace) — Vercel автоматически добавит `DATABASE_URL`.
3. В **Environment Variables** добавьте `ADMIN_SECRET_PATH`, `ADMIN_PASSWORD` (или `ADMIN_PASSWORD_HASH`), `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL=https://scantap.review` (и опционально `ADMIN_USERNAME`).
4. Выполните миграцию схемы БД (`npm run db:push` или `npm run db:migrate`).

## Маршруты и безопасность

- `/` и публичный магазин (`/catalog`, `/google-reviews`, `/tripadvisor`, `/how-it-works`, `/pricing`, `/industries`, `/cases`, `/blog`, `/blog/[articleSlug]`, `/faq`, `/contacts`, `/cart`) — публичный мультиязычный сайт `RU / RO / EN` (без ссылок на админку)
- `/admin`, `/login`, `/dashboard`, `/wp-admin` — всегда возвращают **404**
- `/${ADMIN_SECRET_PATH}/login` — скрытая страница входа (код-пароль и опциональный логин, защита от брутфорса в PostgreSQL: 3 ошибки → 1 час, 6 → 2 часа, 9+ → 24 часа, HTTP `429` + `Retry-After`)
- `/${ADMIN_SECRET_PATH}` — список заведений и создание партий QR/NFC
- `/${ADMIN_SECRET_PATH}/venues/[id]` — настройки заведения, ссылки для NFC и встроенный редактор таблички
- `/${ADMIN_SECRET_PATH}/editor` — автономный векторный конструктор
- `/${ADMIN_SECRET_PATH}/security` — активные сессии (отзыв всех остальных сессий), текущие блокировки и журнал попыток входа
- `GET /[slug]` и `GET /[slug]/[code]` — быстрый HTTP `307 Temporary Redirect` без кэширования с атомарным подсчётом сканирований
