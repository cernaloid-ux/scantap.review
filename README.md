# scantap.review

Веб-платформа, движок динамических NFC/QR-редиректов и встроенный векторный препресc-редактор табличек для типографии (совместимость со старым CorelDRAW X4/X5).

## Стек

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Стили:** Tailwind CSS v4 (дизайн-система Index)
- **База данных:** PostgreSQL (Neon / Vercel Marketplace Postgres / Supabase / Prisma Postgres) + Drizzle ORM
- **Векторный экспорт:** `qrcode` (чистые векторные пути), `opentype.js` (шрифты в кривые / Outlines), `pdf-lib` (PDF 1.4 в миллиметрах), `jszip` (массовый экспорт и раскладка на лист)

## Переменные окружения (Vercel и локальный запуск)

Скопируйте `.env.example` в `.env.local` для локальной разработки и добавьте те же переменные в настройках проекта на Vercel (**Settings → Environment Variables**):

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | Строка подключения к PostgreSQL (Neon, Supabase, Prisma Postgres). При необходимости также поддерживается `DATABASE_URL_POOLED`. |
| `ADMIN_PASSWORD` | Пароль для входа в админ-панель `/login`. |
| `SESSION_SECRET` | Случайная строка (от 32 символов) для подписи HTTP-only cookie сессии. Генерация: `openssl rand -hex 32`. |
| `NEXT_PUBLIC_SITE_URL` | Канонический домен для генерации QR/NFC-ссылок (по умолчанию `https://scantap.review`). |

> **Важно:** никогда не добавляйте реальные пароли, токены или `.env*` файлы в Git.

## Локальный запуск и миграция БД

1. Установите зависимости:

```bash
npm install
```

2. Создайте `.env.local` на основе `.env.example` и укажите `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`.

3. Примените схему базы данных к PostgreSQL:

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

1. Подключите GitHub-репозиторий `cernaloid-ux/scantap.review` к новому проекту в Vercel (ветка `main` деплоится автоматически при каждом `git push origin main`).
2. Подключите базу данных PostgreSQL (например, **Neon Postgres** из Vercel Marketplace) — Vercel автоматически добавит `DATABASE_URL`.
3. Добавьте переменные `ADMIN_PASSWORD`, `SESSION_SECRET` и `NEXT_PUBLIC_SITE_URL=https://scantap.review`.
4. После первого подключения базы выполните миграцию:

```bash
vercel env pull .env.local
npx dotenv -e .env.local -- npm run db:push
```

## Основные маршруты

- `/` — лендинг сервиса `scantap.review`
- `/login` — вход в панель администратора
- `/admin` — список заведений, статистика, создание партий QR/NFC (1–100 шт.)
- `/admin/venues/[id]` — настройки заведения, мгновенная смена `targetUrl`, таблица уникальных кодов, экспорт ссылок для NFC (`.TXT` / `.CSV`) и встроенный векторный редактор
- `/admin/editor` — автономный конструктор табличек и экспорт в PDF 1.4 / SVG 1.1 / PNG 300 DPI / ZIP / раскладку на печатный лист (A4, A3, SRA3)
- `GET /[slug]` и `GET /[slug]/[code]` — быстрый HTTP `307 Temporary Redirect` без кэширования с атомарным подсчётом сканирований
