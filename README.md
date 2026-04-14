# GigaChat UI — домашнее задание 9

## Демо

- **Публичная ссылка:** замените на URL после деплоя, например `https://<ваш-проект>.vercel.app`
- **Скриншот / видео:** добавьте ссылку на запись экрана или вставьте скриншоты в репозиторий (например в `docs/`).

Анализ бандла:

- Интерактивный отчёт: [`docs/bundle-stats.html`](docs/bundle-stats.html) (откройте в браузере после `npm run build:analyze`)
- Скриншот визуализатора: [`docs/bundle-analysis.png`](docs/bundle-analysis.png)

## Стек

| Технология        | Версия (см. `package.json`) |
| ----------------- | --------------------------- |
| React             | ^19.2.4                     |
| TypeScript        | ~6.0.2                      |
| Vite              | ^8.0.4                      |
| React Router      | ^7.14.0                     |
| Zustand           | ^5.0.12                     |
| react-markdown    | ^10.1.0                     |
| rehype-highlight  | ^7.0.2                      |
| Стилизация        | собственный CSS (`src/index.css`) |

## Запуск локально

1. Клонируйте репозиторий и перейдите в каталог проекта.
2. Установите зависимости: `npm install`
3. Скопируйте `.env.example` в `.env` и заполните переменные (см. ниже).
4. Запустите dev-сервер: `npm run dev`
5. Откройте в браузере адрес из вывода Vite (обычно `http://localhost:5173`).

Запросы к GigaChat в режиме разработки проксируются через middleware в `vite.config.ts` на `/api/chat` (секреты читаются из `.env` на стороне Node).

### Анализ бандла

```bash
npm run build:analyze
```

Откройте `docs/bundle-stats.html` в браузере. Самые тяжёлые чанки после разбиения: `react-vendor`, `highlight`, `markdown`, `router`; точка входа (`index-*.js`) остаётся небольшой. `react-markdown` и подсветка кода подгружаются отдельно от основного чанка (см. `manualChunks` в `vite.config.ts` и ленивый импорт `MarkdownBody`).

### Профилирование ререндеров

В React DevTools → **Profiler** запишите сессию: при смене активного чата элементы списка `ChatItem` (обёрнуты в `React.memo`) не должны перерисовываться без изменения своих данных; обработчики в родителе стабилизированы через `useCallback`, список поиска — через `useMemo`.

## Переменные окружения

| Переменная | Где используется | Описание |
| ---------- | ---------------- | -------- |
| `VITE_API_BASE_URL` | Клиент | Базовый URL для `fetch` (оставьте пустым, если фронт и `/api/chat` на одном origin). |
| `VITE_GIGACHAT_ACCESS_TOKEN` | Dev (опционально) | Прямой Bearer-токен; может подхватываться серверным кодом в dev. **Не коммитьте.** |
| `GIGACHAT_ACCESS_TOKEN` | Vercel / dev middleware | Предпочтительный серверный токен доступа GigaChat. **Не коммитьте.** |
| `GIGACHAT_CLIENT_ID` | Vercel / dev middleware | OAuth client id, если токен получаете по client credentials. |
| `GIGACHAT_CLIENT_SECRET` | Vercel / dev middleware | OAuth client secret. |

Реальные значения храните только в `.env` (локально) и в настройках хостинга (продакшен).

## Деплой (Vercel)

1. Подключите репозиторий к Vercel, framework preset **Vite**, команда сборки `npm run build`, каталог вывода `dist`.
2. Добавьте в **Environment Variables** серверные `GIGACHAT_ACCESS_TOKEN` или пару `GIGACHAT_CLIENT_ID` / `GIGACHAT_CLIENT_SECRET`.
3. Файл [`vercel.json`](vercel.json) настраивает SPA-fallback для React Router; маршрут `/api/chat` обрабатывается serverless-функцией [`api/chat.ts`](api/chat.ts).

Для **Netlify** вместо `vercel.json` можно использовать файл `public/_redirects` со строкой `/* /index.html 200` и отдельно настроить прокси к GigaChat (например Netlify Functions), если нужен тот же обход CORS.

## Структура (фрагмент)

- `src/components/ErrorBoundary.tsx` — классовый boundary с `componentDidCatch`
- `src/components/app/router/routes.tsx` — маршруты с ленивыми страницами
- `docs/bundle-analysis.png` — скриншот / иллюстрация анализа бандла
- `.env.example` — шаблон переменных окружения

## Чек-лист самопроверки

- [ ] Приложение развёрнуто, ссылка указана в секции «Демо»
- [ ] GigaChat отвечает в продакшене
- [ ] Секреты только в env, не в коде
- [ ] `React.memo` / `useMemo` / `useCallback` применены осмысленно
- [ ] `React.lazy` + `Suspense` для сайдбара, настроек и роутов
- [ ] `ErrorBoundary` вокруг области сообщений
- [ ] Скриншот анализа бандла в `docs/`
- [ ] README содержит «Демо», «Стек», «Запуск локально», «Переменные окружения»
- [ ] Роуты работают при прямом заходе по URL на хостинге
